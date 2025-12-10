import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Header from "@/components/layout/header";
import { Brain, Save, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface AIPrompt {
  id: string;
  configKey: string;
  configValue: string;
  configType: string;
  description: string | null;
  updatedAt: string | null;
}

const promptDescriptions: Record<string, { title: string; description: string; placeholder: string }> = {
  "ai_prompt_chat": {
    title: "AI Chat Assistant",
    description: "Prompt hệ thống cho AI chat assistant giúp giáo viên thiết kế giáo án",
    placeholder: "Bạn là một AI Assistant chuyên về giáo dục STEAM..."
  },
  "ai_prompt_lesson_plan": {
    title: "Tạo giáo án (Lesson Plan)",
    description: "Prompt template để AI tạo giáo án STEAM chi tiết. Sử dụng {{biến}} để thay thế giá trị động.",
    placeholder: "Tạo giáo án STEAM chi tiết cho:\n\nCHƯƠNG TRÌNH: {{title}}\nMÔN HỌC: {{subject}}..."
  },
  "ai_prompt_lesson_plan_system": {
    title: "System Prompt - Giáo án",
    description: "Prompt hệ thống định nghĩa vai trò của AI khi tạo giáo án",
    placeholder: "Bạn là một chuyên gia giáo dục STEAM hàng đầu..."
  },
  "ai_prompt_worksheet": {
    title: "Tạo phiếu học tập (Worksheet)",
    description: "Prompt template để AI tạo phiếu bài tập. Sử dụng {{biến}} để thay thế giá trị động.",
    placeholder: "Dựa trên giáo án STEAM, tạo phiếu học tập cho học sinh độ tuổi {{ageGroup}}..."
  },
  "ai_prompt_worksheet_system": {
    title: "System Prompt - Phiếu học tập",
    description: "Prompt hệ thống định nghĩa vai trò của AI khi tạo phiếu bài tập",
    placeholder: "Bạn là chuyên gia thiết kế hoạt động học tập cho trẻ em..."
  }
};

export default function AdminPromptsPage() {
  const { toast } = useToast();
  const [editingPrompts, setEditingPrompts] = useState<Record<string, string>>({});

  const { data: prompts, isLoading } = useQuery<AIPrompt[]>({
    queryKey: ["/api/admin/ai-prompts"],
  });

  const updatePromptMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      return await apiRequest("PUT", `/api/admin/ai-prompts/${key}`, { configValue: value });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ai-prompts"] });
      toast({
        title: "Đã lưu thành công",
        description: `Prompt "${promptDescriptions[variables.key]?.title}" đã được cập nhật`,
      });
      // Clear editing state for this prompt
      setEditingPrompts(prev => {
        const newState = { ...prev };
        delete newState[variables.key];
        return newState;
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Lỗi khi lưu",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra",
      });
    },
  });

  const seedPromptsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/admin/seed-ai-prompts", {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ai-prompts"] });
      const created = data.results.filter((r: any) => r.status === "created").length;
      const existing = data.results.filter((r: any) => r.status === "already_exists").length;
      toast({
        title: "Seed prompts thành công",
        description: `Đã tạo ${created} prompts mới. ${existing > 0 ? `${existing} prompts đã tồn tại.` : ""}`,
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Lỗi khi seed prompts",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra",
      });
    },
  });

  const handleSavePrompt = (key: string) => {
    const value = editingPrompts[key];
    if (!value) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Prompt không được để trống",
      });
      return;
    }
    updatePromptMutation.mutate({ key, value });
  };

  const getPromptValue = (prompt: AIPrompt) => {
    return editingPrompts[prompt.configKey] ?? (prompt.configValue as string || "");
  };

  const hasChanges = (prompt: AIPrompt) => {
    return editingPrompts[prompt.configKey] !== undefined && 
           editingPrompts[prompt.configKey] !== (prompt.configValue as string || "");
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

  const allPromptKeys = Object.keys(promptDescriptions);
  const existingKeys = new Set(prompts?.map(p => p.configKey) || []);
  const missingKeys = allPromptKeys.filter(key => !existingKeys.has(key));

  return (
    <>
      <Header />
      <div className="container mx-auto p-6" data-testid="admin-prompts-page">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="page-title">
              Quản lý AI Prompts
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Tùy chỉnh các prompt mà AI sử dụng để sinh giáo án, phiếu bài tập và nội dung khác. 
            Thay đổi prompts để "dạy" AI cách tạo nội dung chính xác và phù hợp hơn.
          </p>
        </div>

        {missingKeys.length > 0 && (
          <Card className="mb-6 border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10">
            <CardHeader>
              <CardTitle className="text-yellow-800 dark:text-yellow-200">
                Cần khởi tạo prompts
              </CardTitle>
              <CardDescription>
                Một số prompts chưa có trong database. Nhấn nút bên dưới để khởi tạo các prompts mặc định.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside text-sm text-yellow-700 dark:text-yellow-300 mb-4">
                {missingKeys.map(key => (
                  <li key={key}>{promptDescriptions[key]?.title || key}</li>
                ))}
              </ul>
              <Button
                data-testid="button-seed-prompts"
                onClick={() => seedPromptsMutation.mutate()}
                disabled={seedPromptsMutation.isPending}
                className="bg-yellow-600 hover:bg-yellow-700 text-white"
              >
                {seedPromptsMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    <span>Đang khởi tạo...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    <span>Khởi tạo Prompts Mặc định</span>
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6">
          {prompts?.map((prompt) => {
            const info = promptDescriptions[prompt.configKey];
            if (!info) return null;

            return (
              <Card key={prompt.id} className="border-2" data-testid={`prompt-card-${prompt.configKey}`}>
                <CardHeader>
                  <CardTitle className="text-xl">{info.title}</CardTitle>
                  <CardDescription>{info.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor={`prompt-${prompt.configKey}`}>
                        Prompt Content
                      </Label>
                      <Textarea
                        id={`prompt-${prompt.configKey}`}
                        data-testid={`textarea-${prompt.configKey}`}
                        value={getPromptValue(prompt)}
                        onChange={(e) => setEditingPrompts(prev => ({
                          ...prev,
                          [prompt.configKey]: e.target.value
                        }))}
                        placeholder={info.placeholder}
                        className="mt-2 min-h-[200px] font-mono text-sm"
                      />
                      {prompt.configKey.includes('lesson_plan') || prompt.configKey.includes('worksheet') ? (
                        <p className="text-sm text-gray-500 mt-2">
                          💡 Sử dụng <code className="bg-gray-100 px-1 rounded">{'{{biến}}'}</code> để thay thế giá trị động 
                          (ví dụ: {'{{title}}'}, {'{{ageGroup}}'}, {'{{steamTopic}}'})
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        {prompt.updatedAt && (
                          <span>Cập nhật: {new Date(prompt.updatedAt).toLocaleString('vi-VN')}</span>
                        )}
                      </div>
                      <Button
                        data-testid={`button-save-${prompt.configKey}`}
                        onClick={() => handleSavePrompt(prompt.configKey)}
                        disabled={!hasChanges(prompt) || updatePromptMutation.isPending}
                        className="flex items-center gap-2"
                      >
                        {updatePromptMutation.isPending ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Đang lưu...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Lưu thay đổi</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {(!prompts || prompts.length === 0) && (
          <Card>
            <CardContent className="py-12 text-center">
              <Brain className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">Chưa có AI Prompts</h3>
              <p className="text-gray-600">
                Vui lòng chạy seed database để khởi tạo các prompts mặc định
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
