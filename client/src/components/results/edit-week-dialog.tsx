import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2 } from "lucide-react";

const weekEditSchema = z.object({
  topic: z.string().min(1, "Chủ đề không được để trống"),
  objectives: z.string(),
  preparationTools: z.string(),
  preparationTeachers: z.number().min(0),
  preparationAssistants: z.number().min(0),
  preparationNotes: z.string().optional(),
  expectedOutcomes: z.string(),
});

interface WeekData {
  week?: number;
  topic: string;
  objectives?: string[];
  preparation?: {
    tools?: string[];
    personnel?: {
      teachers?: number;
      assistants?: number;
      notes?: string;
    };
  };
  lessonSteps?: Array<{
    phase: string;
    title: string;
    duration: number;
    teacherActivities?: string[];
    studentActivities?: string[];
    expectedProducts?: string[];
    materials?: string[];
  }>;
  expectedOutcomes?: string[];
  activities?: any[];
}

interface EditWeekDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  weekData: WeekData;
  weekIndex: number;
  lessonPlanId: string;
}

export default function EditWeekDialog({
  open,
  onOpenChange,
  weekData,
  weekIndex,
  lessonPlanId,
}: EditWeekDialogProps) {
  const { toast } = useToast();
  const [lessonSteps, setLessonSteps] = useState(weekData.lessonSteps || []);

  const form = useForm<z.infer<typeof weekEditSchema>>({
    resolver: zodResolver(weekEditSchema),
    defaultValues: {
      topic: weekData.topic || "",
      objectives: weekData.objectives?.join("\n") || "",
      preparationTools: weekData.preparation?.tools?.join("\n") || "",
      preparationTeachers: weekData.preparation?.personnel?.teachers || 1,
      preparationAssistants: weekData.preparation?.personnel?.assistants || 0,
      preparationNotes: weekData.preparation?.personnel?.notes || "",
      expectedOutcomes: weekData.expectedOutcomes?.join("\n") || "",
    },
  });

  const updateWeekMutation = useMutation({
    mutationFn: async (data: WeekData) => {
      return await apiRequest(`/api/lesson-plans/${lessonPlanId}/weeks/${weekIndex}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lesson-plans", lessonPlanId] });
      toast({
        title: "Cập nhật thành công",
        description: "Thông tin tuần học đã được cập nhật",
      });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể cập nhật tuần học",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof weekEditSchema>) => {
    const updatedWeekData: WeekData = {
      week: weekData.week,
      topic: data.topic,
      objectives: data.objectives.split("\n").filter(Boolean),
      preparation: {
        tools: data.preparationTools.split("\n").filter(Boolean),
        personnel: {
          teachers: data.preparationTeachers,
          assistants: data.preparationAssistants,
          notes: data.preparationNotes || undefined,
        },
      },
      lessonSteps,
      expectedOutcomes: data.expectedOutcomes.split("\n").filter(Boolean),
      activities: weekData.activities,
    };

    updateWeekMutation.mutate(updatedWeekData);
  };

  const addLessonStep = () => {
    setLessonSteps([
      ...lessonSteps,
      {
        phase: "engage",
        title: "Hoạt động mới",
        duration: 10,
        teacherActivities: [],
        studentActivities: [],
        expectedProducts: [],
        materials: [],
      },
    ]);
  };

  const updateLessonStep = (index: number, field: string, value: any) => {
    const updated = [...lessonSteps];
    updated[index] = { ...updated[index], [field]: value };
    setLessonSteps(updated);
  };

  const removeLessonStep = (index: number) => {
    setLessonSteps(lessonSteps.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-edit-week">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa Tuần {weekData.week}</DialogTitle>
          <DialogDescription>
            Cập nhật thông tin chi tiết cho tuần học này
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic" data-testid="tab-basic">Thông tin cơ bản</TabsTrigger>
                <TabsTrigger value="preparation" data-testid="tab-preparation">Chuẩn bị</TabsTrigger>
                <TabsTrigger value="steps" data-testid="tab-steps">Các bước học ({lessonSteps.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chủ đề tuần</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Nhập chủ đề..." data-testid="input-topic" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="objectives"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mục tiêu tuần (mỗi dòng 1 mục tiêu)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Nhập mục tiêu..."
                          rows={4}
                          data-testid="input-objectives"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expectedOutcomes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kết quả kỳ vọng (mỗi dòng 1 kết quả)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Nhập kết quả kỳ vọng..."
                          rows={4}
                          data-testid="input-outcomes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="preparation" className="space-y-4">
                <FormField
                  control={form.control}
                  name="preparationTools"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dụng cụ / Công cụ (mỗi dòng 1 dụng cụ)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Nhập danh sách dụng cụ..."
                          rows={5}
                          data-testid="input-tools"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="preparationTeachers"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số giáo viên</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-teachers"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="preparationAssistants"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số trợ giảng</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-assistants"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="preparationNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ghi chú nhân sự</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Ghi chú về nhân sự..."
                          rows={2}
                          data-testid="input-personnel-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="steps" className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Quản lý các bước học theo phương pháp 5E
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addLessonStep}
                    data-testid="button-add-step"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Thêm bước
                  </Button>
                </div>

                {lessonSteps.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Chưa có bước học nào. Click "Thêm bước" để tạo mới.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {lessonSteps.map((step, index) => (
                      <Card key={index} data-testid={`lesson-step-${index}`}>
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-center">
                            <CardTitle className="text-sm">Bước {index + 1}</CardTitle>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeLessonStep(index)}
                              data-testid={`button-remove-step-${index}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-medium">Phase (5E)</label>
                              <select
                                className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={step.phase}
                                onChange={(e) => updateLessonStep(index, "phase", e.target.value)}
                                data-testid={`select-phase-${index}`}
                              >
                                <option value="warmup">Warm-up</option>
                                <option value="engage">Engage</option>
                                <option value="explore">Explore</option>
                                <option value="explain">Explain</option>
                                <option value="elaborate">Elaborate</option>
                                <option value="evaluate">Evaluate</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-xs font-medium">Thời gian (phút)</label>
                              <Input
                                type="number"
                                className="mt-1"
                                value={step.duration}
                                onChange={(e) =>
                                  updateLessonStep(index, "duration", parseInt(e.target.value) || 0)
                                }
                                data-testid={`input-duration-${index}`}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-xs font-medium">Tiêu đề bước</label>
                            <Input
                              className="mt-1"
                              value={step.title}
                              onChange={(e) => updateLessonStep(index, "title", e.target.value)}
                              data-testid={`input-title-${index}`}
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Hoạt động GV (mỗi dòng 1 hoạt động)</label>
                            <Textarea
                              className="mt-1"
                              rows={3}
                              value={step.teacherActivities?.join("\n") || ""}
                              onChange={(e) =>
                                updateLessonStep(
                                  index,
                                  "teacherActivities",
                                  e.target.value.split("\n").filter(Boolean)
                                )
                              }
                              data-testid={`input-teacher-activities-${index}`}
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Hoạt động HS (mỗi dòng 1 hoạt động)</label>
                            <Textarea
                              className="mt-1"
                              rows={3}
                              value={step.studentActivities?.join("\n") || ""}
                              onChange={(e) =>
                                updateLessonStep(
                                  index,
                                  "studentActivities",
                                  e.target.value.split("\n").filter(Boolean)
                                )
                              }
                              data-testid={`input-student-activities-${index}`}
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Sản phẩm mong đợi (mỗi dòng 1 sản phẩm)</label>
                            <Textarea
                              className="mt-1"
                              rows={2}
                              value={step.expectedProducts?.join("\n") || ""}
                              onChange={(e) =>
                                updateLessonStep(
                                  index,
                                  "expectedProducts",
                                  e.target.value.split("\n").filter(Boolean)
                                )
                              }
                              data-testid={`input-products-${index}`}
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium">Vật liệu (mỗi dòng 1 vật liệu)</label>
                            <Textarea
                              className="mt-1"
                              rows={2}
                              value={step.materials?.join("\n") || ""}
                              onChange={(e) =>
                                updateLessonStep(
                                  index,
                                  "materials",
                                  e.target.value.split("\n").filter(Boolean)
                                )
                              }
                              data-testid={`input-materials-${index}`}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={updateWeekMutation.isPending}
                data-testid="button-save"
              >
                {updateWeekMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Lưu thay đổi
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
