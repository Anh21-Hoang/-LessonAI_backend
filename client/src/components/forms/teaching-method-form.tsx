import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Search, Users, FlaskConical, CheckCircle } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface TeachingMethodFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

const teachingMethods = [
  {
    value: "project_based",
    title: "Project-Based Learning (PBL)",
    description: "Học thông qua dự án thực tế, giải quyết vấn đề cụ thể",
    icon: Lightbulb,
    color: "primary",
    characteristics: [
      "Dự án dài hạn",
      "Sản phẩm cụ thể",
      "Làm việc nhóm",
      "Thực tế ứng dụng"
    ],
    benefits: [
      "Phát triển kỹ năng 21st century",
      "Tăng cường hợp tác",
      "Học tập có ý nghĩa",
      "Kết nối với thực tế"
    ],
    suitableFor: ["9-18 tuổi", "Dự án dài hạn", "Nhóm 3-5 học sinh"]
  },
  {
    value: "inquiry_based",
    title: "Inquiry-Based Learning",
    description: "Học thông qua đặt câu hỏi và tự khám phá",
    icon: Search,
    color: "secondary",
    characteristics: [
      "Câu hỏi mở",
      "Tự khám phá",
      "Tìm hiểu sâu",
      "Tư duy phản biện"
    ],
    benefits: [
      "Phát triển tò mò tự nhiên",
      "Kỹ năng nghiên cứu",
      "Tư duy độc lập", 
      "Hiểu biết sâu sắc"
    ],
    suitableFor: ["6+ tuổi", "Chủ đề mở", "Cá nhân hoặc nhóm nhỏ"]
  },
  {
    value: "experiential",
    title: "Experiential Learning",
    description: "Học thông qua trải nghiệm và phản ánh",
    icon: Users,
    color: "chart-3",
    characteristics: [
      "Trải nghiệm trực tiếp",
      "Phản ánh và đánh giá",
      "Áp dụng kiến thức",
      "Học từ sai lầm"
    ],
    benefits: [
      "Ghi nhớ lâu dài",
      "Kỹ năng thực hành",
      "Phát triển cảm xúc",
      "Kết nối lý thuyết-thực tế"
    ],
    suitableFor: ["Mọi độ tuổi", "Hoạt động thực hành", "Môi trường an toàn"]
  },
  {
    value: "experimental",
    title: "Experimental Learning",
    description: "Học thông qua thí nghiệm và quan sát khoa học",
    icon: FlaskConical,
    color: "chart-4",
    characteristics: [
      "Thí nghiệm khoa học",
      "Giả thuyết và kiểm tra",
      "Ghi chép dữ liệu",
      "Kết luận logic"
    ],
    benefits: [
      "Phương pháp khoa học",
      "Kỹ năng quan sát",
      "Tư duy logic",
      "Hiểu bản chất vấn đề"
    ],
    suitableFor: ["8+ tuổi", "Chủ đề khoa học", "Lab/không gian thí nghiệm"]
  }
];

export default function TeachingMethodForm({ form }: TeachingMethodFormProps) {
  const selectedMethod = form.watch("teachingMethod");

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Phương pháp dạy học
        </CardTitle>
        <CardDescription>
          Chọn phương pháp giảng dạy phù hợp với mục tiêu và điều kiện của bạn
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        <FormField
          control={form.control}
          name="teachingMethod"
          render={({ field }) => (
            <FormItem className="space-y-6">
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="space-y-6"
                >
                  {teachingMethods.map((method) => {
                    const Icon = method.icon;
                    const isSelected = field.value === method.value;
                    
                    return (
                      <Card
                        key={method.value}
                        className={`cursor-pointer transition-all ${
                          isSelected 
                            ? "border-2 border-primary bg-primary/5" 
                            : "border border-input hover:border-primary"
                        }`}
                        onClick={() => field.onChange(method.value)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <RadioGroupItem
                              value={method.value}
                              id={method.value}
                              className="mt-1"
                              data-testid={`radio-method-${method.value}`}
                            />
                            
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-3">
                                <div className={`w-12 h-12 bg-${method.color}/10 rounded-lg flex items-center justify-center`}>
                                  <Icon className={`h-6 w-6 text-${method.color}`} />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-lg">{method.title}</h3>
                                  <p className="text-sm text-muted-foreground">{method.description}</p>
                                </div>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                <div>
                                  <h4 className="font-medium text-sm mb-2">Đặc điểm:</h4>
                                  <div className="space-y-1">
                                    {method.characteristics.map((char) => (
                                      <div key={char} className="flex items-center space-x-1">
                                        <div className="w-1 h-1 bg-primary rounded-full"></div>
                                        <span className="text-xs text-muted-foreground">{char}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium text-sm mb-2">Lợi ích:</h4>
                                  <div className="space-y-1">
                                    {method.benefits.map((benefit) => (
                                      <div key={benefit} className="flex items-center space-x-1">
                                        <div className="w-1 h-1 bg-secondary rounded-full"></div>
                                        <span className="text-xs text-muted-foreground">{benefit}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium text-sm mb-2">Phù hợp với:</h4>
                                  <div className="space-y-1">
                                    {method.suitableFor.map((suitable) => (
                                      <Badge key={suitable} variant="outline" className="text-xs mr-1 mb-1">
                                        {suitable}
                                      </Badge>
                                    ))}
                                  </div>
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

        {/* Method Combination Suggestion */}
        <Card className="bg-muted">
          <CardContent className="p-6">
            <h4 className="font-medium mb-3 flex items-center">
              <Lightbulb className="mr-2 h-5 w-5 text-accent" />
              Gợi ý kết hợp phương pháp
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h5 className="font-medium mb-2">Cho học sinh nhỏ tuổi (6-10):</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Experiential + Inquiry (70% + 30%)</li>
                  <li>• Thực hành nhiều, lý thuyết ít</li>
                  <li>• Hoạt động ngắn, đa dạng</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-2">Cho học sinh lớn tuổi (11+):</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Project-based + Experimental (60% + 40%)</li>
                  <li>• Dự án dài hạn có ý nghĩa</li>
                  <li>• Nghiên cứu độc lập</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Selection Impact */}
        {selectedMethod && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6">
              <h4 className="font-medium mb-3 flex items-center">
                <CheckCircle className="mr-2 h-4 w-4 text-primary" />
                Ảnh hưởng của phương pháp đã chọn
              </h4>
              <div className="text-sm space-y-2">
                <p><strong>Cấu trúc giáo án:</strong> Sẽ được tối ưu cho phương pháp {teachingMethods.find(m => m.value === selectedMethod)?.title}</p>
                <p><strong>Hoạt động học tập:</strong> Tập trung vào các hoạt động phù hợp với phương pháp này</p>
                <p><strong>Đánh giá:</strong> Rubric đánh giá sẽ phản ánh đặc trưng của phương pháp</p>
                <p><strong>Hỗ trợ giáo viên:</strong> Tài liệu hướng dẫn cụ thể cho phương pháp này</p>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
