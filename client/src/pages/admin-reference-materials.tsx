import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Header from "@/components/layout/header";
import { FileText, CheckCircle, XCircle, Clock, Search, Eye, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ReferenceMaterial, User } from "@shared/schema";
import { useLocation } from "wouter";

export default function AdminReferenceMaterialsPage() {
  const { toast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMaterial, setViewMaterial] = useState<ReferenceMaterial | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [, navigate] = useLocation();

  // Check if user is admin
  const { data: currentUser, isLoading: isLoadingUser } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  useEffect(() => {
    if (!isLoadingUser && currentUser && !currentUser.isAdmin) {
      toast({
        title: "Không có quyền truy cập",
        description: "Bạn không có quyền truy cập vào trang quản trị.",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [currentUser, isLoadingUser, navigate, toast]);

  const { data: materials = [], isLoading } = useQuery<ReferenceMaterial[]>({
    queryKey: ["/api/admin/reference-materials"],
    enabled: !!currentUser?.isAdmin, // Only fetch if user is admin
  });

  // Show loading state while checking permissions
  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  // Don't render admin UI for non-admin users
  if (!currentUser?.isAdmin) {
    return null;
  }

  const approveMutation = useMutation({
    mutationFn: async (materialId: string) => {
      return await apiRequest("POST", `/api/admin/reference-materials/${materialId}/approve`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reference-materials"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials"] });
      toast({
        title: "Đã phê duyệt",
        description: "Tài liệu đã được phê duyệt và có thể sử dụng cho AI",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể phê duyệt tài liệu",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ materialId, reason }: { materialId: string; reason: string }) => {
      return await apiRequest("POST", `/api/admin/reference-materials/${materialId}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reference-materials"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reference-materials"] });
      setRejectionReason("");
      setViewMaterial(null);
      toast({
        title: "Đã từ chối",
        description: "Tài liệu đã bị từ chối",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể từ chối tài liệu",
      });
    },
  });

  const filteredMaterials = materials
    .filter((m) => selectedStatus === "all" || m.status === selectedStatus)
    .filter((m) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        m.title.toLowerCase().includes(query) ||
        m.description?.toLowerCase().includes(query) ||
        m.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    })
    .sort((a, b) => {
      // Sort by status priority: pending > approved > rejected
      const statusOrder = { pending: 0, approved: 1, rejected: 2 };
      const statusA = statusOrder[a.status as keyof typeof statusOrder] ?? 3;
      const statusB = statusOrder[b.status as keyof typeof statusOrder] ?? 3;
      if (statusA !== statusB) return statusA - statusB;
      // Then by upload date (newest first)
      return new Date(b.uploadedAt!).getTime() - new Date(a.uploadedAt!).getTime();
    });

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const pendingCount = materials.filter((m) => m.status === "pending").length;
  const approvedCount = materials.filter((m) => m.status === "approved").length;
  const rejectedCount = materials.filter((m) => m.status === "rejected").length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Quản lý tài liệu tham khảo</h1>
          <p className="text-muted-foreground">
            Phê duyệt và quản lý tài liệu từ giáo viên để sử dụng cho AI
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Tổng cộng</p>
                  <p className="text-2xl font-bold">{materials.length}</p>
                </div>
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Chờ duyệt</p>
                  <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Đã duyệt</p>
                  <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Từ chối</p>
                  <p className="text-2xl font-bold text-red-600">{rejectedCount}</p>
                </div>
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm theo tiêu đề, mô tả hoặc tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-materials"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Status Filter */}
        <Tabs value={selectedStatus} onValueChange={(v) => setSelectedStatus(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" data-testid="tab-all">
              Tất cả ({materials.length})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">
              Chờ duyệt ({pendingCount})
            </TabsTrigger>
            <TabsTrigger value="approved" data-testid="tab-approved">
              Đã duyệt ({approvedCount})
            </TabsTrigger>
            <TabsTrigger value="rejected" data-testid="tab-rejected">
              Từ chối ({rejectedCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Materials List */}
        <div className="mt-6 space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Đang tải...
              </CardContent>
            </Card>
          ) : filteredMaterials.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Không có tài liệu nào</p>
              </CardContent>
            </Card>
          ) : (
            filteredMaterials.map((material) => (
              <Card key={material.id} data-testid={`material-card-${material.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <h3 className="font-semibold text-lg">{material.title}</h3>
                        {material.status && (
                          <Badge className={getStatusColor(material.status!)}>
                            <span className="flex items-center space-x-1">
                              {getStatusIcon(material.status!)}
                              <span>{getStatusText(material.status!)}</span>
                            </span>
                          </Badge>
                        )}
                      </div>

                      {material.description && (
                        <p className="text-sm text-muted-foreground mb-3">
                          {material.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 mb-3">
                        {material.tags && material.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span>Loại: {material.fileType}</span>
                        <span>•</span>
                        <span>Danh mục: {material.category === "expert" ? "Chuyên gia" : "Người dùng"}</span>
                        {material.uploadedAt && (
                          <>
                            <span>•</span>
                            <span>Ngày tải: {new Date(material.uploadedAt).toLocaleDateString("vi-VN")}</span>
                          </>
                        )}
                      </div>

                      {material.status === "rejected" && material.rejectionReason && (
                        <div className="mt-3 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded">
                          <p className="text-sm text-red-800 dark:text-red-200">
                            <strong>Lý do từ chối:</strong> {material.rejectionReason}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col space-y-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setViewMaterial(material)}
                        data-testid={`button-view-${material.id}`}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Xem
                      </Button>

                      {material.status === "pending" && (
                        <>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => approveMutation.mutate(material.id)}
                            disabled={approveMutation.isPending}
                            data-testid={`button-approve-${material.id}`}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Phê duyệt
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setViewMaterial(material)}
                            data-testid={`button-reject-${material.id}`}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Từ chối
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* View Material Dialog */}
      <Dialog open={!!viewMaterial} onOpenChange={() => { setViewMaterial(null); setRejectionReason(""); }}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>{viewMaterial?.title}</span>
            </DialogTitle>
            <DialogDescription>
              Chi tiết tài liệu tham khảo
            </DialogDescription>
          </DialogHeader>

          {viewMaterial && (
            <div className="space-y-4">
              <div>
                <Label>Trạng thái</Label>
                {viewMaterial.status && (
                  <Badge className={`${getStatusColor(viewMaterial.status!)} mt-1`}>
                    <span className="flex items-center space-x-1">
                      {getStatusIcon(viewMaterial.status!)}
                      <span>{getStatusText(viewMaterial.status!)}</span>
                    </span>
                  </Badge>
                )}
              </div>

              {viewMaterial.description && (
                <div>
                  <Label>Mô tả</Label>
                  <p className="text-sm mt-1">{viewMaterial.description}</p>
                </div>
              )}

              {viewMaterial.fileUrl && (
                <div>
                  <Label>Link tài liệu</Label>
                  <div className="mt-1">
                    <a 
                      href={viewMaterial.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline flex items-center space-x-1"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>{viewMaterial.fileUrl}</span>
                    </a>
                  </div>
                </div>
              )}

              {viewMaterial.extractedContent && (
                <div>
                  <Label>Nội dung tài liệu</Label>
                  <div className="mt-1 p-4 bg-muted rounded-md max-h-64 overflow-y-auto">
                    <pre className="text-xs whitespace-pre-wrap">{viewMaterial.extractedContent}</pre>
                  </div>
                </div>
              )}

              {viewMaterial.tags && viewMaterial.tags.length > 0 && (
                <div>
                  <Label>Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {viewMaterial.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {viewMaterial.status === "pending" && (
                <div className="border-t pt-4 space-y-4">
                  <div>
                    <Label>Lý do từ chối (nếu từ chối)</Label>
                    <Textarea
                      placeholder="Nhập lý do từ chối tài liệu này..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="mt-1"
                      data-testid="textarea-rejection-reason"
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => { setViewMaterial(null); setRejectionReason(""); }}
                      data-testid="button-cancel-action"
                    >
                      Hủy
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (!rejectionReason) {
                          toast({
                            variant: "destructive",
                            title: "Thiếu thông tin",
                            description: "Vui lòng nhập lý do từ chối",
                          });
                          return;
                        }
                        rejectMutation.mutate({ materialId: viewMaterial.id, reason: rejectionReason });
                      }}
                      disabled={rejectMutation.isPending}
                      data-testid="button-confirm-reject"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Từ chối
                    </Button>
                    <Button
                      variant="default"
                      onClick={() => {
                        approveMutation.mutate(viewMaterial.id);
                        setViewMaterial(null);
                      }}
                      disabled={approveMutation.isPending}
                      data-testid="button-confirm-approve"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Phê duyệt
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
