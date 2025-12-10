import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import LanguageSwitcher from "@/components/ui/language-switcher";
import { Brain, HelpCircle, LogOut, Settings, User, BookOpen, FolderOpen, FileText } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";

interface WebsiteConfigResponse {
  brand_name?: string;
  logo_url?: string;
  tagline?: string;
  [key: string]: any;
}

export default function Header() {
  const { user, isAuthenticated, logoutMutation } = useAuth();
  
  // Fetch website configurations
  const { data: configs } = useQuery<WebsiteConfigResponse>({
    queryKey: ["/api/website-config"],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const brandName = configs?.brand_name || 'GiaoAnAI';
  const logoUrl = configs?.logo_url;
  const tagline = configs?.tagline;

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/">
            <div className="flex items-center space-x-4 cursor-pointer" data-testid="link-home">
              <div className="flex items-center space-x-2">
                {logoUrl ? (
                  <img 
                    src={logoUrl} 
                    alt={brandName} 
                    className="h-10 w-auto object-contain"
                  />
                ) : (
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                    <Brain className="text-primary-foreground text-sm" />
                  </div>
                )}
                <span className="font-display font-bold text-xl text-foreground">{brandName}</span>
                {tagline && (
                  <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full font-medium">
                    {tagline}
                  </span>
                )}
              </div>
            </div>
          </Link>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated && (
              <>
                <Link href="/lesson-plans">
                  <Button variant="ghost" size="sm" data-testid="button-my-lessons">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Giáo án của tôi
                  </Button>
                </Link>
                <Link href="/reference-materials">
                  <Button variant="ghost" size="sm" data-testid="button-reference-materials">
                    <FileText className="h-4 w-4 mr-2" />
                    Tài liệu tham khảo
                  </Button>
                </Link>
                <Link href="/programs">
                  <Button variant="ghost" size="sm" data-testid="button-programs">
                    <FolderOpen className="h-4 w-4 mr-2" />
                    Chương trình STEAM
                  </Button>
                </Link>
              </>
            )}
            
            <Button variant="ghost" size="sm" data-testid="button-help">
              <HelpCircle className="h-4 w-4" />
            </Button>
            
            <LanguageSwitcher />
            
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="user-menu">
                    {user?.profileImageUrl ? (
                      <img 
                        src={user.profileImageUrl} 
                        alt="Profile" 
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-secondary-foreground">
                          {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                        </span>
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      {user?.firstName && (
                        <p className="font-medium">{user.firstName} {user?.lastName}</p>
                      )}
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Quản lý nội dung</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Đăng xuất</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => window.location.href = "/api/login"} data-testid="button-login">
                <User className="h-4 w-4 mr-2" />
                Đăng nhập
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
