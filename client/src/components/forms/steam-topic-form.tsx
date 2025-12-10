import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Atom, Lightbulb, Beaker, Calculator, Palette, Cog } from "lucide-react";
import { LessonPlanForm } from "@shared/schema";

interface SteamTopicFormProps {
  form: UseFormReturn<LessonPlanForm>;
}

const steamFields = [
  { 
    key: "science", 
    title: "Science", 
    description: "Khoa học tự nhiên", 
    icon: Beaker, 
    color: "chart-1",
    topics: ["Vật lý", "Hóa học", "Sinh học", "Địa chất", "Thiên văn"] 
  },
  { 
    key: "technology", 
    title: "Technology", 
    description: "Công nghệ & Lập trình", 
    icon: Cog, 
    color: "chart-2",
    topics: ["Lập trình", "Robot", "AI", "IoT", "App mobile"] 
  },
  { 
    key: "engineering", 
    title: "Engineering", 
    description: "Kỹ thuật & Thiết kế", 
    icon: Cog, 
    color: "chart-3",
    topics: ["Cơ khí", "Điện tử", "Xây dựng", "Thiết kế", "3D Printing"] 
  },
  { 
    key: "arts", 
    title: "Arts", 
    description: "Nghệ thuật sáng tạo", 
    icon: Palette, 
    color: "chart-4",
    topics: ["Mỹ thuật", "Âm nhạc", "Thiết kế đồ họa", "Điện ảnh", "Múa"] 
  },
  { 
    key: "mathematics", 
    title: "Mathematics", 
    description: "Toán học ứng dụng", 
    icon: Calculator, 
    color: "chart-5",
    topics: ["Đại số", "Hình học", "Thống kê", "Logic", "Tài chính"] 
  }
];

const projectExamples = [
  {
    title: "Robot dọn rác thông minh",
    fields: ["Technology", "Engineering", "Mathematics"],
    ageGroup: "12-14",
    description: "Thiết kế và lập trình robot thu gom rác tự động"
  },
  {
    title: "Vườn thông minh IoT", 
    fields: ["Science", "Technology", "Mathematics"],
    ageGroup: "9-11",
    description: "Xây dựng hệ thống tưới cây tự động với cảm biến"
  },
  {
    title: "Ứng dụng học tập AR",
    fields: ["Technology", "Arts", "Mathematics"],
    ageGroup: "15-18", 
    description: "Phát triển ứng dụng thực tế ảo tăng cường cho giáo dục"
  }
];

export default function SteamTopicForm({ form }: SteamTopicFormProps) {
  const watchedTopic = form.watch("steamTopic");

  return (
    <Card className="bg-card rounded-lg shadow-sm border border-border p-8">
      <CardHeader>
        <CardTitle className="font-display font-semibold text-xl mb-2">
          Chọn chủ đề STEAM
        </CardTitle>
        <CardDescription>
          Xác định lĩnh vực và chủ đề cụ thể cho chương trình học
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* STEAM Fields Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {steamFields.map((field) => {
            const Icon = field.icon;
            return (
              <Card 
                key={field.key} 
                className="text-center hover:shadow-md transition-shadow cursor-pointer hover:border-primary"
                onClick={() => {
                  // Auto-fill subject if empty
                  if (!form.getValues("subject")) {
                    form.setValue("subject", field.description);
                  }
                  
                  // Add field topics to steam topic if empty or append
                  const currentTopic = form.getValues("steamTopic");
                  const topicsText = `Tích hợp ${field.title} (${field.description}) với các chủ đề: ${field.topics.join(", ")}`;
                  
                  if (!currentTopic) {
                    form.setValue("steamTopic", topicsText);
                  } else if (!currentTopic.includes(field.title)) {
                    form.setValue("steamTopic", currentTopic + "\n\n" + topicsText);
                  }
                }}
              >
                <CardContent className="p-4">
                  <div className={
                    field.color === 'chart-1'
                      ? "w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mx-auto mb-3"
                      : field.color === 'chart-2'
                      ? "w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mx-auto mb-3"
                      : field.color === 'chart-3'
                      ? "w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mx-auto mb-3"
                      : field.color === 'chart-4'
                      ? "w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mx-auto mb-3"
                      : "w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mx-auto mb-3"
                  }>
                    <Icon className={
                      field.color === 'chart-1'
                        ? "h-6 w-6 text-blue-500"
                        : field.color === 'chart-2'
                        ? "h-6 w-6 text-green-500"
                        : field.color === 'chart-3'
                        ? "h-6 w-6 text-orange-500"
                        : field.color === 'chart-4'
                        ? "h-6 w-6 text-purple-500"
                        : "h-6 w-6 text-red-500"
                    } />
                  </div>
                  <h3 className="font-semibold text-lg">{field.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{field.description}</p>
                  <div className="flex flex-wrap gap-1 justify-center">
                    {field.topics.slice(0, 3).map((topic) => (
                      <Badge key={topic} variant="outline" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Topic Input */}
        <div className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Lightbulb className="h-4 w-4" />
                  <span>Tiêu đề chương trình</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ví dụ: Robot dọn rác thông minh cho học sinh THCS"
                    {...field}
                    data-testid="input-lesson-title"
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
                <FormLabel>Môn học chính</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ví dụ: Khoa học tự nhiên, Công nghệ, Toán học..."
                    {...field}
                    data-testid="input-subject"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="steamTopic"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Atom className="h-4 w-4" />
                  <span>Chủ đề STEAM cụ thể</span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Mô tả chi tiết chủ đề, mục tiêu và kết quả mong muốn của dự án STEAM..."
                    className="min-h-[120px]"
                    {...field}
                    data-testid="textarea-steam-topic"
                  />
                </FormControl>
                <FormMessage />
                <p className="text-xs text-muted-foreground">
                  Mô tả càng chi tiết, AI sẽ tạo nội dung càng phù hợp và chính xác
                </p>
              </FormItem>
            )}
          />
        </div>

        {/* Project Examples */}
        <div className="space-y-4">
          <h3 className="font-display font-medium text-lg flex items-center">
            <Lightbulb className="mr-2 h-5 w-5 text-accent" />
            Ví dụ dự án STEAM phổ biến
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projectExamples.map((project, index) => (
              <Card 
                key={index} 
                className="cursor-pointer hover:border-primary transition-colors"
                onClick={() => {
                  form.setValue("title", project.title);
                  form.setValue("steamTopic", project.description);
                }}
                data-testid={`project-example-${index}`}
              >
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-2">{project.title}</h4>
                  <p className="text-sm text-muted-foreground mb-3">{project.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-1">
                      <span className="text-xs font-medium">Lĩnh vực:</span>
                      <div className="flex flex-wrap gap-1">
                        {project.fields.map((field) => (
                          <Badge key={field} variant="secondary" className="text-xs">
                            {field}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <span className="text-xs font-medium">Độ tuổi:</span>
                      <Badge variant="outline" className="text-xs">{project.ageGroup}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Integration Suggestions */}
        <Card className="bg-muted">
          <CardContent className="p-6">
            <h4 className="font-medium mb-3 flex items-center">
              <Atom className="mr-2 h-5 w-5 text-primary" />
              Gợi ý tích hợp liên môn
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h5 className="font-medium mb-2">Kết nối tự nhiên:</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Science + Technology: Thí nghiệm với cảm biến</li>
                  <li>• Math + Engineering: Thiết kế và tính toán</li>
                  <li>• Arts + Technology: Thiết kế giao diện</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-2">Dự án tích hợp:</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Thiết kế + Xây dựng + Đo đạc</li>
                  <li>• Nghiên cứu + Thí nghiệm + Trình bày</li>
                  <li>• Lập trình + Toán + Nghệ thuật</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
