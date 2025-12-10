import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Lightbulb, CheckCircle, Send, FileText, Presentation, Users } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AIAssistantProps {
  currentStep: number;
  formData: any;
}

const stepTips = {
  1: [
    "90 phút là thời lượng lý tưởng cho các hoạt động STEAM tương tác",
    "2 buổi/tuần giúp duy trì sự liên tục trong học tập",
    "12-16 tuần phù hợp cho một dự án STEAM hoàn chỉnh"
  ],
  2: [
    "Xác định rõ độ tuổi để điều chỉnh nội dung phù hợp",
    "Sở thích của học sinh giúp tạo hoạt động hấp dẫn hơn",
    "Kiến thức nền tảng quyết định mức độ khó của bài học"
  ],
  3: [
    "Giáo viên có kinh nghiệm sẽ có giáo án chi tiết hơn",
    "Hỗ trợ thêm tài liệu cho giáo viên mới bắt đầu",
    "Đào tạo về phương pháp STEAM nếu cần thiết"
  ],
  4: [
    "Chọn chủ đề phù hợp với độ tuổi và sở thích",
    "Kết hợp nhiều lĩnh vực STEAM để tăng tính liên kết",
    "Đảm bảo tính thực tiễn và ứng dụng cao"
  ],
  5: [
    "Không gian linh hoạt giúp đa dạng hoạt động học tập",
    "Trang thiết bị cơ bản vẫn có thể tạo bài học hiệu quả",
    "An toàn là ưu tiên hàng đầu trong STEAM"
  ],
  6: [
    "Project-based learning phù hợp với STEAM",
    "Kết hợp nhiều phương pháp để tăng hiệu quả",
    "Đảm bảo học sinh là trung tâm của quá trình học"
  ],
  7: [
    "Cân bằng giữa hoạt động nhóm và cá nhân",
    "Công cụ tương tác tăng sự hứng thú học tập",
    "Hoạt động thực hành là cốt lõi của STEAM"
  ],
  8: [
    "Đánh giá quá trình quan trọng như đánh giá kết quả",
    "Portfolio giúp theo dõi tiến bộ của học sinh",
    "Tự đánh giá phát triển tư duy phản biện"
  ]
};

const quickQuestions = {
  1: [
    "Gợi ý thời gian phù hợp cho độ tuổi 8-10?",
    "So sánh các mô hình thời lượng?"
  ],
  2: [
    "Cách xác định sở thích của học sinh?",
    "Điều chỉnh nội dung theo độ tuổi?"
  ],
  3: [
    "Hỗ trợ gì cho giáo viên mới?",
    "Tài liệu đào tạo STEAM?"
  ],
  4: [
    "Chủ đề STEAM phổ biến cho trẻ em?",
    "Kết hợp các lĩnh vực như thế nào?"
  ],
  5: [
    "Tối ưu hóa không gian học tập nhỏ?",
    "Thiết bị cần thiết tối thiểu?"
  ],
  6: [
    "Phương pháp nào phù hợp nhất?",
    "Kết hợp các phương pháp dạy học?"
  ],
  7: [
    "Hoạt động tương tác hấp dẫn?",
    "Cân bằng lý thuyết và thực hành?"
  ],
  8: [
    "Thiết kế rubric đánh giá STEAM?",
    "Công cụ đánh giá hiệu quả?"
  ]
};

export default function AIAssistant({ currentStep, formData }: AIAssistantProps) {
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ type: 'user' | 'ai', message: string }>>([]);

  // AI Chat mutation
  const chatMutation = useMutation({
    mutationFn: async ({ message, context }: { message: string; context?: any }) => {
      const response = await apiRequest('POST', '/api/chat', { message, context });
      return response.json();
    }
  });

  const currentTips = stepTips[currentStep as keyof typeof stepTips] || [];
  const currentQuestions = quickQuestions[currentStep as keyof typeof quickQuestions] || [];

  const handleQuickQuestion = (question: string) => {
    setChatInput(question);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim() || chatMutation.isPending) return;

    const userMessage = chatInput.trim();
    setChatInput("");
    setChatHistory(prev => [...prev, { type: 'user', message: userMessage }]);
    
    // Call real OpenAI API
    chatMutation.mutate(
      { message: userMessage, context: formData },
      {
        onSuccess: (data: any) => {
          setChatHistory(prev => [...prev, { 
            type: 'ai', 
            message: data.response || "Xin lỗi, tôi không thể trả lời câu hỏi này lúc này."
          }]);
        },
        onError: (error: any) => {
          setChatHistory(prev => [...prev, { 
            type: 'ai', 
            message: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau."
          }]);
          console.error('Chat error:', error);
        }
      }
    );
  };

  const calculateEstimatedContent = () => {
    const { duration } = formData;
    if (!duration) return { sessions: 0, slides: 0, hours: 0 };
    
    const totalSessions = (duration.totalWeeks || 12) * (duration.sessionsPerWeek || 2);
    const totalHours = totalSessions * (duration.hoursPerSession || 1.5);
    const estimatedSlides = totalSessions * 12; // ~12 slides per session
    
    return {
      sessions: totalSessions,
      slides: estimatedSlides,
      hours: totalHours
    };
  };

  const estimated = calculateEstimatedContent();

  return (
    <aside className="w-80 bg-card border-l border-border">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-accent to-secondary rounded-full flex items-center justify-center">
            <Bot className="text-white" />
          </div>
          <div>
            <h3 className="font-display font-semibold">AI Assistant</h3>
            <p className="text-xs text-muted-foreground">Hỗ trợ thiết kế giáo án</p>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="bg-accent/10 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-sm mb-3 flex items-center">
            <Lightbulb className="mr-2 text-accent" />
            Gợi ý cho bước này
          </h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {currentTips.map((tip, index) => (
              <li key={index} className="flex items-start space-x-2">
                <CheckCircle className="text-secondary text-xs mt-0.5 flex-shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Preview Generated Content */}
        <div className="space-y-4 mb-6">
          <h4 className="font-medium text-sm">Nội dung sẽ được tạo</h4>
          
          <Card className="bg-muted">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <FileText className="text-primary" />
                <span className="font-medium text-sm">Giáo án chi tiết</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>✓ Mục tiêu học tập cho {estimated.sessions} buổi</p>
                <p>✓ Phân bổ nội dung theo thời gian</p>
                <p>✓ Kế hoạch đánh giá định kỳ</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <Presentation className="text-primary" />
                <span className="font-medium text-sm">Slide thuyết trình</span>
              </div>
              <div className="slide-preview rounded mb-2 flex items-center justify-center">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Presentation className="h-4 w-4 text-white" />
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                <p>Dự kiến: ~{estimated.slides} slide cho {estimated.sessions} buổi học</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <Bot className="text-primary" />
                <span className="font-medium text-sm">Avatar 3D</span>
              </div>
              <div className="w-full h-20 bg-gradient-to-br from-secondary to-primary rounded mb-2 flex items-center justify-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Users className="text-white" />
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                <p>Giảng viên ảo với giọng nói tự nhiên</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="border-t border-border pt-6">
          <div className="bg-muted rounded-lg p-3 mb-3 max-h-40 overflow-y-auto">
            {chatHistory.length === 0 ? (
              <div className="flex items-start space-x-2">
                <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="text-white text-xs" />
                </div>
                <div className="text-sm">
                  <p>Có thể tôi giúp gì cho việc thiết lập này? Ví dụ:</p>
                  <div className="mt-2 space-y-1">
                    {currentQuestions.map((question, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        size="sm"
                        className="text-xs bg-white rounded px-2 py-1 hover:bg-accent hover:text-white transition-colors h-auto"
                        onClick={() => handleQuickQuestion(question)}
                        data-testid={`quick-question-${index}`}
                      >
                        {question}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {chatHistory.map((chat, index) => (
                  <div key={index} className={`flex items-start space-x-2 ${chat.type === 'user' ? 'justify-end' : ''}`}>
                    {chat.type === 'ai' && (
                      <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot className="text-white text-xs" />
                      </div>
                    )}
                    <div className={`text-sm p-2 rounded ${chat.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-white'}`}>
                      {chat.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex space-x-2">
            <Input
              placeholder="Hỏi AI Assistant..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 text-sm"
              data-testid="input-ai-chat"
            />
            <Button
              size="sm"
              onClick={handleSendMessage}
              disabled={!chatInput.trim()}
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
