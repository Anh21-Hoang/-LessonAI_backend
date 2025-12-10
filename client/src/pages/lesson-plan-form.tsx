import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import AIAssistant from "@/components/layout/ai-assistant";
import StepProgress from "@/components/forms/step-progress";
import DurationForm from "@/components/forms/duration-form";
import StudentInfoForm from "@/components/forms/student-info-form";
import TeacherExperienceForm from "@/components/forms/teacher-experience-form";
import SteamTopicForm from "@/components/forms/steam-topic-form";
import LearningSpaceForm from "@/components/forms/learning-space-form";
import TeachingMethodForm from "@/components/forms/teaching-method-form";
import LearningActivitiesForm from "@/components/forms/learning-activities-form";
import AssessmentForm from "@/components/forms/assessment-form";
import DataSourceForm from "@/components/forms/data-source-form";
import { lessonPlanFormSchema, type LessonPlanForm } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Save, ArrowLeft, ArrowRight } from "lucide-react";

const TOTAL_STEPS = 9;

const stepTitles = [
  "Thiết lập thời lượng học tập",
  "Thông tin học sinh",
  "Năng lực giáo viên",
  "Chủ đề STEAM",
  "Không gian học tập",
  "Phương pháp dạy học",
  "Hoạt động học tập",
  "Hoạt động đánh giá",
  "Nguồn dữ liệu AI"
];

export default function LessonPlanForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<LessonPlanForm>({
    resolver: zodResolver(lessonPlanFormSchema),
    defaultValues: {
      title: "",
      subject: "",
      duration: {
        hoursPerSession: 1.5,
        sessionsPerWeek: 2,
        totalWeeks: 12
      },
      studentInfo: {
        ageGroup: "",
        interests: [],
        priorKnowledge: "",
        learningStyle: []
      },
      teacherExperience: "minimal",
      steamTopic: "",
      learningSpace: {
        facilityLevel: "intermediate",
        equipment: [],
        hasMultipleSpaces: false
      },
      teachingMethod: "project_based",
      learningActivities: {
        groupWork: true,
        individualWork: true,
        interactiveTools: [],
        handsOnActivities: true,
        digitalTools: []
      },
      assessmentActivities: {
        formativeAssessment: [],
        summativeAssessment: [],
        portfolioAssessment: false,
        peerAssessment: false,
        selfAssessment: false
      },
      dataSourceConfig: {
        useExpertData: false,
        useAIKnowledge: false,
        useInternetSearch: false,
        selectedMaterialIds: []
      }
    }
  });

  const createLessonPlanMutation = useMutation({
    mutationFn: async (data: LessonPlanForm) => {
      const response = await apiRequest("POST", "/api/lesson-plans", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Bắt đầu tạo giáo án",
        description: "AI đang xử lý yêu cầu của bạn. Vui lòng chờ trong giây lát...",
      });
      setLocation(`/lesson-plan/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Lỗi",
        description: "Không thể tạo giáo án. Vui lòng thử lại.",
        variant: "destructive",
      });
    }
  });

  const handleNext = async () => {
    // Only validate fields for the current step
    let fieldsToValidate: string[] = [];
    
    switch (currentStep) {
      case 1:
        fieldsToValidate = ["title", "subject", "duration"];
        break;
      case 2:
        fieldsToValidate = ["studentInfo"];
        break;
      case 3:
        fieldsToValidate = ["teacherExperience"];
        break;
      case 4:
        fieldsToValidate = ["steamTopic"];
        break;
      case 5:
        fieldsToValidate = ["learningSpace"];
        break;
      case 6:
        fieldsToValidate = ["teachingMethod"];
        break;
      case 7:
        fieldsToValidate = ["learningActivities"];
        break;
      case 8:
        fieldsToValidate = ["assessmentActivities"];
        break;
      case 9:
        fieldsToValidate = ["dataSourceConfig"];
        break;
    }
    
    const isValid = await form.trigger(fieldsToValidate as any);
    console.log("Step", currentStep, "validation result:", isValid);
    console.log("Form errors:", form.formState.errors);
    
    if (isValid && currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (data: LessonPlanForm) => {
    console.log("Form submitted with data:", data);
    console.log("Data source config:", data.dataSourceConfig);
    console.log("Form errors:", form.formState.errors);
    
    // Validate data source config manually
    const hasDataSource = data.dataSourceConfig?.useExpertData || 
                          data.dataSourceConfig?.useAIKnowledge || 
                          data.dataSourceConfig?.useInternetSearch;
    
    if (!hasDataSource) {
      console.error("No data source selected!");
      
      // Set form error to display in UI
      form.setError("dataSourceConfig" as any, {
        type: "manual",
        message: "Vui lòng chọn ít nhất một nguồn dữ liệu cho AI"
      });
      
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn ít nhất một nguồn dữ liệu cho AI",
        variant: "destructive",
      });
      return;
    }
    
    createLessonPlanMutation.mutate(data);
  };

  const saveDraft = () => {
    // TODO: Implement save draft functionality
    toast({
      title: "Lưu nháp",
      description: "Tiến độ của bạn đã được lưu.",
    });
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <DurationForm form={form} />;
      case 2:
        return <StudentInfoForm form={form} />;
      case 3:
        return <TeacherExperienceForm form={form} />;
      case 4:
        return <SteamTopicForm form={form} />;
      case 5:
        return <LearningSpaceForm form={form} />;
      case 6:
        return <TeachingMethodForm form={form} />;
      case 7:
        return <LearningActivitiesForm form={form} />;
      case 8:
        return <AssessmentForm form={form} />;
      case 9:
        return <DataSourceForm form={form} />;
      default:
        return <DurationForm form={form} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar currentStep={currentStep} />
        
        <main className="flex-1 bg-muted/30">
          {/* Progress Bar */}
          <div className="bg-card border-b border-border p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <h1 className="font-display font-bold text-2xl">{stepTitles[currentStep - 1]}</h1>
                <span className="text-sm text-muted-foreground">Bước {currentStep}/{TOTAL_STEPS}</span>
              </div>
              
              <StepProgress currentStep={currentStep} totalSteps={TOTAL_STEPS} />
            </div>
          </div>

          {/* Form Content */}
          <div className="max-w-4xl mx-auto p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
                {renderCurrentStep()}
                
                {/* Action Buttons */}
                <div className="flex justify-between items-center mt-8">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={saveDraft}
                    data-testid="button-save-draft"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Lưu nháp
                  </Button>

                  <div className="flex space-x-4">
                    {currentStep > 1 && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handlePrevious}
                        data-testid="button-previous"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Quay lại
                      </Button>
                    )}
                    
                    {currentStep < TOTAL_STEPS ? (
                      <Button 
                        type="button" 
                        onClick={handleNext}
                        data-testid="button-next"
                      >
                        Tiếp theo: {stepTitles[currentStep]}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button 
                        type="submit" 
                        disabled={createLessonPlanMutation.isPending}
                        data-testid="button-create"
                      >
                        {createLessonPlanMutation.isPending ? "Đang tạo..." : "Tạo giáo án"}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </Form>
          </div>
        </main>
        
        <AIAssistant currentStep={currentStep} formData={form.getValues()} />
      </div>
    </div>
  );
}
