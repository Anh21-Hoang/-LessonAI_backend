import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building, Wifi, Monitor, Wrench, AlertTriangle, CheckCircle } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface LearningSpaceFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

const facilityLevels = [
  {
    value: "basic",
    title: "Cơ sở vật chất cơ bản",
    description: "Lớp học thông thường với thiết bị tối thiểu",
    icon: Building,
    equipment: ["Bảng đen/trắng", "Bàn ghế", "Điện cơ bản", "Không gian an toàn"],
    limitations: ["Không có máy tính", "Ít thiết bị thí nghiệm", "Không gian hạn chế"]
  },
  {
    value: "intermediate", 
    title: "Cơ sở vật chất trung bình",
    description: "Phòng học có một số thiết bị hiện đại",
    icon: Monitor,
    equipment: ["Máy chiếu", "1-2 máy tính", "Bộ thí nghiệm cơ bản", "Internet", "Loa microphone"],
    limitations: ["Thiết bị có hạn", "Cần chia sẻ thiết bị", "Không gian vừa phải"]
  },
  {
    value: "advanced",
    title: "Cơ sở vật chất hiện đại",  
    description: "Phòng lab STEAM đầy đủ trang thiết bị",
    icon: Wrench,
    equipment: ["Máy tính cho mỗi nhóm", "Bộ robot/Arduino", "Máy in 3D", "Thiết bị VR/AR", "Lab khoa học đầy đủ"],
    limitations: ["Cần đào tạo sử dụng", "Chi phí bảo trì", "Quản lý thiết bị phức tạp"]
  }
];

const commonEquipment = [
  "Máy tính/Laptop", "Máy chiếu", "Loa/Microphone", "Bảng tương tác",
  "Robot giáo dục", "Arduino/Raspberry Pi", "Máy in 3D", "Kính VR/AR",
  "Bộ thí nghiệm khoa học", "Dụng cụ thủ công", "Vật liệu xây dựng", "Camera",
  "Cảm biến IoT", "Bộ sơn/vẽ", "Keo dán/kéo cắt", "Giấy/Cardboard"
];

export default function LearningSpaceForm({ form }: LearningSpaceFormProps) {
  const watchedEquipment = form.watch("learningSpace.equipment") || [];
  const facilityLevel = form.watch("learningSpace.facilityLevel");

  const toggleEquipment = (equipment: string) => {
    const currentEquipment = watchedEquipment;
    const newEquipment = currentEquipment.includes(equipment)
      ? currentEquipment.filter(e => e !== equipment)
      : [...currentEquipment, equipment];
    
    form.setValue("learningSpace.equipment", newEquipment);
  };

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Không gian học tập
        </CardTitle>
        <CardDescription>
          Đánh giá cơ sở vật chất và thiết bị có sẵn để tối ưu hóa hoạt động học tập
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Facility Level */}
        <FormField
          control={form.control}
          name="learningSpace.facilityLevel"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center space-x-2">
                <Building className="h-4 w-4" />
                <span>Mức độ cơ sở vật chất</span>
              </FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="space-y-4"
                >
                  {facilityLevels.map((level) => {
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
                        onClick={() => field.onChange(level.value)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start space-x-3">
                            <RadioGroupItem
                              value={level.value}
                              id={level.value}
                              className="mt-1"
                              data-testid={`radio-facility-${level.value}`}
                            />
                            
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <Icon className="h-5 w-5 text-primary" />
                                <h3 className="font-semibold">{level.title}</h3>
                              </div>
                              <p className="text-sm text-muted-foreground mb-3">{level.description}</p>
                              
                              <div className="space-y-3">
                                <div>
                                  <span className="text-xs font-medium flex items-center space-x-1 mb-1">
                                    <CheckCircle className="h-3 w-3 text-secondary" />
                                    <span>Có sẵn:</span>
                                  </span>
                                  <div className="flex flex-wrap gap-1">
                                    {level.equipment.map((item) => (
                                      <Badge key={item} variant="secondary" className="text-xs">
                                        {item}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                
                                <div>
                                  <span className="text-xs font-medium flex items-center space-x-1 mb-1">
                                    <AlertTriangle className="h-3 w-3 text-accent" />
                                    <span>Hạn chế:</span>
                                  </span>
                                  <div className="flex flex-wrap gap-1">
                                    {level.limitations.map((limitation) => (
                                      <Badge key={limitation} variant="outline" className="text-xs">
                                        {limitation}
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

        {/* Available Equipment */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Wrench className="h-4 w-4" />
            <label className="text-sm font-medium">Thiết bị có sẵn</label>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {commonEquipment.map((equipment) => (
              <Badge
                key={equipment}
                variant={watchedEquipment.includes(equipment) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => toggleEquipment(equipment)}
                data-testid={`equipment-${equipment.toLowerCase().replace(/\s+/g, '-').replace(/\//g, '-')}`}
              >
                {equipment}
              </Badge>
            ))}
          </div>
          
          <p className="text-xs text-muted-foreground">
            Chọn thiết bị có sẵn để AI đề xuất hoạt động phù hợp
          </p>
        </div>

        {/* Space Flexibility */}
        <FormField
          control={form.control}
          name="learningSpace.hasMultipleSpaces"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="checkbox-multiple-spaces"
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Có thể sử dụng nhiều không gian khác nhau</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Ví dụ: Lớp học, lab khoa học, sân chơi, thư viện, v.v.
                </p>
              </div>
            </FormItem>
          )}
        />

        {/* Space Limitations */}
        <FormField
          control={form.control}
          name="learningSpace.spaceLimitations"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hạn chế về không gian (tùy chọn)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Mô tả các hạn chế như: diện tích nhỏ, ồn ào, thiếu ánh sáng, không có nước, v.v..."
                  className="min-h-[80px]"
                  {...field}
                  data-testid="textarea-space-limitations"
                />
              </FormControl>
              <FormMessage />
              <p className="text-xs text-muted-foreground">
                Giúp AI đề xuất hoạt động phù hợp với điều kiện thực tế
              </p>
            </FormItem>
          )}
        />

        {/* Safety Considerations */}
        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-4">
            <h4 className="font-medium mb-3 flex items-center">
              <AlertTriangle className="mr-2 h-4 w-4 text-accent" />
              Lưu ý về an toàn
            </h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• Đảm bảo không gian phù hợp với độ tuổi học sinh</p>
              <p>• Kiểm tra an toàn điện và thiết bị trước khi sử dụng</p>
              <p>• Chuẩn bị kế hoạch sơ tán khẩn cấp</p>
              <p>• Giám sát chặt chẽ khi sử dụng dụng cụ sắc nhọn</p>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
