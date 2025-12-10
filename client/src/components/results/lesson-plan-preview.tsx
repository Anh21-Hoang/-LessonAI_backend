import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Clock, Target, Users, BookOpen, CheckCircle, AlertCircle, Lightbulb, FlaskConical, Presentation, Rocket, ClipboardCheck, Wrench, UserCheck, Edit } from "lucide-react";
import { LessonPlan } from "@shared/schema";
import EditWeekDialog from "./edit-week-dialog";

interface LessonPlanPreviewProps {
  lessonPlan: LessonPlan;
}

// Helper function to get phase icon and color
const getPhaseInfo = (phase: string) => {
  const phaseMap: Record<string, { icon: any; color: string; label: string }> = {
    warmup: { icon: Lightbulb, color: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400", label: "Warm-up" },
    engage: { icon: Rocket, color: "bg-blue-500/10 text-blue-700 dark:text-blue-400", label: "Engage" },
    explore: { icon: FlaskConical, color: "bg-purple-500/10 text-purple-700 dark:text-purple-400", label: "Explore" },
    explain: { icon: Presentation, color: "bg-green-500/10 text-green-700 dark:text-green-400", label: "Explain" },
    elaborate: { icon: Rocket, color: "bg-orange-500/10 text-orange-700 dark:text-orange-400", label: "Elaborate" },
    evaluate: { icon: ClipboardCheck, color: "bg-red-500/10 text-red-700 dark:text-red-400", label: "Evaluate" }
  };
  return phaseMap[phase] || { icon: BookOpen, color: "bg-gray-500/10 text-gray-700", label: phase };
};

export default function LessonPlanPreview({ lessonPlan }: LessonPlanPreviewProps) {
  const generatedContent = lessonPlan.generatedContent as any;
  const [editingWeek, setEditingWeek] = useState<{ data: any; index: number } | null>(null);
  
  if (!generatedContent) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có nội dung</h3>
            <p className="text-muted-foreground">Nội dung giáo án chưa được tạo hoặc đang trong quá trình xử lý.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const weeklyProgress = generatedContent.weeklyBreakdown?.map((week: any, index: number) => ({
    week: week.week || index + 1,
    topic: week.topic || `Chủ đề tuần ${index + 1}`,
    completed: false
  })) || [];

  return (
    <div className="space-y-6">
      {/* Overview Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BookOpen className="mr-2 h-5 w-5" />
            Tổng quan chương trình
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4" data-testid="lesson-overview">
            {generatedContent.overview || "Đang tải nội dung tổng quan..."}
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{(lessonPlan.duration as any)?.totalWeeks || 0}</div>
              <div className="text-sm text-muted-foreground">Tuần học</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary">
                {((lessonPlan.duration as any)?.totalWeeks || 0) * ((lessonPlan.duration as any)?.sessionsPerWeek || 0)}
              </div>
              <div className="text-sm text-muted-foreground">Buổi học</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">
                {generatedContent.objectives?.length || 0}
              </div>
              <div className="text-sm text-muted-foreground">Mục tiêu</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-chart-3">
                {generatedContent.materials?.length || 0}
              </div>
              <div className="text-sm text-muted-foreground">Vật liệu</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Learning Objectives */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5" />
            Mục tiêu học tập
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {generatedContent.objectives?.map((objective: string, index: number) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                <span className="text-sm" data-testid={`objective-${index}`}>{objective}</span>
              </div>
            )) || (
              <p className="text-muted-foreground col-span-2">Đang tải mục tiêu học tập...</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="mr-2 h-5 w-5" />
            Kế hoạch từng tuần
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {generatedContent.weeklyBreakdown?.map((week: any, index: number) => (
              <Card key={index} className="border-l-4 border-l-primary">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-lg" data-testid={`week-title-${index}`}>
                      Tuần {week.week}: {week.topic}
                    </h4>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {week.lessonSteps && week.lessonSteps.length > 0 
                          ? `${week.lessonSteps.length} bước` 
                          : `${week.activities?.length || 0} hoạt động`}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingWeek({ data: week, index })}
                        data-testid={`button-edit-week-${index}`}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Chỉnh sửa
                      </Button>
                    </div>
                  </div>
                  
                  {week.objectives && (
                    <div className="mb-4">
                      <h5 className="font-medium text-sm mb-2">Mục tiêu tuần:</h5>
                      <ul className="space-y-1">
                        {week.objectives.map((obj: string, objIndex: number) => (
                          <li key={objIndex} className="text-sm text-muted-foreground flex items-start space-x-2">
                            <div className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {/* Render detailed 5E lesson steps if available */}
                  {week.lessonSteps && week.lessonSteps.length > 0 ? (
                    <div className="space-y-4">
                      {/* Preparation Section */}
                      {week.preparation && (
                        <Card className="bg-muted/50">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center">
                              <Wrench className="h-4 w-4 mr-2 text-blue-600" />
                              Chuẩn bị
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div>
                              <p className="text-xs font-medium mb-2">Dụng cụ / Công cụ:</p>
                              <ul className="space-y-1">
                                {week.preparation.tools?.map((tool: string, toolIdx: number) => (
                                  <li key={toolIdx} className="text-xs text-muted-foreground flex items-start space-x-2">
                                    <div className="w-1 h-1 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>{tool}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            {week.preparation.personnel && (
                              <div>
                                <p className="text-xs font-medium mb-1">Nhân sự:</p>
                                <p className="text-xs text-muted-foreground flex items-center">
                                  <UserCheck className="h-3 w-3 mr-1" />
                                  {week.preparation.personnel.teachers || 0} GV, {week.preparation.personnel.assistants || 0} trợ giảng
                                  {week.preparation.personnel.notes && ` - ${week.preparation.personnel.notes}`}
                                </p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Lesson Steps - 5E Methodology */}
                      <div>
                        <h5 className="font-medium text-sm mb-3">Tiến trình dạy - học (5E):</h5>
                        <div className="space-y-3">
                          {week.lessonSteps.map((step: any, stepIdx: number) => {
                            const phaseInfo = getPhaseInfo(step.phase);
                            const PhaseIcon = phaseInfo.icon;
                            
                            return (
                              <Card key={stepIdx} className="border-l-4 border-l-primary/50" data-testid={`lesson-step-${index}-${stepIdx}`}>
                                <CardContent className="p-4">
                                  <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center space-x-2">
                                      <div className={`p-2 rounded-lg ${phaseInfo.color}`}>
                                        <PhaseIcon className="h-4 w-4" />
                                      </div>
                                      <div>
                                        <h6 className="font-semibold text-sm">{step.title}</h6>
                                        <p className="text-xs text-muted-foreground">{phaseInfo.label}</p>
                                      </div>
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                      {step.duration} phút
                                    </Badge>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                                    {step.teacherActivities && step.teacherActivities.length > 0 && (
                                      <div>
                                        <p className="text-xs font-medium mb-1.5 text-blue-700 dark:text-blue-400">Hoạt động GV:</p>
                                        <ul className="space-y-1">
                                          {step.teacherActivities.map((activity: string, actIdx: number) => (
                                            <li key={actIdx} className="text-xs text-muted-foreground flex items-start space-x-2">
                                              <div className="w-1 h-1 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                              <span>{activity}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                    
                                    {step.studentActivities && step.studentActivities.length > 0 && (
                                      <div>
                                        <p className="text-xs font-medium mb-1.5 text-green-700 dark:text-green-400">Hoạt động HS:</p>
                                        <ul className="space-y-1">
                                          {step.studentActivities.map((activity: string, actIdx: number) => (
                                            <li key={actIdx} className="text-xs text-muted-foreground flex items-start space-x-2">
                                              <div className="w-1 h-1 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                              <span>{activity}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>

                                  {step.expectedProducts && step.expectedProducts.length > 0 && (
                                    <div className="mb-3">
                                      <p className="text-xs font-medium mb-1.5 text-purple-700 dark:text-purple-400">Sản phẩm mong đợi:</p>
                                      <ul className="space-y-1">
                                        {step.expectedProducts.map((product: string, prodIdx: number) => (
                                          <li key={prodIdx} className="text-xs text-muted-foreground flex items-start space-x-2">
                                            <CheckCircle className="h-3 w-3 text-purple-500 mt-0.5 flex-shrink-0" />
                                            <span>{product}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  {step.materials && step.materials.length > 0 && (
                                    <div className="bg-muted/50 rounded p-2">
                                      <p className="text-xs font-medium mb-1">Vật liệu:</p>
                                      <div className="flex flex-wrap gap-1">
                                        {step.materials.map((material: string, matIdx: number) => (
                                          <Badge key={matIdx} variant="secondary" className="text-xs">
                                            {material}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      </div>

                      {/* Expected Outcomes */}
                      {week.expectedOutcomes && week.expectedOutcomes.length > 0 && (
                        <Card className="bg-green-500/5 border-green-500/20">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center text-green-700 dark:text-green-400">
                              <Target className="h-4 w-4 mr-2" />
                              Kết quả kỳ vọng
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ul className="space-y-2">
                              {week.expectedOutcomes.map((outcome: string, outIdx: number) => (
                                <li key={outIdx} className="text-xs text-muted-foreground flex items-start space-x-2">
                                  <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                                  <span>{outcome}</span>
                                </li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  ) : (
                    /* Fallback: Show simple activities if lessonSteps not available */
                    week.activities && (
                      <div className="space-y-3">
                        <h5 className="font-medium text-sm">Hoạt động:</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {week.activities.map((activity: any, actIndex: number) => (
                            <div key={actIndex} className="bg-muted rounded p-3" data-testid={`activity-${index}-${actIndex}`}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-sm">{activity.name}</span>
                                <Badge variant="secondary" className="text-xs">
                                  {activity.duration}p
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">{activity.description}</p>
                              {activity.type && (
                                <Badge variant="outline" className="text-xs mt-2">
                                  {activity.type}
                                </Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </CardContent>
              </Card>
            )) || (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Đang tải kế hoạch học tập...</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Materials and Preparation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Vật liệu cần thiết</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {generatedContent.materials?.map((material: string, index: number) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-accent rounded-full"></div>
                  <span className="text-sm" data-testid={`material-${index}`}>{material}</span>
                </div>
              )) || (
                <p className="text-muted-foreground">Đang tải danh sách vật liệu...</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Bước chuẩn bị</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {generatedContent.preparationSteps?.map((step: string, index: number) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                    <span className="text-xs font-medium text-primary">{index + 1}</span>
                  </div>
                  <span className="text-sm" data-testid={`prep-step-${index}`}>{step}</span>
                </div>
              )) || (
                <p className="text-muted-foreground">Đang tải các bước chuẩn bị...</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assessment Rubric */}
      {generatedContent.assessmentRubric && (
        <Card>
          <CardHeader>
            <CardTitle>Rubric đánh giá</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 text-sm font-medium">Tiêu chí</th>
                    <th className="text-center p-2 text-sm font-medium">Xuất sắc (4)</th>
                    <th className="text-center p-2 text-sm font-medium">Tốt (3)</th>
                    <th className="text-center p-2 text-sm font-medium">Đạt (2)</th>
                    <th className="text-center p-2 text-sm font-medium">Cần cải thiện (1)</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(generatedContent.assessmentRubric).map(([criteria, levels]: [string, any], index) => (
                    <tr key={index} className="border-b">
                      <td className="p-2 text-sm font-medium">{criteria}</td>
                      <td className="p-2 text-xs text-center bg-secondary/10">{levels[4] || "-"}</td>
                      <td className="p-2 text-xs text-center bg-primary/10">{levels[3] || "-"}</td>
                      <td className="p-2 text-xs text-center bg-accent/10">{levels[2] || "-"}</td>
                      <td className="p-2 text-xs text-center bg-muted">{levels[1] || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Week Dialog */}
      {editingWeek && (
        <EditWeekDialog
          open={!!editingWeek}
          onOpenChange={(open) => !open && setEditingWeek(null)}
          weekData={editingWeek.data}
          weekIndex={editingWeek.index}
          lessonPlanId={lessonPlan.id}
        />
      )}
    </div>
  );
}
