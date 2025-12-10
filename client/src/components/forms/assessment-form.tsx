import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, FileText, Users, Eye, CheckCircle, BarChart } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface AssessmentFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

const formativeOptions = [
  "Quan sát hoạt động", "Exit tickets", "Câu hỏi nhanh", "Peer feedback",
  "Portfolio entries", "Check-in discussions", "Quick polls", "Mini quizzes"
];

const summativeOptions = [
  "Dự án cuối khóa", "Presentation", "Báo cáo nghiên cứu", "Sản phẩm sáng tạo",
  "Bài kiểm tra tổng hợp", "Exhibition", "Portfolio đánh giá", "Rubric tổng thể"
];

const assessmentTypes = [
  {
    title: "Portfolio Assessment",
    description: "Thu thập các sản phẩm học tập theo thời gian",
    icon: FileText,
    benefits: ["Theo dõi tiến bộ", "Đa dạng sản phẩm", "Tự phản ánh", "Holistic view"],
    field: "portfolioAssessment"
  },
  {
    title: "Peer Assessment", 
    description: "Học sinh đánh giá lẫn nhau",
    icon: Users,
    benefits: ["Kỹ năng đánh giá", "Học từ bạn bè", "Tăng trách nhiệm", "Multiple perspectives"],
    field: "peerAssessment"
  },
  {
    title: "Self Assessment",
    description: "Học sinh tự đánh giá việc học của mình",
    icon: Eye,
    benefits: ["Tự nhận thức", "Metacognition", "Tự chủ học tập", "Growth mindset"],
    field: "selfAssessment"
  }
];

export default function AssessmentForm({ form }: AssessmentFormProps) {
  const watchedFormative = form.watch("assessmentActivities.formativeAssessment") || [];
  const watchedSummative = form.watch("assessmentActivities.summativeAssessment") || [];

  const toggleFormativeAssessment = (assessment: string) => {
    const current = watchedFormative;
    const updated = current.includes(assessment)
      ? current.filter(a => a !== assessment)
      : [...current, assessment];
    
    form.setValue("assessmentActivities.formativeAssessment", updated);
  };

  const toggleSummativeAssessment = (assessment: string) => {
    const current = watchedSummative;
    const updated = current.includes(assessment)
      ? current.filter(a => a !== assessment)
      : [...current, assessment];
    
    form.setValue("assessmentActivities.summativeAssessment", updated);
  };

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Hoạt động đánh giá
        </CardTitle>
        <CardDescription>
          Thiết kế hệ thống đánh giá toàn diện cho chương trình STEAM
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Assessment Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-2 flex items-center">
                <BarChart className="mr-2 h-4 w-4 text-primary" />
                Đánh giá quá trình (Formative)
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Đánh giá thường xuyên trong quá trình học để điều chỉnh kịp thời
              </p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Không chấm điểm</li>
                <li>• Phản hồi ngay lập tức</li>
                <li>• Hướng dẫn cải thiện</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-secondary/5 border-secondary/20">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-2 flex items-center">
                <CheckCircle className="mr-2 h-4 w-4 text-secondary" />
                Đánh giá tổng kết (Summative)
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Đánh giá cuối giai đoạn để xác định mức độ đạt được mục tiêu
              </p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Chấm điểm chính thức</li>
                <li>• Đánh giá tổng thể</li>
                <li>• Báo cáo kết quả học tập</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Formative Assessment */}
        <div className="space-y-4">
          <h3 className="font-display font-medium text-lg flex items-center">
            <BarChart className="mr-2 h-5 w-5 text-primary" />
            Đánh giá quá trình
          </h3>
          
          <div className="flex flex-wrap gap-2">
            {formativeOptions.map((option) => (
              <Badge
                key={option}
                variant={watchedFormative.includes(option) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => toggleFormativeAssessment(option)}
                data-testid={`formative-${option.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {option}
              </Badge>
            ))}
          </div>
        </div>

        {/* Summative Assessment */}
        <div className="space-y-4">
          <h3 className="font-display font-medium text-lg flex items-center">
            <CheckCircle className="mr-2 h-5 w-5 text-secondary" />
            Đánh giá tổng kết
          </h3>
          
          <div className="flex flex-wrap gap-2">
            {summativeOptions.map((option) => (
              <Badge
                key={option}
                variant={watchedSummative.includes(option) ? "default" : "outline"}
                className="cursor-pointer hover:bg-secondary hover:text-secondary-foreground transition-colors"
                onClick={() => toggleSummativeAssessment(option)}
                data-testid={`summative-${option.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {option}
              </Badge>
            ))}
          </div>
        </div>

        {/* Assessment Types */}
        <div className="space-y-6">
          <h3 className="font-display font-medium text-lg">Phương pháp đánh giá bổ sung</h3>
          
          <div className="grid grid-cols-1 gap-4">
            {assessmentTypes.map((assessment) => {
              const Icon = assessment.icon;
              
              return (
                <FormField
                  key={assessment.field}
                  control={form.control}
                  name={`assessmentActivities.${assessment.field}` as any}
                  render={({ field }) => (
                    <Card className={`transition-all ${
                      field.value ? "border-2 border-primary bg-primary/5" : "border border-input"
                    }`}>
                      <CardContent className="p-4">
                        <FormItem className="flex items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid={`checkbox-${assessment.field}`}
                            />
                          </FormControl>
                          
                          <FormLabel className="flex-1 cursor-pointer font-normal">
                            <div className="flex items-center space-x-3 mb-2">
                              <Icon className="h-5 w-5 text-primary" />
                              <h4 className="font-semibold">{assessment.title}</h4>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">{assessment.description}</p>
                            
                            <div className="flex flex-wrap gap-1">
                              {assessment.benefits.map((benefit) => (
                                <Badge key={benefit} variant="secondary" className="text-xs">
                                  {benefit}
                                </Badge>
                              ))}
                            </div>
                          </FormLabel>
                        </FormItem>
                      </CardContent>
                    </Card>
                  )}
                />
              );
            })}
          </div>
        </div>

        {/* Assessment Timeline */}
        <Card className="bg-muted">
          <CardContent className="p-6">
            <h4 className="font-medium mb-3 flex items-center">
              <ClipboardCheck className="mr-2 h-5 w-5 text-accent" />
              Lịch trình đánh giá đề xuất
            </h4>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-card rounded p-3">
                  <h5 className="font-medium mb-1">Hàng tuần</h5>
                  <p className="text-muted-foreground text-xs">Formative assessment, quan sát hoạt động</p>
                </div>
                <div className="bg-card rounded p-3">
                  <h5 className="font-medium mb-1">Giữa khóa</h5>
                  <p className="text-muted-foreground text-xs">Portfolio review, peer feedback</p>
                </div>
                <div className="bg-card rounded p-3">
                  <h5 className="font-medium mb-1">Cuối khóa</h5>
                  <p className="text-muted-foreground text-xs">Summative assessment, project presentation</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
