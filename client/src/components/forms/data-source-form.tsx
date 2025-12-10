import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { useQuery, useMutation } from "@tanstack/react-query";
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { LessonPlanForm, ReferenceMaterial } from "@shared/schema";
import { Database, BookOpen, Globe, Upload, FileText, CheckCircle, Clock, XCircle } from "lucide-react";

interface DataSourceFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

export default function DataSourceForm({ form }: DataSourceFormProps) {
  const { toast } = useToast();
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadData, setUploadData] = useState({
    title: "",
    description: "",
    fileUrl: "",
    extractedContent: "",
    tags: ""
  });

  const watchUseExpertData = form.watch("dataSourceConfig.useExpertData");

  // Fetch approved reference materials only (for lesson plan creation)
  const { data: materials = [] } = useQuery<ReferenceMaterial[]>({
    queryKey: ["/api/reference-materials?status=approved"],
    enabled: !!watchUseExpertData,
  });

  // Upload reference material mutation
  const uploadMaterialMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/reference-materials", {
        ...data,
        tags: data.tags ? data.tags.split(",").map((t: string) => t.trim()) : []
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tải lên thành công",
        description: "Tài liệu đã được gửi và đang chờ phê duyệt từ admin.",
      });
      setUploadData({ title: "", description: "", fileUrl: "", extractedContent: "", tags: "" });
      setShowUploadForm(false);
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials?status=approved"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials?owner=me"] });
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể tải lên tài liệu. Vui lòng thử lại.",
        variant: "destructive",
      });
    }
  });

  const handleUploadMaterial = () => {
    if (!uploadData.title || !uploadData.extractedContent) {
      toast({
        title: "Thiếu thông tin",
        description: "Vui lòng nhập tiêu đề và nội dung tài liệu.",
        variant: "destructive",
      });
      return;
    }
    uploadMaterialMutation.mutate(uploadData);
  };

  const approvedMaterials = materials.filter((m: ReferenceMaterial) => m.status === "approved");
  const selectedMaterialIds = form.watch("dataSourceConfig.selectedMaterialIds") || [];

  const toggleMaterial = (materialId: string) => {
    const currentIds = selectedMaterialIds;
    const newIds = currentIds.includes(materialId)
      ? currentIds.filter((id: string) => id !== materialId)
      : [...currentIds, materialId];
    form.setValue("dataSourceConfig.selectedMaterialIds", newIds);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "Đã duyệt";
      case "pending":
        return "Chờ duyệt";
      case "rejected":
        return "Từ chối";
      default:
        return status;
    }
  };

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Nguồn dữ liệu cho AI
        </CardTitle>
        <CardDescription>
          Chọn nguồn dữ liệu mà AI sẽ sử dụng để tạo giáo án chất lượng cao
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Data Source Selection */}
        <div className="space-y-4">
          <h3 className="font-medium text-lg mb-4">Chọn nguồn dữ liệu</h3>
          
          {/* Root level error message */}
          {form.formState.errors.dataSourceConfig && (
            <div className="bg-destructive/15 text-destructive px-4 py-3 rounded-md text-sm" data-testid="error-datasource-required">
              {form.formState.errors.dataSourceConfig.message || "Vui lòng chọn ít nhất một nguồn dữ liệu"}
            </div>
          )}
          
          <FormField
            control={form.control}
            name="dataSourceConfig.useExpertData"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="checkbox-use-expert-data"
                  />
                </FormControl>
                <div className="space-y-1 leading-none flex-1">
                  <FormLabel className="flex items-center space-x-2 cursor-pointer">
                    <Database className="h-5 w-5 text-blue-500" />
                    <span className="font-medium">Dữ liệu từ chuyên gia</span>
                  </FormLabel>
                  <FormDescription>
                    Sử dụng tài liệu tham khảo, giáo án mẫu và kinh nghiệm từ các chuyên gia giáo dục đã được phê duyệt
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dataSourceConfig.useAIKnowledge"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="checkbox-use-ai-knowledge"
                  />
                </FormControl>
                <div className="space-y-1 leading-none flex-1">
                  <FormLabel className="flex items-center space-x-2 cursor-pointer">
                    <BookOpen className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">Kiến thức tích hợp của AI</span>
                  </FormLabel>
                  <FormDescription>
                    Sử dụng kiến thức được huấn luyện sẵn của mô hình AI về giáo dục STEAM
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dataSourceConfig.useInternetSearch"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 opacity-50 bg-muted">
                <FormControl>
                  <Checkbox
                    checked={false}
                    disabled={true}
                    data-testid="checkbox-use-internet-search"
                  />
                </FormControl>
                <div className="space-y-1 leading-none flex-1">
                  <FormLabel className="flex items-center space-x-2">
                    <Globe className="h-5 w-5 text-gray-400" />
                    <span className="font-medium text-muted-foreground">Tìm kiếm Internet</span>
                  </FormLabel>
                  <FormDescription>
                    Tính năng đang được phát triển. Sẽ sớm ra mắt trong phiên bản tiếp theo.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />
        </div>

        {/* Expert Materials Section (only shown when useExpertData is checked) */}
        {watchUseExpertData && (
          <div className="space-y-4 border-t pt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-lg">Tài liệu tham khảo từ chuyên gia</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowUploadForm(!showUploadForm)}
                data-testid="button-toggle-upload"
              >
                <Upload className="mr-2 h-4 w-4" />
                Tải lên tài liệu mới
              </Button>
            </div>

            {/* Upload Form */}
            {showUploadForm && (
              <Card className="bg-muted">
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tiêu đề</label>
                    <Input
                      placeholder="Ví dụ: Giáo án STEAM cho trẻ tiểu học"
                      value={uploadData.title}
                      onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                      data-testid="input-material-title"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Mô tả</label>
                    <Textarea
                      placeholder="Mô tả ngắn về tài liệu..."
                      value={uploadData.description}
                      onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                      className="min-h-[60px]"
                      data-testid="textarea-material-description"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Link tài liệu (Google Drive, PDF)</label>
                    <Input
                      placeholder="https://..."
                      value={uploadData.fileUrl}
                      onChange={(e) => setUploadData({ ...uploadData, fileUrl: e.target.value })}
                      data-testid="input-material-url"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nội dung tài liệu</label>
                    <Textarea
                      placeholder="Dán nội dung chi tiết của tài liệu vào đây..."
                      value={uploadData.extractedContent}
                      onChange={(e) => setUploadData({ ...uploadData, extractedContent: e.target.value })}
                      className="min-h-[120px]"
                      data-testid="textarea-material-content"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tags (phân cách bằng dấu phẩy)</label>
                    <Input
                      placeholder="STEAM, Tiểu học, Khoa học"
                      value={uploadData.tags}
                      onChange={(e) => setUploadData({ ...uploadData, tags: e.target.value })}
                      data-testid="input-material-tags"
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowUploadForm(false)}
                      data-testid="button-cancel-upload"
                    >
                      Hủy
                    </Button>
                    <Button
                      type="button"
                      onClick={handleUploadMaterial}
                      disabled={uploadMaterialMutation.isPending}
                      data-testid="button-submit-upload"
                    >
                      {uploadMaterialMutation.isPending ? "Đang tải lên..." : "Tải lên"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Approved Materials List */}
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Chọn tài liệu tham khảo mà AI sẽ sử dụng (để trống để dùng tất cả):
              </p>

              {approvedMaterials.length === 0 ? (
                <Card className="bg-muted">
                  <CardContent className="p-6 text-center text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Chưa có tài liệu nào được phê duyệt.</p>
                    <p className="text-sm mt-2">Tải lên tài liệu mới để admin phê duyệt.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {approvedMaterials.map((material: ReferenceMaterial) => (
                    <Card
                      key={material.id}
                      className={`transition-colors ${
                        selectedMaterialIds.includes(material.id)
                          ? "border-primary bg-primary/5"
                          : "hover:border-primary/50"
                      }`}
                      data-testid={`material-card-${material.id}`}
                    >
                      <CardContent className="p-4">
                        <label className="flex items-start space-x-3 cursor-pointer">
                          <Checkbox
                            checked={selectedMaterialIds.includes(material.id)}
                            onCheckedChange={() => toggleMaterial(material.id)}
                            data-testid={`checkbox-material-${material.id}`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                              <h4 className="font-medium truncate">{material.title}</h4>
                              {material.status && (
                                <div className="flex items-center space-x-1">
                                  {getStatusIcon(material.status)}
                                  <span className="text-xs text-muted-foreground">
                                    {getStatusText(material.status)}
                                  </span>
                                </div>
                              )}
                            </div>
                            {material.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                                {material.description}
                              </p>
                            )}
                            {material.tags && material.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {material.tags.map((tag: string) => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </label>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Information Card */}
        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4">
            <h4 className="font-medium mb-2 flex items-center text-blue-900 dark:text-blue-100">
              <Database className="mr-2 h-5 w-5" />
              Gợi ý sử dụng nguồn dữ liệu
            </h4>
            <ul className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
              <li>• <strong>Dữ liệu chuyên gia:</strong> Cho kết quả chuẩn hóa, phù hợp với quy trình giáo dục đã được kiểm chứng</li>
              <li>• <strong>AI Knowledge:</strong> Cho nội dung đa dạng, sáng tạo dựa trên kiến thức tổng hợp</li>
              <li>• <strong>Internet Search:</strong> Cho thông tin mới nhất và xu hướng giáo dục hiện đại</li>
              <li className="mt-2 font-medium">→ Kết hợp nhiều nguồn để có giáo án chất lượng tốt nhất!</li>
            </ul>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
