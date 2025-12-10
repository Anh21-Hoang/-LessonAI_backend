import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Brain, Heart, Eye } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface StudentInfoFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

const ageGroups = [
  { value: "3-5", label: "3-5 tuổi (Mầm non)" },
  { value: "6-8", label: "6-8 tuổi (Tiểu học thấp)" },
  { value: "9-11", label: "9-11 tuổi (Tiểu học cao)" },
  { value: "12-14", label: "12-14 tuổi (THCS)" },
  { value: "15-18", label: "15-18 tuổi (THPT)" },
];

const commonInterests = [
  "Khoa học", "Công nghệ", "Toán học", "Nghệ thuật", "Âm nhạc",
  "Thể thao", "Thiên nhiên", "Động vật", "Vũ trụ", "Robot",
  "Xây dựng", "Nấu ăn", "Vẽ", "Đọc sách", "Game"
];

const learningStyles = [
  { value: "visual", label: "Thị giác (Visual)" },
  { value: "auditory", label: "Thính giác (Auditory)" },
  { value: "kinesthetic", label: "Vận động (Kinesthetic)" },
  { value: "reading", label: "Đọc/Viết (Reading/Writing)" }
];

export default function StudentInfoForm({ form }: StudentInfoFormProps) {
  const watchedInterests = form.watch("studentInfo.interests") || [];

  const toggleInterest = (interest: string) => {
    const currentInterests = watchedInterests;
    const newInterests = currentInterests.includes(interest)
      ? currentInterests.filter(i => i !== interest)
      : [...currentInterests, interest];
    
    form.setValue("studentInfo.interests", newInterests);
  };

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Thông tin học sinh
        </CardTitle>
        <CardDescription>
          Cung cấp thông tin chi tiết về học sinh để tạo nội dung phù hợp
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Age Group */}
        <FormField
          control={form.control}
          name="studentInfo.ageGroup"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Độ tuổi học sinh</span>
              </FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-age-group">
                    <SelectValue placeholder="Chọn độ tuổi" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {ageGroups.map((group) => (
                    <SelectItem key={group.value} value={group.value}>
                      {group.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Interests */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Heart className="h-4 w-4" />
            <label className="text-sm font-medium">Sở thích và quan tâm</label>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {commonInterests.map((interest) => (
              <Badge
                key={interest}
                variant={watchedInterests.includes(interest) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => toggleInterest(interest)}
                data-testid={`interest-${interest.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {interest}
              </Badge>
            ))}
          </div>
          
          <p className="text-xs text-muted-foreground">
            Chọn các sở thích để tạo nội dung hấp dẫn hơn cho học sinh
          </p>
        </div>

        {/* Prior Knowledge */}
        <FormField
          control={form.control}
          name="studentInfo.priorKnowledge"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center space-x-2">
                <Brain className="h-4 w-4" />
                <span>Kiến thức nền tảng</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Mô tả kiến thức và kỹ năng mà học sinh đã có (toán học, khoa học, công nghệ...)"
                  className="min-h-[100px]"
                  {...field}
                  data-testid="textarea-prior-knowledge"
                />
              </FormControl>
              <FormMessage />
              <p className="text-xs text-muted-foreground">
                Giúp AI điều chỉnh mức độ khó phù hợp
              </p>
            </FormItem>
          )}
        />

        {/* Learning Styles */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Eye className="h-4 w-4" />
            <label className="text-sm font-medium">Phong cách học tập ưa thích</label>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {learningStyles.map((style) => (
              <FormField
                key={style.value}
                control={form.control}
                name="studentInfo.learningStyle"
                render={({ field }) => {
                  const currentStyles = field.value || [];
                  return (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={currentStyles.includes(style.value)}
                          onCheckedChange={(checked) => {
                            const newStyles = checked
                              ? [...currentStyles, style.value]
                              : currentStyles.filter((s) => s !== style.value);
                            field.onChange(newStyles);
                          }}
                          data-testid={`checkbox-learning-style-${style.value}`}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <label className="text-sm font-medium">
                          {style.label}
                        </label>
                      </div>
                    </FormItem>
                  );
                }}
              />
            ))}
          </div>
          
          <p className="text-xs text-muted-foreground">
            Chọn các phong cách học tập để tối ưu hóa phương pháp giảng dạy
          </p>
        </div>

        {/* Special Needs */}
        <FormField
          control={form.control}
          name="studentInfo.specialNeeds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nhu cầu đặc biệt (tùy chọn)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Mô tả các nhu cầu học tập đặc biệt, khó khăn hoặc hỗ trợ cần thiết..."
                  className="min-h-[80px]"
                  {...field}
                  data-testid="textarea-special-needs"
                />
              </FormControl>
              <FormMessage />
              <p className="text-xs text-muted-foreground">
                Giúp AI tạo nội dung phù hợp và có hỗ trợ cần thiết
              </p>
            </FormItem>
          )}
        />

        {/* Class Size and Gender Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="studentInfo.gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Thành phần giới tính</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-gender-distribution">
                      <SelectValue placeholder="Chọn thành phần" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="mixed">Hỗn hợp</SelectItem>
                    <SelectItem value="mostly-male">Chủ yếu nam</SelectItem>
                    <SelectItem value="mostly-female">Chủ yếu nữ</SelectItem>
                    <SelectItem value="all-male">Toàn nam</SelectItem>
                    <SelectItem value="all-female">Toàn nữ</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}
