import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Settings, Save, Eye, Plus, Trash2, ArrowLeft, Upload } from "lucide-react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface WebsiteConfig {
  id: string;
  configKey: string;
  configValue: any;
  configType: "text" | "json" | "boolean";
  description?: string;
  updatedAt: string;
  updatedBy: string;
}

interface Feature {
  title: string;
  description: string;
  icon: string;
}

interface Benefit {
  title: string;
  description: string;
  icon: string;
}

export default function AdminWebsite() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch website configurations
  const { data: configs, isLoading } = useQuery<WebsiteConfig[]>({
    queryKey: ["/api/admin/website-config"],
    retry: false,
  });

  // State for editing
  const [editingConfig, setEditingConfig] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, any>>({});
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Update configuration mutation
  const updateConfigMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      const res = await apiRequest("PUT", `/api/admin/website-config/${key}`, {
        configValue: value
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cập nhật thành công",
        description: "Nội dung website đã được cập nhật",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/website-config"] });
      setEditingConfig(null);
      setEditValues({});
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi cập nhật",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEdit = (config: WebsiteConfig) => {
    setEditingConfig(config.configKey);
    setEditValues({
      [config.configKey]: config.configValue
    });
  };

  const handleSave = (configKey: string) => {
    const value = editValues[configKey];
    updateConfigMutation.mutate({ key: configKey, value });
  };

  const handleCancel = () => {
    setEditingConfig(null);
    setEditValues({});
  };

  const updateFeature = (index: number, field: keyof Feature, value: string) => {
    const currentFeatures = editValues.features || [];
    const updatedFeatures = [...currentFeatures];
    updatedFeatures[index] = { ...updatedFeatures[index], [field]: value };
    setEditValues({ ...editValues, features: updatedFeatures });
  };

  const addFeature = () => {
    const currentFeatures = editValues.features || [];
    const newFeature: Feature = { title: "", description: "", icon: "BookOpen" };
    setEditValues({ ...editValues, features: [...currentFeatures, newFeature] });
  };

  const removeFeature = (index: number) => {
    const currentFeatures = editValues.features || [];
    const updatedFeatures = currentFeatures.filter((_: any, i: number) => i !== index);
    setEditValues({ ...editValues, features: updatedFeatures });
  };

  const updateBenefit = (index: number, field: keyof Benefit, value: string) => {
    const currentBenefits = editValues.benefits || [];
    const updatedBenefits = [...currentBenefits];
    updatedBenefits[index] = { ...updatedBenefits[index], [field]: value };
    setEditValues({ ...editValues, benefits: updatedBenefits });
  };

  const addBenefit = () => {
    const currentBenefits = editValues.benefits || [];
    const newBenefit: Benefit = { title: "", description: "", icon: "Zap" };
    setEditValues({ ...editValues, benefits: [...currentBenefits, newBenefit] });
  };

  const removeBenefit = (index: number) => {
    const currentBenefits = editValues.benefits || [];
    const updatedBenefits = currentBenefits.filter((_: any, i: number) => i !== index);
    setEditValues({ ...editValues, benefits: updatedBenefits });
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Lỗi",
        description: "Chỉ chấp nhận file ảnh (JPEG, PNG, GIF, SVG, WebP)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "Lỗi",
        description: "File quá lớn. Kích thước tối đa: 2MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingLogo(true);

    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch('/api/admin/upload-logo', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      
      // Update the logo_url value
      setEditValues({
        ...editValues,
        logo_url: data.url
      });

      toast({
        title: "Thành công",
        description: "Logo đã được tải lên",
      });
    } catch (error) {
      console.error("Logo upload error:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải logo lên. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsUploadingLogo(false);
      if (logoInputRef.current) {
        logoInputRef.current.value = '';
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <Settings className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Quản trị nội dung Website</h1>
            <p className="text-gray-600">Chỉnh sửa nội dung và giao diện trang chủ</p>
          </div>
        </div>
        <Button 
          variant="outline"
          asChild
          data-testid="button-back-to-admin"
        >
          <Link href="/admin">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại Admin
          </Link>
        </Button>
      </div>

      <div className="grid gap-6">
        {configs?.map((config) => (
          <Card key={config.id} className="border-2 hover:border-blue-200 transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <span>{config.configKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                    <Badge variant="outline">{config.configType}</Badge>
                  </CardTitle>
                  {config.description && (
                    <CardDescription>{config.description}</CardDescription>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open("/", "_blank")}
                    data-testid={`button-preview-${config.configKey}`}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Xem trước
                  </Button>
                  {editingConfig === config.configKey ? (
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleSave(config.configKey)}
                        disabled={updateConfigMutation.isPending}
                        data-testid={`button-save-${config.configKey}`}
                      >
                        <Save className="h-4 w-4 mr-1" />
                        Lưu
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCancel}
                        data-testid={`button-cancel-${config.configKey}`}
                      >
                        Hủy
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(config)}
                      data-testid={`button-edit-${config.configKey}`}
                    >
                      Chỉnh sửa
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {editingConfig === config.configKey ? (
                <div className="space-y-4">
                  {config.configType === "text" ? (
                    <div>
                      <Label htmlFor={`edit-${config.configKey}`}>Nội dung</Label>
                      {config.configKey === "hero_description" ? (
                        <Textarea
                          id={`edit-${config.configKey}`}
                          value={editValues[config.configKey] || ""}
                          onChange={(e) => setEditValues({
                            ...editValues,
                            [config.configKey]: e.target.value
                          })}
                          rows={4}
                          className="mt-2"
                          data-testid={`textarea-${config.configKey}`}
                        />
                      ) : config.configKey === "logo_url" ? (
                        <div className="space-y-3">
                          <Input
                            id={`edit-${config.configKey}`}
                            value={editValues[config.configKey] || ""}
                            onChange={(e) => setEditValues({
                              ...editValues,
                              [config.configKey]: e.target.value
                            })}
                            className="mt-2"
                            placeholder="Nhập URL hoặc upload file"
                            data-testid={`input-${config.configKey}`}
                          />
                          <div className="flex items-center gap-2">
                            <input
                              ref={logoInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleLogoUpload}
                              className="hidden"
                              data-testid="input-logo-file"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => logoInputRef.current?.click()}
                              disabled={isUploadingLogo}
                              data-testid="button-upload-logo"
                            >
                              <Upload className="h-4 w-4 mr-2" />
                              {isUploadingLogo ? "Đang tải lên..." : "Upload ảnh"}
                            </Button>
                            {editValues[config.configKey] && (
                              <span className="text-sm text-muted-foreground">
                                Hoặc nhập URL trực tiếp
                              </span>
                            )}
                          </div>
                          {editValues[config.configKey] && (
                            <div className="mt-2">
                              <Label>Xem trước:</Label>
                              <div className="mt-2 p-4 border rounded-lg bg-muted/50">
                                <img 
                                  src={editValues[config.configKey]} 
                                  alt="Logo preview" 
                                  className="h-16 object-contain"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <Input
                          id={`edit-${config.configKey}`}
                          value={editValues[config.configKey] || ""}
                          onChange={(e) => setEditValues({
                            ...editValues,
                            [config.configKey]: e.target.value
                          })}
                          className="mt-2"
                          data-testid={`input-${config.configKey}`}
                        />
                      )}
                    </div>
                  ) : config.configKey === "features" ? (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <Label>Danh sách tính năng</Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addFeature}
                          data-testid="button-add-feature"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Thêm tính năng
                        </Button>
                      </div>
                      <div className="space-y-4">
                        {(editValues.features || []).map((feature: Feature, index: number) => (
                          <Card key={index} className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <Label>Tiêu đề</Label>
                                <Input
                                  value={feature.title}
                                  onChange={(e) => updateFeature(index, "title", e.target.value)}
                                  data-testid={`input-feature-title-${index}`}
                                />
                              </div>
                              <div>
                                <Label>Mô tả</Label>
                                <Input
                                  value={feature.description}
                                  onChange={(e) => updateFeature(index, "description", e.target.value)}
                                  data-testid={`input-feature-description-${index}`}
                                />
                              </div>
                              <div className="flex items-end space-x-2">
                                <div className="flex-1">
                                  <Label>Icon</Label>
                                  <Input
                                    value={feature.icon}
                                    onChange={(e) => updateFeature(index, "icon", e.target.value)}
                                    data-testid={`input-feature-icon-${index}`}
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => removeFeature(index)}
                                  data-testid={`button-remove-feature-${index}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ) : config.configKey === "benefits" ? (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <Label>Danh sách lợi ích</Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addBenefit}
                          data-testid="button-add-benefit"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Thêm lợi ích
                        </Button>
                      </div>
                      <div className="space-y-4">
                        {(editValues.benefits || []).map((benefit: Benefit, index: number) => (
                          <Card key={index} className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <Label>Tiêu đề</Label>
                                <Input
                                  value={benefit.title}
                                  onChange={(e) => updateBenefit(index, "title", e.target.value)}
                                  data-testid={`input-benefit-title-${index}`}
                                />
                              </div>
                              <div>
                                <Label>Mô tả</Label>
                                <Input
                                  value={benefit.description}
                                  onChange={(e) => updateBenefit(index, "description", e.target.value)}
                                  data-testid={`input-benefit-description-${index}`}
                                />
                              </div>
                              <div className="flex items-end space-x-2">
                                <div className="flex-1">
                                  <Label>Icon</Label>
                                  <Input
                                    value={benefit.icon}
                                    onChange={(e) => updateBenefit(index, "icon", e.target.value)}
                                    data-testid={`input-benefit-icon-${index}`}
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => removeBenefit(index)}
                                  data-testid={`button-remove-benefit-${index}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Label>JSON Value</Label>
                      <Textarea
                        value={JSON.stringify(editValues[config.configKey] || config.configValue, null, 2)}
                        onChange={(e) => {
                          try {
                            const parsed = JSON.parse(e.target.value);
                            setEditValues({
                              ...editValues,
                              [config.configKey]: parsed
                            });
                          } catch (err) {
                            // Invalid JSON, don't update
                          }
                        }}
                        rows={6}
                        className="mt-2 font-mono"
                        data-testid={`textarea-json-${config.configKey}`}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {config.configType === "text" ? (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-900">
                        {config.configValue}
                      </p>
                    </div>
                  ) : config.configType === "json" ? (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <pre className="text-xs text-gray-600 overflow-auto">
                        {JSON.stringify(config.configValue, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-900">
                        {String(config.configValue)}
                      </p>
                    </div>
                  )}
                  <div className="text-xs text-gray-500">
                    Cập nhật lần cuối: {new Date(config.updatedAt).toLocaleString("vi-VN")}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}