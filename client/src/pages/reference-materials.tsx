import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  Plus,
  X,
  Trash2,
  ExternalLink,
  ArrowLeft
} from "lucide-react";
import type { ReferenceMaterial } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ReferenceMaterialsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadData, setUploadData] = useState({
    title: "",
    description: "",
    fileType: "",
    fileUrl: "",
    extractedContent: "",
    category: "user" as "user" | "expert",
    tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [viewMaterial, setViewMaterial] = useState<ReferenceMaterial | null>(null);

  // Fetch user's own materials
  const { data: myMaterials = [], isLoading: isLoadingMy } = useQuery<ReferenceMaterial[]>({
    queryKey: ["/api/reference-materials?owner=me"],
  });

  // Fetch approved expert materials
  const { data: expertMaterials = [], isLoading: isLoadingExpert } = useQuery<ReferenceMaterial[]>({
    queryKey: ["/api/reference-materials/approved/expert"],
  });

  // Upload mutation
  const uploadMaterialMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/reference-materials", data);
    },
    onSuccess: () => {
      toast({
        title: "Thành công",
        description: "Tài liệu đã được tải lên và đang chờ duyệt",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials?owner=me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials/approved/expert"] });
      setShowUploadForm(false);
      setUploadData({
        title: "",
        description: "",
        fileType: "",
        fileUrl: "",
        extractedContent: "",
        category: "user",
        tags: [],
      });
      setTagInput("");
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMaterialMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/reference-materials/${id}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Thành công",
        description: "Tài liệu đã được xóa",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials?owner=me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials/approved/expert"] });
      setDeleteConfirm(null);
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể xóa tài liệu",
        variant: "destructive",
      });
    },
  });

  const handleAddTag = () => {
    if (tagInput.trim() && !uploadData.tags.includes(tagInput.trim())) {
      setUploadData({ ...uploadData, tags: [...uploadData.tags, tagInput.trim()] });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setUploadData({ ...uploadData, tags: uploadData.tags.filter((t) => t !== tag) });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-detect file type
      const fileType = file.type;
      let detectedType = "";
      if (fileType.includes("pdf")) detectedType = "pdf";
      else if (fileType.includes("word") || fileType.includes("document")) detectedType = "doc";
      else if (fileType.includes("presentation") || fileType.includes("powerpoint")) detectedType = "ppt";
      else if (fileType.includes("text")) detectedType = "txt";
      else detectedType = "other";
      
      setUploadData({ ...uploadData, fileType: detectedType });
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to upload file');
    }

    const data = await response.json();
    return data.url;
  };

  const handleSubmit = async () => {
    if (!uploadData.title || !uploadData.fileType) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploading(true);
      let fileUrl = uploadData.fileUrl;

      // If user selected a file, upload it first
      if (selectedFile) {
        fileUrl = await uploadFile(selectedFile);
      }

      // Submit with the file URL
      uploadMaterialMutation.mutate({
        ...uploadData,
        fileUrl,
      });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể upload file. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200" data-testid="badge-status-pending"><Clock className="h-3 w-3 mr-1" />Chờ duyệt</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200" data-testid="badge-status-approved"><CheckCircle className="h-3 w-3 mr-1" />Đã duyệt</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200" data-testid="badge-status-rejected"><XCircle className="h-3 w-3 mr-1" />Từ chối</Badge>;
      default:
        return null;
    }
  };

  const pendingCount = myMaterials.filter((m) => m.status === "pending").length;
  const approvedCount = myMaterials.filter((m) => m.status === "approved").length;
  const rejectedCount = myMaterials.filter((m) => m.status === "rejected").length;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="mb-4"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          <h1 className="text-3xl font-bold mb-2" data-testid="heading-reference-materials">Tài liệu tham khảo</h1>
          <p className="text-muted-foreground">
            Upload và quản lý tài liệu tham khảo để sử dụng khi tạo giáo án
          </p>
        </div>

        {/* Upload Form */}
        {showUploadForm && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle data-testid="heading-upload-form">Tải lên tài liệu mới</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowUploadForm(false)}
                  data-testid="button-close-upload-form"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Tiêu đề *</Label>
                <Input
                  id="title"
                  value={uploadData.title}
                  onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                  placeholder="Nhập tiêu đề tài liệu"
                  data-testid="input-material-title"
                />
              </div>
              <div>
                <Label htmlFor="description">Mô tả</Label>
                <Textarea
                  id="description"
                  value={uploadData.description}
                  onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                  placeholder="Mô tả ngắn gọn về tài liệu"
                  rows={3}
                  data-testid="textarea-material-description"
                />
              </div>
              <div>
                <Label htmlFor="fileType">Loại file *</Label>
                <Select
                  value={uploadData.fileType}
                  onValueChange={(value) => setUploadData({ ...uploadData, fileType: value })}
                >
                  <SelectTrigger id="fileType" data-testid="select-file-type">
                    <SelectValue placeholder="Chọn loại file" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="doc">Word Document</SelectItem>
                    <SelectItem value="ppt">PowerPoint</SelectItem>
                    <SelectItem value="txt">Text File</SelectItem>
                    <SelectItem value="other">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="file">Chọn file từ máy tính (tùy chọn)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
                    data-testid="input-file-upload"
                    className="cursor-pointer"
                  />
                  {selectedFile && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedFile(null)}
                      data-testid="button-clear-file"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {selectedFile && (
                  <p className="text-sm text-muted-foreground mt-1">
                    File đã chọn: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="fileUrl">Hoặc dán URL file (Google Drive, v.v.)</Label>
                <Input
                  id="fileUrl"
                  value={uploadData.fileUrl}
                  onChange={(e) => setUploadData({ ...uploadData, fileUrl: e.target.value })}
                  placeholder="https://..."
                  data-testid="input-file-url"
                  disabled={!!selectedFile}
                />
                {selectedFile && (
                  <p className="text-xs text-muted-foreground mt-1">
                    File upload sẽ được ưu tiên. Xóa file để sử dụng URL.
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="extractedContent">Nội dung (copy/paste)</Label>
                <Textarea
                  id="extractedContent"
                  value={uploadData.extractedContent}
                  onChange={(e) => setUploadData({ ...uploadData, extractedContent: e.target.value })}
                  placeholder="Dán nội dung tài liệu vào đây"
                  rows={6}
                  data-testid="textarea-extracted-content"
                />
              </div>
              <div>
                <Label htmlFor="tags">Tags</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    id="tags"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                    placeholder="Thêm tag và nhấn Enter"
                    data-testid="input-add-tag"
                  />
                  <Button type="button" onClick={handleAddTag} size="sm" data-testid="button-add-tag">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uploadData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1" data-testid={`badge-tag-${tag}`}>
                      {tag}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleRemoveTag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={uploadMaterialMutation.isPending || isUploading}
                  data-testid="button-submit-upload"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {isUploading ? "Đang upload file..." : uploadMaterialMutation.isPending ? "Đang lưu..." : "Tải lên"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowUploadForm(false)}
                  data-testid="button-cancel-upload"
                >
                  Hủy
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upload Button */}
        {!showUploadForm && (
          <Button
            onClick={() => setShowUploadForm(true)}
            className="mb-6"
            data-testid="button-show-upload-form"
          >
            <Plus className="h-4 w-4 mr-2" />
            Tải lên tài liệu mới
          </Button>
        )}

        {/* My Materials Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle data-testid="heading-my-materials">Tài liệu của tôi</CardTitle>
            <div className="flex gap-4 mt-4">
              <div className="text-sm">
                <span className="text-muted-foreground">Chờ duyệt: </span>
                <span className="font-semibold text-yellow-600" data-testid="count-pending">{pendingCount}</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Đã duyệt: </span>
                <span className="font-semibold text-green-600" data-testid="count-approved">{approvedCount}</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Từ chối: </span>
                <span className="font-semibold text-red-600" data-testid="count-rejected">{rejectedCount}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingMy ? (
              <p className="text-center text-muted-foreground py-8">Đang tải...</p>
            ) : myMaterials.length === 0 ? (
              <p className="text-center text-muted-foreground py-8" data-testid="text-no-materials">
                Bạn chưa có tài liệu nào. Hãy tải lên tài liệu đầu tiên!
              </p>
            ) : (
              <div className="space-y-3">
                {myMaterials.map((material) => (
                  <Card key={material.id} className="p-4" data-testid={`card-my-material-${material.id}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <h3 className="font-semibold truncate" data-testid={`text-material-title-${material.id}`}>{material.title}</h3>
                          {material.status && getStatusBadge(material.status)}
                        </div>
                        {material.description && (
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2" data-testid={`text-material-description-${material.id}`}>
                            {material.description}
                          </p>
                        )}
                        {material.tags && material.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {material.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs" data-testid={`badge-material-tag-${tag}`}>
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {material.status === "rejected" && material.rejectionReason && (
                          <p className="text-sm text-red-600 mt-2" data-testid={`text-rejection-reason-${material.id}`}>
                            Lý do từ chối: {material.rejectionReason}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        {material.fileUrl && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => material.fileUrl && window.open(material.fileUrl, "_blank")}
                            data-testid={`button-view-file-${material.id}`}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirm(material.id)}
                          data-testid={`button-delete-${material.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expert Materials Section */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="heading-expert-materials">Tài liệu chuyên gia (đã duyệt)</CardTitle>
            <p className="text-sm text-muted-foreground">
              Tài liệu được cung cấp bởi chuyên gia và đã được kiểm duyệt
            </p>
          </CardHeader>
          <CardContent>
            {isLoadingExpert ? (
              <p className="text-center text-muted-foreground py-8">Đang tải...</p>
            ) : expertMaterials.length === 0 ? (
              <p className="text-center text-muted-foreground py-8" data-testid="text-no-expert-materials">
                Chưa có tài liệu chuyên gia nào
              </p>
            ) : (
              <div className="space-y-3">
                {expertMaterials.map((material) => (
                  <Card key={material.id} className="p-4" data-testid={`card-expert-material-${material.id}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <h3 className="font-semibold truncate" data-testid={`text-expert-title-${material.id}`}>{material.title}</h3>
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Chuyên gia
                          </Badge>
                        </div>
                        {material.description && (
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {material.description}
                          </p>
                        )}
                        {material.tags && material.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {material.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      {material.fileUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => material.fileUrl && window.open(material.fileUrl, "_blank")}
                          data-testid={`button-view-expert-file-${material.id}`}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* CTA to create lesson plan */}
        <Card className="mt-6 bg-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Sẵn sàng tạo giáo án?</h3>
                <p className="text-sm text-muted-foreground">
                  Sử dụng tài liệu đã tải lên để tạo giáo án STEAM tùy chỉnh
                </p>
              </div>
              <Button onClick={() => setLocation("/create")} data-testid="button-create-lesson-plan">
                Tạo giáo án mới
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa tài liệu này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && deleteMaterialMutation.mutate(deleteConfirm)}
              className="bg-red-600 hover:bg-red-700"
              data-testid="button-confirm-delete"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
