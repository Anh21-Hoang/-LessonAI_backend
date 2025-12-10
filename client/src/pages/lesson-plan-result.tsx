import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Header from "@/components/layout/header";
import LessonPlanPreview from "@/components/results/lesson-plan-preview";
import SlidePreview from "@/components/results/slide-preview";
import AvatarPreview from "@/components/results/avatar-preview";
import { useToast } from "@/hooks/use-toast";
import { Download, RefreshCw, Share2, Edit, FileText, Presentation, Bot, FileDown, Clock, Users, CheckCircle, XCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function LessonPlanResult() {
  const { id } = useParams();
  const { toast } = useToast();

  const { data: lessonPlan, isLoading, error, refetch } = useQuery({
    queryKey: ["/api/lesson-plans", id],
    enabled: !!id,
    refetchInterval: (query) => {
      // Refetch every 3 seconds while generating
      const currentData = query?.state?.data as any;
      return currentData?.status === "generating" ? 3000 : false;
    },
  }) as { data: any; isLoading: boolean; error: any; refetch: () => void };

  const handleDownloadPDF = async (type: 'lesson-plan' | 'worksheets' | 'preparation') => {
    try {
      const endpoint = type === 'lesson-plan' 
        ? `/api/lesson-plans/${id}/pdf`
        : type === 'worksheets'
        ? `/api/lesson-plans/${id}/worksheets-pdf`
        : `/api/lesson-plans/${id}/preparation-pdf`;
        
      const response = await fetch(endpoint);
      
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${type}-${lessonPlan?.title || 'lesson'}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Tải xuống thành công",
        description: "File PDF đã được tải về thiết bị của bạn",
      });
    } catch (error) {
      toast({
        title: "Lỗi tải xuống",
        description: "Không thể tải file. Vui lòng thử lại.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="space-y-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-32 w-full" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Skeleton className="h-48" />
              <Skeleton className="h-48" />
              <Skeleton className="h-48" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !lessonPlan) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="text-center">
                <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                <h2 className="text-lg font-semibold mb-2">Không thể tải giáo án</h2>
                <p className="text-muted-foreground mb-4">Vui lòng thử lại hoặc tạo giáo án mới</p>
                <Button onClick={() => refetch()} data-testid="button-retry">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Thử lại
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const getStatusIcon = () => {
    switch (lessonPlan.status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-secondary" />;
      case "generating":
        return <RefreshCw className="h-5 w-5 text-primary animate-spin" />;
      case "error":
        return <XCircle className="h-5 w-5 text-destructive" />;
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusText = () => {
    switch (lessonPlan.status) {
      case "completed":
        return "Hoàn thành";
      case "generating":
        return "Đang tạo nội dung...";
      case "error":
        return "Có lỗi xảy ra";
      default:
        return "Nháp";
    }
  };

  const isGenerating = lessonPlan.status === "generating";
  const isCompleted = lessonPlan.status === "completed";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="font-display font-bold text-3xl mb-2" data-testid="lesson-plan-title">
                {lessonPlan.title}
              </h1>
              <div className="flex items-center space-x-4">
                <Badge variant="outline" className="flex items-center space-x-1">
                  <Users className="h-3 w-3" />
                  <span>{lessonPlan.ageGroup}</span>
                </Badge>
                <Badge variant="outline">
                  {lessonPlan.subject}
                </Badge>
                <Badge variant="outline">
                  {lessonPlan.steamTopic}
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2">
                {getStatusIcon()}
                <span className="text-sm font-medium" data-testid="lesson-plan-status">
                  {getStatusText()}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" disabled={!isCompleted} onClick={() => handleDownloadPDF('lesson-plan')} data-testid="button-download-lesson-plan">
              <FileDown className="mr-2 h-4 w-4" />
              Tải giáo án PDF
            </Button>
            
            <Button variant="outline" disabled={!isCompleted} onClick={() => handleDownloadPDF('worksheets')} data-testid="button-download-worksheets">
              <FileText className="mr-2 h-4 w-4" />
              Tải phiếu học tập
            </Button>
            
            <Button variant="outline" disabled={!isCompleted} onClick={() => handleDownloadPDF('preparation')} data-testid="button-download-preparation">
              <Download className="mr-2 h-4 w-4" />
              Hướng dẫn chuẩn bị
            </Button>
            
            <Button variant="outline" disabled={!isCompleted} data-testid="button-share">
              <Share2 className="mr-2 h-4 w-4" />
              Chia sẻ
            </Button>
            
            <Button variant="outline" data-testid="button-edit">
              <Edit className="mr-2 h-4 w-4" />
              Chỉnh sửa
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isGenerating && (
          <Card className="mb-8 border-primary bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <RefreshCw className="h-8 w-8 text-primary animate-spin" />
                <div>
                  <h3 className="font-semibold">AI đang tạo nội dung giáo án</h3>
                  <p className="text-muted-foreground">
                    Quá trình này có thể mất 2-3 phút. Vui lòng chờ trong giây lát...
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                    <span className="text-sm">Đang phân tích yêu cầu và tạo nội dung</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <FileText className="mr-2 h-4 w-4" />
              Tổng quan
            </TabsTrigger>
            <TabsTrigger value="content" disabled={!isCompleted} data-testid="tab-content">
              <FileText className="mr-2 h-4 w-4" />
              Nội dung
            </TabsTrigger>
            <TabsTrigger value="slides" disabled={!isCompleted} data-testid="tab-slides">
              <Presentation className="mr-2 h-4 w-4" />
              Slides
            </TabsTrigger>
            <TabsTrigger value="avatar" disabled={!isCompleted} data-testid="tab-avatar">
              <Bot className="mr-2 h-4 w-4" />
              Avatar 3D
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Overview Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Clock className="mr-2 h-5 w-5 text-primary" />
                    Thời lượng
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mỗi buổi:</span>
                      <span className="font-medium">{lessonPlan.duration?.hoursPerSession || 0} giờ</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mỗi tuần:</span>
                      <span className="font-medium">{lessonPlan.duration?.sessionsPerWeek || 0} buổi</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tổng cộng:</span>
                      <span className="font-semibold text-primary">{lessonPlan.duration?.totalWeeks || 0} tuần</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Users className="mr-2 h-5 w-5 text-secondary" />
                    Học sinh
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div>
                      <span className="text-muted-foreground">Độ tuổi: </span>
                      <span className="font-medium">{lessonPlan.ageGroup}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Sở thích: </span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(lessonPlan.studentInfo as any)?.interests?.slice(0, 3).map((interest: string, index: number) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {interest}
                          </Badge>
                        )) || <span className="text-muted-foreground">Chưa có thông tin</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Bot className="mr-2 h-5 w-5 text-accent" />
                    Phương pháp
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div>
                      <span className="text-muted-foreground">Dạy học: </span>
                      <Badge variant="outline">{lessonPlan.teachingMethod}</Badge>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Kinh nghiệm GV: </span>
                      <Badge variant="outline">{lessonPlan.teacherExperience}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Generation Progress */}
            {isGenerating && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                    Tiến trình tạo nội dung
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { name: "Phân tích yêu cầu", status: "completed" },
                      { name: "Tạo giáo án chi tiết", status: "processing" },
                      { name: "Thiết kế phiếu học tập", status: "pending" },
                      { name: "Tạo slide thuyết trình", status: "pending" },
                      { name: "Script cho avatar 3D", status: "pending" },
                    ].map((step, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          step.status === 'completed' ? 'bg-secondary text-secondary-foreground' :
                          step.status === 'processing' ? 'bg-primary text-primary-foreground' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {step.status === 'completed' ? (
                            <CheckCircle className="h-3 w-3" />
                          ) : step.status === 'processing' ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <span className="text-xs">{index + 1}</span>
                          )}
                        </div>
                        <span className={`text-sm ${step.status === 'pending' ? 'text-muted-foreground' : ''}`}>
                          {step.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="content">
            <LessonPlanPreview lessonPlan={lessonPlan} />
          </TabsContent>

          <TabsContent value="slides">
            <SlidePreview slides={lessonPlan.slides as any} speakerNotes={lessonPlan.speakerNotes as any} />
          </TabsContent>

          <TabsContent value="avatar">
            <AvatarPreview script={lessonPlan.avatarScript} lessonPlan={lessonPlan} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
