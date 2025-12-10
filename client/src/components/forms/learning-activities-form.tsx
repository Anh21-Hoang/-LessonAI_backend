import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, User, Smartphone, Wrench, Monitor, Gamepad2 } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface LearningActivitiesFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

const interactiveTools = [
  "Kahoot", "Quizizz", "Mentimeter", "Padlet", "Jamboard",
  "Flipgrid", "Nearpod", "Pear Deck", "Socrative", "Poll Everywhere"
];

const digitalTools = [
  "Scratch", "Tinkercad", "Canva", "Google Sites", "MIT App Inventor",
  "Minecraft Education", "Code.org", "Flipbook", "ThingLink", "Prezi"
];

const activityTypes = [
  {
    title: "Hoạt động nhóm",
    description: "Học sinh làm việc theo nhóm 3-5 người",
    icon: Users,
    benefits: ["Kỹ năng hợp tác", "Chia sẻ ý tưởng", "Học từ bạn bè", "Phát triển giao tiếp"],
    examples: ["Brainstorming", "Thảo luận nhóm", "Dự án chung", "Thuyết trình nhóm"]
  },
  {
    title: "Hoạt động cá nhân", 
    description: "Mỗi học sinh tự nghiên cứu và thực hiện",
    icon: User,
    benefits: ["Tư duy độc lập", "Trách nhiệm cá nhân", "Tốc độ phù hợp", "Sáng tạo cá nhân"],
    examples: ["Portfolio cá nhân", "Nghiên cứu độc lập", "Reflection journal", "Tự đánh giá"]
  }
];

export default function LearningActivitiesForm({ form }: LearningActivitiesFormProps) {
  const watchedInteractiveTools = form.watch("learningActivities.interactiveTools") || [];
  const watchedDigitalTools = form.watch("learningActivities.digitalTools") || [];

  const toggleInteractiveTool = (tool: string) => {
    const currentTools = watchedInteractiveTools;
    const newTools = currentTools.includes(tool)
      ? currentTools.filter(t => t !== tool)
      : [...currentTools, tool];
    
    form.setValue("learningActivities.interactiveTools", newTools);
  };

  const toggleDigitalTool = (tool: string) => {
    const currentTools = watchedDigitalTools;
    const newTools = currentTools.includes(tool)
      ? currentTools.filter(t => t !== tool)
      : [...currentTools, tool];
    
    form.setValue("learningActivities.digitalTools", newTools);
  };

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Hoạt động học tập
        </CardTitle>
        <CardDescription>
          Thiết kế các hoạt động học tập phù hợp với phương pháp và điều kiện
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Work Organization */}
        <div className="space-y-6">
          <h3 className="font-display font-medium text-lg">Tổ chức hoạt động học tập</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activityTypes.map((activity, index) => {
              const Icon = activity.icon;
              const fieldName = index === 0 ? "learningActivities.groupWork" : "learningActivities.individualWork";
              
              return (
                <FormField
                  key={fieldName}
                  control={form.control}
                  name={fieldName as any}
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid={`checkbox-${fieldName.split('.')[1]}`}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none flex-1">
                        <FormLabel className="flex items-center space-x-2">
                          <Icon className="h-4 w-4" />
                          <span>{activity.title}</span>
                        </FormLabel>
                        <p className="text-sm text-muted-foreground mb-3">{activity.description}</p>
                        
                        <div className="space-y-3 mt-3">
                          <div>
                            <h5 className="font-medium text-sm mb-1">Lợi ích:</h5>
                            <div className="flex flex-wrap gap-1">
                              {activity.benefits.map((benefit) => (
                                <Badge key={benefit} variant="secondary" className="text-xs">
                                  {benefit}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-sm mb-1">Ví dụ hoạt động:</h5>
                            <div className="text-xs text-muted-foreground">
                              {activity.examples.join(" • ")}
                            </div>
                          </div>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
              );
            })}
          </div>
        </div>

        {/* Hands-on Activities */}
        <FormField
          control={form.control}
          name="learningActivities.handsOnActivities"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="checkbox-hands-on"
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel className="flex items-center space-x-2">
                  <Wrench className="h-4 w-4" />
                  <span>Bao gồm hoạt động thực hành (hands-on)</span>
                </FormLabel>
                <p className="text-xs text-muted-foreground">
                  Hoạt động làm việc trực tiếp với vật liệu, công cụ và thiết bị
                </p>
              </div>
            </FormItem>
          )}
        />

        {/* Interactive Tools */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Smartphone className="h-4 w-4" />
            <label className="text-sm font-medium">Công cụ tương tác trực tuyến</label>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {interactiveTools.map((tool) => (
              <Badge
                key={tool}
                variant={watchedInteractiveTools.includes(tool) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => toggleInteractiveTool(tool)}
                data-testid={`tool-interactive-${tool.toLowerCase()}`}
              >
                {tool}
              </Badge>
            ))}
          </div>
          
          <p className="text-xs text-muted-foreground">
            Chọn các công cụ để tăng tính tương tác và hứng thú học tập
          </p>
        </div>

        {/* Digital Tools */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Monitor className="h-4 w-4" />
            <label className="text-sm font-medium">Công cụ số hóa và sáng tạo</label>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {digitalTools.map((tool) => (
              <Badge
                key={tool}
                variant={watchedDigitalTools.includes(tool) ? "default" : "outline"}
                className="cursor-pointer hover:bg-secondary hover:text-secondary-foreground transition-colors"
                onClick={() => toggleDigitalTool(tool)}
                data-testid={`tool-digital-${tool.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {tool}
              </Badge>
            ))}
          </div>
          
          <p className="text-xs text-muted-foreground">
            Công cụ giúp học sinh sáng tạo và thể hiện ý tưởng
          </p>
        </div>

        {/* Activity Balance */}
        <Card className="bg-accent/10">
          <CardContent className="p-6">
            <h4 className="font-medium mb-3 flex items-center">
              <Gamepad2 className="mr-2 h-5 w-5 text-accent" />
              Cân bằng hoạt động học tập
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <h5 className="font-medium mb-2">Lý thuyết vs Thực hành:</h5>
                <div className="space-y-1 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Lý thuyết</span>
                    <span>30%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-accent h-2 rounded-full" style={{width: '30%'}}></div>
                  </div>
                  <div className="flex justify-between">
                    <span>Thực hành</span>
                    <span>70%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{width: '70%'}}></div>
                  </div>
                </div>
              </div>
              
              <div>
                <h5 className="font-medium mb-2">Cá nhân vs Nhóm:</h5>
                <div className="space-y-1 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Cá nhân</span>
                    <span>40%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-secondary h-2 rounded-full" style={{width: '40%'}}></div>
                  </div>
                  <div className="flex justify-between">
                    <span>Nhóm</span>
                    <span>60%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-chart-3 h-2 rounded-full" style={{width: '60%'}}></div>
                  </div>
                </div>
              </div>
              
              <div>
                <h5 className="font-medium mb-2">Digital vs Analog:</h5>
                <div className="space-y-1 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Công cụ số</span>
                    <span>50%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-chart-4 h-2 rounded-full" style={{width: '50%'}}></div>
                  </div>
                  <div className="flex justify-between">
                    <span>Thủ công</span>
                    <span>50%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-chart-5 h-2 rounded-full" style={{width: '50%'}}></div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
