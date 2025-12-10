import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/layout/header";
import { Brain, FileText, Users, Atom, Building, Lightbulb, ListTodo, ClipboardCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  // Fetch website configuration
  const { data: config } = useQuery<Record<string, any>>({
    queryKey: ["/api/website-config"],
    retry: false,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const brandName = config?.brand_name || "GiaoAnAI";
  const logoUrl = config?.logo_url;
  const tagline = config?.tagline || "";
  const heroTitle = config?.hero_title || "Hệ thống tạo giáo án STEAM thông minh";
  const heroDescription = config?.hero_description || "Tạo giáo án, slide thuyết trình, phiếu học tập và avatar 3D một cách tự động dựa trên thông tin học sinh và yêu cầu giảng dạy của bạn";
  const demoVideoUrl = config?.demo_video_url || "";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center space-x-3 mb-6">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={brandName} 
                className="h-16 w-auto object-contain"
              />
            ) : (
              <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center">
                <Brain className="h-8 w-8 text-primary-foreground" />
              </div>
            )}
            <div>
              <h1 className="font-display font-bold text-4xl text-foreground">{brandName}</h1>
              {tagline && (
                <span className="text-xs bg-accent text-accent-foreground px-3 py-1 rounded-full font-medium">{tagline}</span>
              )}
            </div>
          </div>
          
          <h2 className="font-display font-bold text-3xl lg:text-4xl mb-4">
            {heroTitle}
          </h2>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            {heroDescription}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/create">
              <Button size="lg" className="px-8 py-3" data-testid="button-create-lesson">
                <Brain className="mr-2 h-5 w-5" />
                Tạo giáo án mới
              </Button>
            </Link>
            {demoVideoUrl ? (
              <Button 
                variant="outline" 
                size="lg" 
                className="px-8 py-3" 
                data-testid="button-view-demo"
                onClick={() => window.open(demoVideoUrl, "_blank")}
              >
                <FileText className="mr-2 h-5 w-5" />
                Xem demo
              </Button>
            ) : (
              <Button 
                variant="outline" 
                size="lg" 
                className="px-8 py-3 opacity-50 cursor-not-allowed" 
                data-testid="button-view-demo"
                disabled
              >
                <FileText className="mr-2 h-5 w-5" />
                Demo sắp có
              </Button>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="text-center" data-testid="card-feature-ai">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Brain className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">AI Thông minh</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Sử dụng AI GPT-5 để tạo nội dung giáo dục chất lượng cao, phù hợp với từng độ tuổi
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center" data-testid="card-feature-comprehensive">
            <CardHeader>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="h-6 w-6 text-secondary" />
              </div>
              <CardTitle className="text-lg">Toàn diện</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Tạo giáo án, phiếu học tập, slide thuyết trình và hướng dẫn chuẩn bị trong một lần
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center" data-testid="card-feature-interactive">
            <CardHeader>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-accent" />
              </div>
              <CardTitle className="text-lg">Tương tác</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Avatar 3D ảo với giọng nói tự nhiên để hỗ trợ giảng dạy trực quan và sinh động
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center" data-testid="card-feature-steam">
            <CardHeader>
              <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Atom className="h-6 w-6 text-chart-3" />
              </div>
              <CardTitle className="text-lg">STEAM</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Chuyên biệt cho giáo dục STEAM với phương pháp dạy học hiện đại và hiệu quả
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Process Steps */}
        <div className="bg-card rounded-lg border border-border p-8 mb-16">
          <h3 className="font-display font-semibold text-2xl text-center mb-8">
            Quy trình tạo giáo án 8 bước đơn giản
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: FileText, title: "Thời lượng học tập", desc: "Thiết lập thời gian cho chương trình" },
              { icon: Users, title: "Thông tin học sinh", desc: "Độ tuổi, sở thích, đặc điểm học tập" },
              { icon: Building, title: "Năng lực & cơ sở", desc: "Kinh nghiệm GV và trang thiết bị" },
              { icon: Atom, title: "Chủ đề STEAM", desc: "Lựa chọn chủ đề và phương pháp" }
            ].map((step, index) => (
              <div key={index} className="text-center" data-testid={`step-${index + 1}`}>
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary-foreground font-semibold">{index + 1}</span>
                </div>
                <step.icon className="h-6 w-6 text-primary mx-auto mb-2" />
                <h4 className="font-medium mb-2">{step.title}</h4>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <p className="text-muted-foreground mb-4">...và 4 bước tiếp theo để hoàn thiện</p>
            <Link href="/create">
              <Button data-testid="button-start-process">
                Bắt đầu tạo giáo án
                <Brain className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Generated Content Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card data-testid="card-output-lesson-plan">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <FileText className="h-6 w-6 text-primary" />
                <CardTitle>Giáo án chi tiết</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>✓ Mục tiêu học tập rõ ràng</li>
                <li>✓ Kế hoạch từng tuần</li>
                <li>✓ Hoạt động tương tác</li>
                <li>✓ Rubric đánh giá</li>
              </ul>
            </CardContent>
          </Card>

          <Card data-testid="card-output-slides">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Lightbulb className="h-6 w-6 text-secondary" />
                <CardTitle>Slide thuyết trình</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="slide-preview rounded mb-3 flex items-center justify-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Lightbulb className="h-6 w-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Thiết kế bắt mắt với speaker notes chi tiết
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-output-avatar">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Users className="h-6 w-6 text-accent" />
                <CardTitle>Avatar 3D ảo</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="w-full h-20 bg-gradient-to-br from-secondary to-primary rounded mb-3 flex items-center justify-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Users className="h-6 w-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Giảng viên ảo với giọng nói tự nhiên
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
