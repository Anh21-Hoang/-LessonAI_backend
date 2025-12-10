import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Calendar, Info, Save } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface DurationFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

export default function DurationForm({ form }: DurationFormProps) {
  const watchedValues = form.watch(['duration']);
  const duration = watchedValues[0];
  
  // State for selected days of the week (0 = Sunday, 6 = Saturday)
  const [selectedDays, setSelectedDays] = useState<number[]>([2, 5]); // Default: Tuesday and Friday

  // Handle day selection based on sessions per week
  const handleDayToggle = (dayIndex: number) => {
    const sessionsPerWeek = duration?.sessionsPerWeek || 2;
    
    if (selectedDays.includes(dayIndex)) {
      // Remove day if already selected (but keep minimum 1 day)
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter(d => d !== dayIndex));
      }
    } else {
      // Add day if not selected (but don't exceed sessionsPerWeek)
      if (selectedDays.length < sessionsPerWeek) {
        setSelectedDays([...selectedDays, dayIndex].sort());
      } else {
        // Replace the first selected day
        const newDays = [...selectedDays.slice(1), dayIndex].sort();
        setSelectedDays(newDays);
      }
    }
  };

  const calculateTotals = () => {
    if (!duration) return { totalSessions: 0, totalHours: 0 };
    
    const totalSessions = (duration.totalWeeks || 0) * (duration.sessionsPerWeek || 0);
    const totalHours = totalSessions * (duration.hoursPerSession || 0);
    
    return { totalSessions, totalHours };
  };

  const { totalSessions, totalHours } = calculateTotals();

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Cấu hình thời gian học tập
        </CardTitle>
        <CardDescription>
          Thiết lập thời lượng cho từng buổi học và tổng thời gian chương trình STEAM
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Lesson Plan Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên giáo án *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Nhập tên giáo án STEAM..." 
                    data-testid="input-lesson-title"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Môn học chính *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-subject">
                      <SelectValue placeholder="Chọn môn học" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="science">Khoa học (Science)</SelectItem>
                    <SelectItem value="technology">Công nghệ (Technology)</SelectItem>
                    <SelectItem value="engineering">Kỹ thuật (Engineering)</SelectItem>
                    <SelectItem value="arts">Nghệ thuật (Arts)</SelectItem>
                    <SelectItem value="mathematics">Toán học (Mathematics)</SelectItem>
                    <SelectItem value="steam_integrated">STEAM tích hợp</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Basic Duration Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="duration.hoursPerSession"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Thời lượng mỗi buổi học (giờ)</FormLabel>
                <Select onValueChange={(value) => field.onChange(parseFloat(value))} value={field.value?.toString()}>
                  <FormControl>
                    <SelectTrigger data-testid="select-hours-per-session">
                      <SelectValue placeholder="Chọn thời lượng" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="0.75">45 phút (1 tiết chuẩn)</SelectItem>
                    <SelectItem value="1.5">90 phút (2 tiết liên tiếp)</SelectItem>
                    <SelectItem value="2">120 phút (buổi sáng/chiều)</SelectItem>
                    <SelectItem value="3">180 phút (nửa ngày)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
                <p className="text-xs text-muted-foreground">
                  Thời gian phù hợp cho các hoạt động STEAM tương tác
                </p>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="duration.sessionsPerWeek"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số buổi mỗi tuần</FormLabel>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((num) => (
                    <Button
                      key={num}
                      type="button"
                      variant={field.value === num ? "default" : "outline"}
                      className="px-4 py-6 text-center"
                      onClick={() => field.onChange(num)}
                      data-testid={`button-sessions-${num}`}
                    >
                      <div>
                        <div className="font-medium">{num}</div>
                        <div className="text-xs">buổi</div>
                      </div>
                    </Button>
                  ))}
                </div>
                <FormMessage />
                <p className="text-xs text-muted-foreground">
                  Tần suất học phù hợp với năng lực tiếp thu của học sinh
                </p>
              </FormItem>
            )}
          />
        </div>

        {/* Program Duration */}
        <div className="space-y-4">
          <h3 className="font-display font-medium text-lg">Tổng thời lượng chương trình</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Chương trình ngắn hạn",
                description: "4-8 tuần, phù hợp cho chủ đề cơ bản",
                weeks: 6,
                sessions: "8-16 buổi",
                hours: "12-24 giờ tổng",
                icon: Clock,
                color: "accent"
              },
              {
                title: "Chương trình trung hạn",
                description: "12-16 tuần, cân bằng lý thuyết và thực hành",
                weeks: 12,
                sessions: "24-32 buổi", 
                hours: "36-48 giờ tổng",
                icon: Calendar,
                color: "primary",
                recommended: true
              },
              {
                title: "Chương trình dài hạn",
                description: "20+ tuần, dự án lớn và chuyên sâu",
                weeks: 24,
                sessions: "40+ buổi",
                hours: "60+ giờ tổng",
                icon: Save,
                color: "secondary"
              }
            ].map((program, index) => {
              const Icon = program.icon;
              const isSelected = duration?.totalWeeks === program.weeks;
              
              return (
                <Card
                  key={index}
                  className={`cursor-pointer transition-all ${
                    isSelected 
                      ? "border-2 border-primary bg-primary/5" 
                      : "border border-input hover:border-primary"
                  } ${program.recommended ? "ring-2 ring-primary/20" : ""}`}
                  onClick={() => form.setValue('duration.totalWeeks', program.weeks)}
                  data-testid={`program-${index}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <Icon className={`text-${program.color}`} />
                      <span className="font-medium">{program.title}</span>
                      {program.recommended && (
                        <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                          Đề xuất
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{program.description}</p>
                    <div className="text-lg font-semibold text-primary">{program.sessions}</div>
                    <div className="text-sm text-muted-foreground">{program.hours}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Custom Duration */}
        <Card className="bg-muted">
          <CardContent className="p-6">
            <h4 className="font-medium mb-4 flex items-center">
              <Save className="mr-2 text-accent" />
              Tùy chỉnh thời lượng cụ thể
            </h4>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="duration.totalWeeks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Số tuần</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="52"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                        data-testid="input-total-weeks"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div>
                <label className="block text-sm font-medium mb-2">Tổng số buổi</label>
                <Input
                  type="number"
                  value={totalSessions}
                  readOnly
                  className="bg-muted border-muted text-muted-foreground"
                  data-testid="display-total-sessions"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Giờ/buổi</label>
                <Input
                  type="number"
                  value={duration?.hoursPerSession || 0}
                  readOnly
                  className="bg-muted border-muted text-muted-foreground"
                  data-testid="display-hours-per-session"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Tổng giờ học</label>
                <Input
                  type="number"
                  value={totalHours}
                  readOnly
                  className="bg-accent/10 border-accent text-accent font-semibold"
                  data-testid="display-total-hours"
                />
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mt-3 flex items-center">
              <Info className="mr-1 h-4 w-4" />
              Các giá trị được tính tự động dựa trên lựa chọn của bạn
            </p>
          </CardContent>
        </Card>

        {/* Schedule Preview */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <h4 className="font-medium mb-4 flex items-center">
              <Calendar className="mr-2 text-secondary" />
              Xem trước lịch học
            </h4>
            
            <div className="grid grid-cols-7 gap-1 text-center mb-3">
              {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map((day, index) => {
                const isSelected = selectedDays.includes(index);
                const canSelect = selectedDays.length < (duration?.sessionsPerWeek || 2) || isSelected;
                
                return (
                  <Button
                    key={day}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    className={`py-2 text-xs font-medium h-8 ${
                      canSelect ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                    }`}
                    onClick={() => handleDayToggle(index)}
                    disabled={!canSelect && !isSelected}
                    data-testid={`day-${index}`}
                  >
                    {day}
                  </Button>
                );
              })}
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                Buổi học dự kiến: {selectedDays.length} buổi/tuần, mỗi buổi {duration?.hoursPerSession || 0} giờ
              </p>
              <p className="text-xs text-muted-foreground">
                💡 Click vào các ngày để thay đổi lịch học (tối đa {duration?.sessionsPerWeek || 2} buổi/tuần)
              </p>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
