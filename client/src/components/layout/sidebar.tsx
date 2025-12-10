import { Clock, Users, NotebookPen, Atom, Building, Lightbulb, ListTodo, ClipboardCheck, FileText, File, ClipboardList, Presentation, Bot } from "lucide-react";

interface SidebarProps {
  currentStep: number;
}

const navigationItems = [
  { icon: Clock, label: "Thời lượng học tập", step: 1 },
  { icon: Users, label: "Thông tin học sinh", step: 2 },
  { icon: NotebookPen, label: "Năng lực giáo viên", step: 3 },
  { icon: Atom, label: "Chủ đề STEAM", step: 4 },
  { icon: Building, label: "Không gian học tập", step: 5 },
  { icon: Lightbulb, label: "Phương pháp dạy học", step: 6 },
  { icon: ListTodo, label: "Hoạt động học tập", step: 7 },
  { icon: ClipboardCheck, label: "Hoạt động đánh giá", step: 8 },
];

const resultItems = [
  { icon: FileText, label: "Giáo án chi tiết" },
  { icon: File, label: "Phiếu học tập" },
  { icon: ClipboardList, label: "Hướng dẫn chuẩn bị" },
  { icon: Presentation, label: "Slide thuyết trình" },
  { icon: Bot, label: "Avatar 3D ảo" },
];

export default function Sidebar({ currentStep }: SidebarProps) {
  return (
    <aside className="w-64 bg-card border-r border-border">
      <div className="p-6">
        <h2 className="font-display font-semibold text-lg mb-4">Quy trình tạo giáo án</h2>
        
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentStep === item.step;
            const isCompleted = currentStep > item.step;
            
            return (
              <div
                key={item.step}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : isCompleted
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                data-testid={`nav-step-${item.step}`}
              >
                <Icon className="text-sm" />
                <span className="text-sm font-medium">{item.label}</span>
                {isCompleted && (
                  <div className="ml-auto w-4 h-4 bg-secondary rounded-full flex items-center justify-center">
                    <span className="text-xs text-secondary-foreground">✓</span>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="mt-8 pt-6 border-t border-border">
          <h3 className="font-display font-medium text-sm mb-3 text-muted-foreground">
            Kết quả tạo ra
          </h3>
          
          <div className="space-y-2">
            {resultItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="flex items-center space-x-2 text-sm text-muted-foreground"
                  data-testid={`result-item-${index}`}
                >
                  <Icon className="text-xs" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
