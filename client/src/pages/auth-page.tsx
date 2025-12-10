import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { registerSchema, loginSchema, type RegisterData, type LoginData } from "@shared/schema";
import { Redirect } from "wouter";
import { Loader2, Brain, Sparkles, Users, Zap } from "lucide-react";

export default function AuthPage() {
  const { user, isLoading, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");

  // Redirect if already logged in
  if (!isLoading && user) {
    return <Redirect to="/" />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 min-h-[calc(100vh-4rem)]">
          {/* Left side - Hero Section */}
          <div className="flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                  <Brain className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">GiaoAnAI</h1>
                  <p className="text-primary font-medium">by LYDINC</p>
                </div>
              </div>
              
              <h2 className="text-4xl font-bold text-gray-900 leading-tight">
                Hệ thống tạo giáo án STEAM thông minh
              </h2>
              
              <p className="text-xl text-gray-600 leading-relaxed">
                Tạo giáo án, slide thuyết trình, phiếu học tập và avatar 3D một cách tự động dựa 
                trên thông tin học sinh và yêu cầu giảng dạy của bạn
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-8">
              <div className="space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">AI Thông minh</h3>
                  <p className="text-gray-600 text-sm">
                    Sử dụng AI GPT-5 để tạo nội dung giáo dục chất lượng cao, phù hợp với từng độ tuổi
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Tương tác</h3>
                  <p className="text-gray-600 text-sm">
                    Avatar 3D sẽ giúp nói rõ từ nhiều để hỗ trợ giảng dạy trực quan và sinh động
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Zap className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Toàn diện</h3>
                  <p className="text-gray-600 text-sm">
                    Tạo giáo án, phiếu học tập, slide thuyết trình và hướng dẫn chuẩn bị trong một lần
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Brain className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">STEAM</h3>
                  <p className="text-gray-600 text-sm">
                    Chuyên biệt cho giáo dục STEAM với phương pháp dạy học hiện đại và hiệu quả
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Auth Forms */}
          <div className="flex items-center justify-center">
            <div className="w-full max-w-md">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Đăng nhập</TabsTrigger>
                  <TabsTrigger value="register">Đăng ký</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <LoginForm 
                    onSubmit={(data) => loginMutation.mutate(data)}
                    isLoading={loginMutation.isPending}
                  />
                </TabsContent>

                <TabsContent value="register">
                  <RegisterForm 
                    onSubmit={(data) => registerMutation.mutate(data)}
                    isLoading={registerMutation.isPending}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginForm({ onSubmit, isLoading }: { onSubmit: (data: LoginData) => void; isLoading: boolean }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Đăng nhập</CardTitle>
        <CardDescription>
          Đăng nhập vào tài khoản LYDINC của bạn
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Tên đăng nhập</Label>
            <Input
              id="username"
              {...register("username")}
              placeholder="Nhập tên đăng nhập"
              disabled={isLoading}
            />
            {errors.username && (
              <p className="text-sm text-destructive">{errors.username.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Mật khẩu</Label>
            <Input
              id="password"
              type="password"
              {...register("password")}
              placeholder="Nhập mật khẩu"
              disabled={isLoading}
            />
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Đăng nhập
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function RegisterForm({ onSubmit, isLoading }: { onSubmit: (data: RegisterData) => void; isLoading: boolean }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Đăng ký tài khoản</CardTitle>
        <CardDescription>
          Tạo tài khoản LYDINC mới
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="register-username">Tên đăng nhập</Label>
            <Input
              id="register-username"
              {...register("username")}
              placeholder="Nhập tên đăng nhập"
              disabled={isLoading}
            />
            {errors.username && (
              <p className="text-sm text-destructive">{errors.username.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-email">Email</Label>
            <Input
              id="register-email"
              type="email"
              {...register("email")}
              placeholder="Nhập email"
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-password">Mật khẩu</Label>
            <Input
              id="register-password"
              type="password"
              {...register("password")}
              placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
              disabled={isLoading}
            />
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="register-firstName">Tên</Label>
              <Input
                id="register-firstName"
                {...register("firstName")}
                placeholder="Tên"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-lastName">Họ</Label>
              <Input
                id="register-lastName"
                {...register("lastName")}
                placeholder="Họ"
                disabled={isLoading}
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Đăng ký
          </Button>

          <p className="text-sm text-center text-muted-foreground">
            Đã có tài khoản?{" "}
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => {}}
            >
              Đăng nhập ngay
            </button>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}