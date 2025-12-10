import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { X, Share2, Copy, Trash2 } from "lucide-react";
import type { Permission, SharedLink } from "@shared/schema";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resourceType: "program" | "folder" | "document";
  resourceId: string;
  resourceName: string;
}

export function ShareDialog({
  open,
  onOpenChange,
  resourceType,
  resourceId,
  resourceName,
}: ShareDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [userEmail, setUserEmail] = useState("");
  const [permissionLevel, setPermissionLevel] = useState<"viewer" | "editor" | "admin">("viewer");

  // Fetch existing permissions
  const { data: permissions = [], isLoading: loadingPermissions } = useQuery<Permission[]>({
    queryKey: ["/api/permissions", resourceType, resourceId],
    enabled: open,
  });

  // Fetch shared links
  const { data: sharedLinks = [], isLoading: loadingLinks } = useQuery<SharedLink[]>({
    queryKey: ["/api/shared-links", resourceType, resourceId],
    enabled: open,
  });

  // Grant permission mutation
  const grantMutation = useMutation({
    mutationFn: async (data: { userId: string; permissionLevel: string }) => {
      await apiRequest("POST", `/api/permissions`, {
        resourceType,
        resourceId,
        userId: data.userId,
        permissionLevel: data.permissionLevel,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/permissions", resourceType, resourceId] });
      setUserEmail("");
      toast({
        title: "Đã chia sẻ",
        description: "Quyền truy cập đã được cấp thành công",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Revoke permission mutation
  const revokeMutation = useMutation({
    mutationFn: async (permissionId: string) => {
      await apiRequest("DELETE", `/api/permissions/${permissionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/permissions", resourceType, resourceId] });
      toast({
        title: "Đã thu hồi",
        description: "Quyền truy cập đã được thu hồi",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Create shared link mutation
  const createLinkMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/shared-links`, {
        resourceType,
        resourceId,
        permissionLevel: "viewer",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shared-links", resourceType, resourceId] });
      toast({
        title: "Tạo link thành công",
        description: "Link chia sẻ đã được tạo",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete shared link mutation
  const deleteLinkMutation = useMutation({
    mutationFn: async (linkId: string) => {
      await apiRequest("DELETE", `/api/shared-links/${linkId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shared-links", resourceType, resourceId] });
      toast({
        title: "Đã xóa link",
        description: "Link chia sẻ đã được xóa",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleShare = async () => {
    if (!userEmail.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập email",
        variant: "destructive",
      });
      return;
    }

    try {
      // Search for user by email
      const response = await fetch(`/api/users/search?q=${encodeURIComponent(userEmail)}`);
      if (!response.ok) {
        throw new Error("Không thể tìm kiếm người dùng");
      }

      const users = await response.json();
      
      if (!users || users.length === 0) {
        toast({
          title: "Không tìm thấy",
          description: "Không tìm thấy người dùng với email này",
          variant: "destructive",
        });
        return;
      }

      const user = users[0];
      
      grantMutation.mutate({
        userId: user.id,
        permissionLevel,
      });
    } catch (error: any) {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể chia sẻ",
        variant: "destructive",
      });
    }
  };

  const handleCopyLink = (token: string) => {
    const link = `${window.location.origin}/shared/${token}`;
    navigator.clipboard.writeText(link);
    toast({
      title: "Đã copy",
      description: "Link đã được copy vào clipboard",
    });
  };

  const getPermissionLabel = (level: string) => {
    switch (level) {
      case "viewer":
        return "Xem";
      case "editor":
        return "Chỉnh sửa";
      case "admin":
        return "Quản trị";
      default:
        return level;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-share">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Chia sẻ: {resourceName}
          </DialogTitle>
          <DialogDescription>
            Thêm người dùng để chia sẻ {resourceType === "program" ? "chương trình" : resourceType === "folder" ? "folder" : "tài liệu"} này
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add User Section */}
          <div className="space-y-3">
            <Label htmlFor="email">Email người dùng</Label>
            <div className="flex gap-2">
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                data-testid="input-user-email"
              />
              <Select value={permissionLevel} onValueChange={(v: any) => setPermissionLevel(v)}>
                <SelectTrigger className="w-[140px]" data-testid="select-permission-level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Xem</SelectItem>
                  <SelectItem value="editor">Chỉnh sửa</SelectItem>
                  <SelectItem value="admin">Quản trị</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={handleShare} 
                disabled={grantMutation.isPending}
                data-testid="button-grant-permission"
              >
                Chia sẻ
              </Button>
            </div>
          </div>

          {/* Existing Permissions */}
          {loadingPermissions ? (
            <div className="text-sm text-muted-foreground">Đang tải...</div>
          ) : permissions.length > 0 ? (
            <div className="space-y-2">
              <Label>Người có quyền truy cập</Label>
              <div className="border rounded-md divide-y">
                {permissions.map((permission) => (
                  <div
                    key={permission.id}
                    className="flex items-center justify-between p-3"
                    data-testid={`permission-item-${permission.userId}`}
                  >
                    <div className="flex-1">
                      <div className="text-sm font-medium">{permission.userId}</div>
                      <div className="text-xs text-muted-foreground">
                        {getPermissionLabel(permission.permissionLevel)}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => revokeMutation.mutate(permission.id)}
                      disabled={revokeMutation.isPending}
                      data-testid={`button-revoke-${permission.userId}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Shared Links Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Link chia sẻ công khai</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => createLinkMutation.mutate()}
                disabled={createLinkMutation.isPending}
                data-testid="button-create-link"
              >
                Tạo link
              </Button>
            </div>
            {loadingLinks ? (
              <div className="text-sm text-muted-foreground">Đang tải...</div>
            ) : sharedLinks.length > 0 ? (
              <div className="border rounded-md divide-y">
                {sharedLinks.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center justify-between p-3 gap-2"
                    data-testid={`shared-link-${link.token}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-mono truncate">
                        {window.location.origin}/shared/{link.token}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {getPermissionLabel(link.permissionLevel)}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyLink(link.token)}
                        data-testid={`button-copy-${link.token}`}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteLinkMutation.mutate(link.id)}
                        disabled={deleteLinkMutation.isPending}
                        data-testid={`button-delete-link-${link.token}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                Chưa có link chia sẻ nào
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
