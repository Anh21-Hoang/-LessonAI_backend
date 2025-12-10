import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Header from "@/components/layout/header";
import { Key, Plus, Trash2, Copy, Check, AlertTriangle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ApiKey } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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

interface CreateApiKeyResponse {
  id: string;
  name: string;
  apiKey: string;
  keyPrefix: string;
  permissions: string[];
  expiresAt: Date | null;
  message: string;
}

export default function AdminApiKeysPage() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyPermissions, setNewKeyPermissions] = useState<string[]>(["read"]);
  const [newKeyExpiry, setNewKeyExpiry] = useState("");
  const [createdKey, setCreatedKey] = useState<CreateApiKeyResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [revokeKeyId, setRevokeKeyId] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useQuery<{ data: ApiKey[] }>({
    queryKey: ["/api/admin/api-keys"],
  });
  
  const apiKeys = data?.data;

  const createKeyMutation = useMutation({
    mutationFn: async (data: { name: string; permissions: string[]; expiresAt?: string }): Promise<CreateApiKeyResponse> => {
      const response = await apiRequest("POST", "/api/admin/api-keys", data);
      return await response.json();
    },
    onSuccess: (data: CreateApiKeyResponse) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/api-keys"] });
      setCreatedKey(data);
      setShowCreateDialog(false);
      // Reset form
      setNewKeyName("");
      setNewKeyPermissions(["read"]);
      setNewKeyExpiry("");
      toast({
        title: "✅ API Key đã được tạo",
        description: "Hãy copy và lưu key ngay. Bạn sẽ không thể xem lại!",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Lỗi khi tạo API key",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra",
      });
    },
  });

  const revokeKeyMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/admin/api-keys/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/api-keys"] });
      setRevokeKeyId(null);
      toast({
        title: "Đã vô hiệu hóa",
        description: "API key đã được vô hiệu hóa thành công",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Lỗi khi vô hiệu hóa key",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra",
      });
    },
  });

  const handleCreateKey = () => {
    if (!newKeyName.trim()) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng nhập tên cho API key",
      });
      return;
    }

    if (newKeyPermissions.length === 0) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn ít nhất một quyền",
      });
      return;
    }

    const data: any = {
      name: newKeyName.trim(),
      permissions: newKeyPermissions,
    };

    if (newKeyExpiry) {
      data.expiresAt = new Date(newKeyExpiry).toISOString();
    }

    createKeyMutation.mutate(data);
  };

  const handleCopyKey = async () => {
    if (createdKey?.apiKey) {
      await navigator.clipboard.writeText(createdKey.apiKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
      toast({
        title: "Đã copy",
        description: "API key đã được copy vào clipboard",
      });
    }
  };

  const togglePermission = (permission: string) => {
    setNewKeyPermissions(prev => 
      prev.includes(permission)
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    );
  };

  const formatDate = (dateString: string | Date | null) => {
    if (!dateString) return "N/A";
    const dateObj = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return dateObj.toLocaleString("vi-VN");
  };

  const isExpired = (expiresAt: string | Date | null) => {
    if (!expiresAt) return false;
    const dateObj = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
    return dateObj < new Date();
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="container mx-auto p-6" data-testid="admin-api-keys-page">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Key className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="page-title">
                Quản lý API Keys
              </h1>
            </div>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="flex items-center gap-2"
              data-testid="button-create-key"
            >
              <Plus className="w-4 h-4" />
              Tạo API Key mới
            </Button>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Tạo và quản lý API keys cho tích hợp Odoo hoặc các hệ thống bên ngoài. 
            API keys cho phép truy cập vào API của GiaoAnAI một cách an toàn.
          </p>
        </div>

        {/* API Keys List */}
        <div className="space-y-4">
          {apiKeys && apiKeys.length > 0 ? (
            apiKeys.map(key => (
              <Card 
                key={key.id} 
                className={`${!key.isActive || isExpired(key.expiresAt) ? 'opacity-60 border-red-200' : ''}`}
                data-testid={`card-api-key-${key.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {key.name}
                        {!key.isActive && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                            Đã vô hiệu hóa
                          </span>
                        )}
                        {isExpired(key.expiresAt) && (
                          <span className="text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded">
                            Hết hạn
                          </span>
                        )}
                      </CardTitle>
                      <CardDescription>
                        Key: {key.keyPrefix}***********************
                      </CardDescription>
                    </div>
                    {key.isActive && !isExpired(key.expiresAt) && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setRevokeKeyId(key.id)}
                        data-testid={`button-revoke-${key.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Vô hiệu hóa
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Quyền</div>
                      <div className="font-medium" data-testid={`text-permissions-${key.id}`}>
                        {key.permissions?.join(", ") || "N/A"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Ngày tạo</div>
                      <div className="font-medium">{formatDate(key.createdAt)}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Hết hạn</div>
                      <div className="font-medium">
                        {key.expiresAt ? formatDate(key.expiresAt) : "Không giới hạn"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 dark:text-gray-400">Lần dùng cuối</div>
                      <div className="font-medium">
                        {key.lastUsedAt ? formatDate(key.lastUsedAt) : "Chưa sử dụng"}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : isError ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <AlertTriangle className="w-16 h-16 text-red-400 mb-4" />
                <p className="text-red-600 font-medium mb-2">Lỗi tải danh sách API keys</p>
                <p className="text-gray-500 text-sm mb-4">
                  {error instanceof Error ? error.message : "Không thể tải danh sách API keys"}
                </p>
                <Button onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/admin/api-keys"] })}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Thử lại
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Key className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500 mb-4">Chưa có API key nào</p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Tạo API Key đầu tiên
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Create API Key Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent data-testid="dialog-create-key">
            <DialogHeader>
              <DialogTitle>Tạo API Key mới</DialogTitle>
              <DialogDescription>
                Tạo API key để tích hợp với Odoo hoặc hệ thống khác. Key chỉ hiển thị một lần duy nhất.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="key-name">Tên API Key *</Label>
                <Input
                  id="key-name"
                  placeholder="VD: Odoo Production Server"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  data-testid="input-key-name"
                />
              </div>

              <div>
                <Label className="mb-2 block">Quyền truy cập *</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="perm-read"
                      checked={newKeyPermissions.includes("read")}
                      onCheckedChange={() => togglePermission("read")}
                      data-testid="checkbox-permission-read"
                    />
                    <Label htmlFor="perm-read" className="cursor-pointer">
                      <span className="font-medium">Read</span> - Xem giáo án, nội dung
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="perm-write"
                      checked={newKeyPermissions.includes("write")}
                      onCheckedChange={() => togglePermission("write")}
                      data-testid="checkbox-permission-write"
                    />
                    <Label htmlFor="perm-write" className="cursor-pointer">
                      <span className="font-medium">Write</span> - Tạo giáo án, cập nhật trạng thái
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="perm-admin"
                      checked={newKeyPermissions.includes("admin")}
                      onCheckedChange={() => togglePermission("admin")}
                      data-testid="checkbox-permission-admin"
                    />
                    <Label htmlFor="perm-admin" className="cursor-pointer">
                      <span className="font-medium">Admin</span> - Toàn quyền (cẩn thận!)
                    </Label>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="key-expiry">Ngày hết hạn (tùy chọn)</Label>
                <Input
                  id="key-expiry"
                  type="date"
                  value={newKeyExpiry}
                  onChange={(e) => setNewKeyExpiry(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  data-testid="input-key-expiry"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Để trống nếu không muốn giới hạn thời gian
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowCreateDialog(false)}
                data-testid="button-cancel-create"
              >
                Hủy
              </Button>
              <Button
                onClick={handleCreateKey}
                disabled={createKeyMutation.isPending}
                data-testid="button-confirm-create"
              >
                {createKeyMutation.isPending ? "Đang tạo..." : "Tạo API Key"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Show Created Key Dialog */}
        <Dialog open={!!createdKey} onOpenChange={() => setCreatedKey(null)}>
          <DialogContent className="max-w-2xl" data-testid="dialog-created-key">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
                API Key đã được tạo - Lưu ngay!
              </DialogTitle>
              <DialogDescription>
                <strong>QUAN TRỌNG:</strong> Đây là lần duy nhất bạn có thể xem API key này. 
                Hãy copy và lưu vào nơi an toàn ngay bây giờ!
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <Label className="text-sm font-medium mb-2 block">API Key của bạn:</Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-3 py-2 text-sm font-mono break-all" data-testid="text-created-key">
                    {createdKey?.apiKey}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyKey}
                    data-testid="button-copy-key"
                  >
                    {copiedKey ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-500 dark:text-gray-400">Tên</div>
                  <div className="font-medium">{createdKey?.name}</div>
                </div>
                <div>
                  <div className="text-gray-500 dark:text-gray-400">Quyền</div>
                  <div className="font-medium">{createdKey?.permissions?.join(", ") || "N/A"}</div>
                </div>
                {createdKey?.expiresAt && (
                  <div>
                    <div className="text-gray-500 dark:text-gray-400">Hết hạn</div>
                    <div className="font-medium">{formatDate(createdKey.expiresAt)}</div>
                  </div>
                )}
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h4 className="font-medium mb-2">📝 Cách sử dụng:</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Trong Odoo, vào <strong>Settings → Technical → System Parameters</strong> và tạo:
                </p>
                <ul className="text-sm space-y-1 ml-4 list-disc">
                  <li><code>giaoai.api_key</code> = <em>{createdKey?.apiKey}</em></li>
                  <li><code>giaoai.api_url</code> = <em>https://your-app.replit.app/api/odoo</em></li>
                </ul>
              </div>
            </div>

            <DialogFooter>
              <Button
                onClick={() => setCreatedKey(null)}
                data-testid="button-close-created-key"
              >
                Tôi đã lưu API key
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Revoke Confirmation Dialog */}
        <AlertDialog open={!!revokeKeyId} onOpenChange={() => setRevokeKeyId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xác nhận vô hiệu hóa API key?</AlertDialogTitle>
              <AlertDialogDescription>
                Hành động này sẽ vô hiệu hóa API key ngay lập tức. 
                Tất cả các request sử dụng key này sẽ bị từ chối.
                Bạn có chắc chắn muốn tiếp tục?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-revoke">Hủy</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => revokeKeyId && revokeKeyMutation.mutate(revokeKeyId)}
                className="bg-red-600 hover:bg-red-700"
                data-testid="button-confirm-revoke"
              >
                Vô hiệu hóa
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  );
}
