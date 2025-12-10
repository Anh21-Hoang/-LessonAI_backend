import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation } from "@tanstack/react-query";
import { BookOpen, Plus, Clock, User, LogOut, Bot, Search, Filter, FolderInput, MoreVertical, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { LessonPlan, Program, Folder } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function LessonPlans() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isMoveDialogOpen, setIsMoveDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedLessonPlan, setSelectedLessonPlan] = useState<LessonPlan | null>(null);
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [selectedFolderId, setSelectedFolderId] = useState<string>("");
  
  const { data: lessonPlans = [], isLoading } = useQuery<LessonPlan[]>({
    queryKey: ["/api/lesson-plans"],
    enabled: isAuthenticated,
  });

  const { data: programs = [] } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
    enabled: isAuthenticated && isMoveDialogOpen,
  });

  const { data: folders = [] } = useQuery<Folder[]>({
    queryKey: ["/api/programs", selectedProgramId, "folders"],
    enabled: isAuthenticated && !!selectedProgramId,
  });

  const moveLessonPlanMutation = useMutation({
    mutationFn: async ({ lessonPlanId, folderId }: { lessonPlanId: string, folderId: string | null }) => {
      return await apiRequest("POST", `/api/lesson-plans/${lessonPlanId}/move`, { folderId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lesson-plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
      toast({
        title: "Thành công",
        description: "Đã di chuyển giáo án vào folder",
      });
      setIsMoveDialogOpen(false);
      setSelectedLessonPlan(null);
      setSelectedProgramId("");
      setSelectedFolderId("");
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể di chuyển giáo án. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
  });

  const deleteLessonPlanMutation = useMutation({
    mutationFn: async (lessonPlanId: string) => {
      return await apiRequest("DELETE", `/api/lesson-plans/${lessonPlanId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lesson-plans"] });
      toast({
        title: "Đã xóa",
        description: "Giáo án đã được xóa thành công",
      });
      setIsDeleteDialogOpen(false);
      setSelectedLessonPlan(null);
    },
    onError: (error: any) => {
      const errorMessage = error?.message || "Không thể xóa giáo án. Vui lòng thử lại.";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleOpenMoveDialog = (plan: LessonPlan, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedLessonPlan(plan);
    setIsMoveDialogOpen(true);
  };

  const handleMoveToFolder = () => {
    if (!selectedLessonPlan || !selectedFolderId) return;
    moveLessonPlanMutation.mutate({
      lessonPlanId: selectedLessonPlan.id,
      folderId: selectedFolderId,
    });
  };

  const handleOpenDeleteDialog = (plan: LessonPlan, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedLessonPlan(plan);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteLessonPlan = () => {
    if (!selectedLessonPlan) return;
    deleteLessonPlanMutation.mutate(selectedLessonPlan.id);
  };

  const canDeleteLessonPlan = (plan: LessonPlan) => {
    // Admin can delete all
    if (user?.isAdmin) return true;
    // Regular users can only delete their own drafts
    return plan.userId === user?.id && plan.status === 'draft';
  };

  const filteredPlans = lessonPlans.filter(plan => 
    plan.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A8A] via-[#3B82F6] to-[#60A5FA]">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/">
            <div className="flex items-center space-x-3 cursor-pointer">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                <Bot className="h-6 w-6 text-[#1E3A8A]" />
              </div>
              <h1 className="text-xl font-bold text-white">GiaoAnAI</h1>
            </div>
          </Link>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-white">
              <User className="h-5 w-5" />
              <span>Xin chào, {user?.firstName || user?.email}</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              className="text-white hover:bg-white/20"
              asChild
              data-testid="button-logout"
            >
              <a href="/api/logout">
                <LogOut className="h-4 w-4 mr-2" />
                Đăng xuất
              </a>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Quản lý Giáo án
            </h1>
            <p className="text-white/80">
              Xem và quản lý tất cả giáo án STEAM của bạn
            </p>
          </div>
          <Button 
            size="lg" 
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
            asChild
            data-testid="button-create-new"
          >
            <Link href="/lesson-plan/create">
              <Plus className="h-5 w-5 mr-2" />
              Tạo giáo án mới
            </Link>
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Tìm kiếm giáo án..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/60"
                data-testid="input-search"
              />
            </div>
            <Button 
              variant="outline" 
              className="border-white/20 text-white hover:bg-white/20"
              data-testid="button-filter"
            >
              <Filter className="h-4 w-4 mr-2" />
              Lọc
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">{lessonPlans.length}</CardTitle>
              <CardDescription className="text-white/80">
                Tổng số giáo án
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">
                {lessonPlans.filter(p => p.status === 'completed').length}
              </CardTitle>
              <CardDescription className="text-white/80">
                Đã hoàn thành
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">
                {lessonPlans.filter(p => p.status === 'generating').length}
              </CardTitle>
              <CardDescription className="text-white/80">
                Đang tạo
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">
                {lessonPlans.filter(p => p.status === 'draft').length}
              </CardTitle>
              <CardDescription className="text-white/80">
                Nháp
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Lesson Plans Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="bg-white/10 backdrop-blur-md border-white/20">
                <CardHeader>
                  <div className="h-4 bg-white/20 rounded animate-pulse mb-2"></div>
                  <div className="h-3 bg-white/20 rounded animate-pulse w-3/4"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-3 bg-white/20 rounded animate-pulse mb-2"></div>
                  <div className="h-3 bg-white/20 rounded animate-pulse w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredPlans.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-6">
            {filteredPlans.map((plan) => (
              <Card 
                key={plan.id} 
                className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20 transition-colors"
                data-testid={`card-lesson-${plan.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <Link href={`/lesson-plan/${plan.id}`} className="flex-1 cursor-pointer">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <BookOpen className="h-5 w-5" />
                        {plan.title}
                      </CardTitle>
                      <CardDescription className="text-white/80 mt-1">
                        {plan.subject} • {plan.ageGroup}
                      </CardDescription>
                    </Link>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-white hover:bg-white/20" data-testid={`button-menu-${plan.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => handleOpenMoveDialog(plan, e)} data-testid={`button-move-${plan.id}`}>
                          <FolderInput className="h-4 w-4 mr-2" />
                          Di chuyển vào folder
                        </DropdownMenuItem>
                        {canDeleteLessonPlan(plan) && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={(e) => handleOpenDeleteDialog(plan, e)} 
                              className="text-red-600 focus:text-red-600"
                              data-testid={`button-delete-${plan.id}`}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Xóa giáo án
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <Link href={`/lesson-plan/${plan.id}`} className="cursor-pointer block">
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          plan.status === 'completed' 
                            ? 'bg-green-500/20 text-green-300' 
                            : plan.status === 'generating'
                            ? 'bg-yellow-500/20 text-yellow-300'
                            : 'bg-gray-500/20 text-gray-300'
                        }`}>
                          {plan.status === 'completed' ? 'Hoàn thành' : 
                           plan.status === 'generating' ? 'Đang tạo' : 'Nháp'}
                        </span>
                        <span className="text-white/60 text-sm flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {new Date(plan.createdAt!).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      
                      {plan.steamTopic && (
                        <div className="text-sm text-white/70">
                          <strong>Chủ đề:</strong> {plan.steamTopic}
                        </div>
                      )}
                      
                      {plan.teacherExperience && (
                        <div className="text-sm text-white/70">
                          <strong>Kinh nghiệm:</strong> {
                            plan.teacherExperience === 'full' ? 'Đầy đủ' :
                            plan.teacherExperience === 'partial' ? 'Một phần' : 'Tối thiểu'
                          }
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
            <CardContent className="text-center py-12">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-white/60" />
              <h3 className="text-lg font-semibold mb-2">
                {searchQuery ? 'Không tìm thấy giáo án' : 'Chưa có giáo án nào'}
              </h3>
              <p className="text-white/80 mb-4">
                {searchQuery 
                  ? `Không tìm thấy giáo án nào với từ khóa "${searchQuery}"`
                  : 'Bắt đầu tạo giáo án STEAM đầu tiên của bạn'
                }
              </p>
              <Button 
                className="bg-yellow-500 hover:bg-yellow-600 text-black"
                asChild
                data-testid="button-create-first"
              >
                <Link href="/lesson-plan/create">
                  <Plus className="h-4 w-4 mr-2" />
                  Tạo giáo án mới
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Move to Folder Dialog */}
      <Dialog open={isMoveDialogOpen} onOpenChange={setIsMoveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Di chuyển giáo án vào folder</DialogTitle>
            <DialogDescription>
              Chọn chương trình và folder để di chuyển "{selectedLessonPlan?.title}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Chọn chương trình STEAM</label>
              <Select value={selectedProgramId} onValueChange={(value) => {
                setSelectedProgramId(value);
                setSelectedFolderId(""); // Reset folder when program changes
              }}>
                <SelectTrigger data-testid="select-program">
                  <SelectValue placeholder="Chọn chương trình..." />
                </SelectTrigger>
                <SelectContent>
                  {programs.map((program) => (
                    <SelectItem key={program.id} value={program.id}>
                      {program.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedProgramId && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Chọn folder</label>
                <Select value={selectedFolderId} onValueChange={setSelectedFolderId}>
                  <SelectTrigger data-testid="select-folder">
                    <SelectValue placeholder="Chọn folder..." />
                  </SelectTrigger>
                  <SelectContent>
                    {folders.map((folder) => (
                      <SelectItem key={folder.id} value={folder.id}>
                        {folder.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsMoveDialogOpen(false);
                setSelectedLessonPlan(null);
                setSelectedProgramId("");
                setSelectedFolderId("");
              }}
              data-testid="button-cancel-move"
            >
              Hủy
            </Button>
            <Button
              onClick={handleMoveToFolder}
              disabled={!selectedFolderId || moveLessonPlanMutation.isPending}
              data-testid="button-confirm-move"
            >
              {moveLessonPlanMutation.isPending ? "Đang di chuyển..." : "Di chuyển"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa giáo án</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa giáo án "<strong>{selectedLessonPlan?.title}</strong>"? 
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteLessonPlan}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteLessonPlanMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteLessonPlanMutation.isPending ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}