import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Bot, FileText, Users, Zap, Award } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

// Icon mapping for dynamic rendering
const iconMap: Record<string, any> = {
  BookOpen,
  Bot,
  FileText,
  Users,
  Zap,
  Award,
};

export default function Landing() {
  // Fetch website configuration
  const { data: config } = useQuery<Record<string, any>>({
    queryKey: ["/api/website-config"],
    retry: false,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // Fallback data if API fails
  const heroTitle = config?.hero_title || "Tạo Giáo Án STEAM";
  const heroSubtitle = config?.hero_subtitle || "Bằng AI";
  const heroDescription = config?.hero_description || "Công cụ AI tiên tiến giúp giáo viên tạo giáo án STEAM chi tiết, bài tập thực hành, slide thuyết trình và kịch bản avatar 3D một cách tự động";
  const features = config?.features || [
    { title: "Giáo án chi tiết", description: "Tạo giáo án STEAM đầy đủ với mục tiêu, hoạt động và đánh giá", icon: "BookOpen" },
    { title: "Bài tập thực hành", description: "Tự động tạo worksheet và bài tập phù hợp với độ tuổi", icon: "FileText" },
    { title: "Kịch bản 3D Avatar", description: "Tạo kịch bản cho avatar 3D hỗ trợ giảng dạy tương tác", icon: "Bot" }
  ];
  const benefits = config?.benefits || [
    { title: "Tiết kiệm thời gian", description: "Giảm 80% thời gian chuẩn bị giáo án", icon: "Zap" },
    { title: "Chất lượng cao", description: "Giáo án được tối ưu theo chuẩn giáo dục", icon: "Award" },
    { title: "Cá nhân hóa", description: "Phù hợp với từng lớp học và học sinh", icon: "Users" },
    { title: "Công nghệ AI", description: "Sử dụng AI tiên tiến nhất hiện tại", icon: "Bot" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A8A] via-[#3B82F6] to-[#60A5FA]">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <Bot className="h-6 w-6 text-[#1E3A8A]" />
            </div>
            <h1 className="text-xl font-bold text-white">GiaoAnAI</h1>
          </div>
          <Button 
            asChild 
            className="bg-white text-[#1E3A8A] hover:bg-white/90"
            data-testid="button-login"
          >
            <Link href="/auth">Đăng nhập</Link>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            {heroTitle}
            <span className="block text-yellow-300">{heroSubtitle}</span>
          </h1>
          <p className="text-xl text-white mb-8 leading-relaxed font-medium">
            {heroDescription}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-8 py-4 text-lg"
              asChild
              data-testid="button-get-started"
            >
              <Link href="/auth">Bắt đầu ngay</Link>
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-2 border-white bg-white/10 text-white hover:bg-white hover:text-[#1E3A8A] px-8 py-4 text-lg font-semibold backdrop-blur-sm"
              data-testid="button-learn-more"
            >
              Tìm hiểu thêm
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white/10 backdrop-blur-md py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-white mb-16">
            Tính năng nổi bật
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const IconComponent = iconMap[feature.icon] || BookOpen;
              return (
                <Card key={index} className="bg-white/10 backdrop-blur-md border-white/20 text-white">
                  <CardHeader>
                    <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center mb-4">
                      <IconComponent className="h-6 w-6 text-black" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription className="text-white font-medium">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-white mb-16">
            Lợi ích cho giáo viên
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => {
              const IconComponent = iconMap[benefit.icon] || Zap;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="h-8 w-8 text-black" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{benefit.title}</h3>
                  <p className="text-white font-medium">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white/10 backdrop-blur-md py-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Sẵn sàng tạo giáo án AI?
          </h2>
          <p className="text-xl text-white mb-8 font-medium">
            Tham gia cùng hàng nghìn giáo viên đang sử dụng GiaoAnAI
          </p>
          <Button 
            size="lg" 
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-8 py-4 text-lg"
            asChild
            data-testid="button-start-now"
          >
            <Link href="/auth">Bắt đầu miễn phí</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/20 backdrop-blur-md py-8">
        <div className="container mx-auto px-6 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Bot className="h-5 w-5 text-[#1E3A8A]" />
            </div>
            <span className="text-white font-semibold">GiaoAnAI by LYDINC</span>
          </div>
          <p className="text-white/70">
            © 2025 LYDINC. Tất cả quyền được bảo lưu.
          </p>
        </div>
      </footer>
    </div>
  );
}