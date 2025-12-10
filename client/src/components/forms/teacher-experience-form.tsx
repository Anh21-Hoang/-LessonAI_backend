import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Presentation, Award, BookOpen, Users } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface TeacherExperienceFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

const experienceLevels = [
  {
    value: "full",
    title: "Giáo viên có kinh nghiệm STEAM đầy đủ",
    description: "Đã giảng dạy STEAM từ 2+ năm, thành thạo các phương pháp",
    icon: Award,
    color: "secondary",
    features: [
      "Tự tin với dự án phức tạp",
      "Quản lý thời gian hiệu quả",
      "Kinh nghiệm xử lý tình huống",
      "Kỹ năng hướng dẫn nhóm tốt"
    ]
  },
  {
    value: "partial",
    title: "Giáo viên có một phần kinh nghiệm",
    description: "Đã dạy các môn riêng lẻ, cần hỗ trợ tích hợp STEAM",
    icon: BookOpen,
    color: "primary",
    features: [
      "Cần hướng dẫn chi tiết hơn",
      "Hỗ trợ kết nối liên môn",
      "Gợi ý quản lý thời gian",
      "Mẫu hoạt động cụ thể"
    ]
  },
  {
    value: "minimal",
    title: "Giáo viên mới với STEAM",
    description: "Ít hoặc chưa có kinh nghiệm, cần hỗ trợ toàn diện",
    icon: Users,
    color: "accent",
    features: [
      "Hướng dẫn từng bước chi tiết",
      "Video minh họa hoạt động",
      "Checklist chuẩn bị đầy đủ",
      "Câu hỏi thường gặp & giải đáp"
    ]
  }
];

export default function TeacherExperienceForm({ form }: TeacherExperienceFormProps) {
  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Đánh giá năng lực giáo viên
        </CardTitle>
        <CardDescription>
          Xác định mức độ kinh nghiệm để tạo giáo án phù hợp với năng lực giảng dạy
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <FormField
          control={form.control}
          name="teacherExperience"
          render={({ field }) => (
            <FormItem className="space-y-6">
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="space-y-4"
                >
                  {experienceLevels.map((level) => {
                    const Icon = level.icon;
                    const isSelected = field.value === level.value;
                    
                    return (
                      <Card
                        key={level.value}
                        className={`cursor-pointer transition-all ${
                          isSelected 
                            ? "border-2 border-primary bg-primary/5" 
                            : "border border-input hover:border-primary"
                        }`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <RadioGroupItem
                              value={level.value}
                              id={level.value}
                              className="mt-1"
                              data-testid={`radio-experience-${level.value}`}
                            />
                            
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <div className={
                                  level.color === 'secondary' 
                                    ? "w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center"
                                    : level.color === 'primary'
                                    ? "w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center"
                                    : "w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center"
                                }>
                                  <Icon className={
                                    level.color === 'secondary' 
                                      ? "h-5 w-5 text-secondary"
                                      : level.color === 'primary'
                                      ? "h-5 w-5 text-primary"
                                      : "h-5 w-5 text-accent"
                                  } />
                                </div>
                                <div>
                                  <h3 className="font-semibold">{level.title}</h3>
                                  <p className="text-sm text-muted-foreground">{level.description}</p>
                                </div>
                              </div>
                              
                              <div className="mt-4">
                                <p className="text-sm font-medium mb-2">Hỗ trợ sẽ cung cấp:</p>
                                <div className="grid grid-cols-2 gap-2">
                                  {level.features.map((feature, index) => (
                                    <div key={index} className="flex items-center space-x-2">
                                      <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                                      <span className="text-xs text-muted-foreground">{feature}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Additional Support */}
        <Card className="bg-accent/10">
          <CardContent className="p-6">
            <h4 className="font-medium mb-3 flex items-center">
              <Presentation className="mr-2 h-5 w-5 text-accent" />
              Hỗ trợ bổ sung cho giáo viên
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h5 className="font-medium">Tài liệu đào tạo:</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Video hướng dẫn từng bước</li>
                  <li>• Cẩm nang phương pháp STEAM</li>
                  <li>• Mẫu hoạt động tương tác</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h5 className="font-medium">Hỗ trợ kỹ thuật:</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Chat với AI Assistant</li>
                  <li>• Cộng đồng giáo viên</li>
                  <li>• Webinar định kỳ</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
