import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Folder, Users, FileText, MoreVertical, Edit, Trash2, Share2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Header from "@/components/layout/header";
import { ShareDialog } from "@/components/share/share-dialog";
import type { Program, InsertProgram } from "@shared/schema";

export default function ProgramsPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [sharingProgram, setSharingProgram] = useState<Program | null>(null);
  const [programName, setProgramName] = useState("");
  const [programDescription, setProgramDescription] = useState("");

  // Fetch all programs
  const { data: programs, isLoading } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
  });

  // Create program mutation
  const createProgramMutation = useMutation({
    mutationFn: async (data: Partial<InsertProgram>) => {
      return await apiRequest("POST", "/api/programs", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programs"] });
      toast({
        title: "Thành công!",
        description: "Chương trình mới đã được tạo",
      });
      setIsCreateOpen(false);
      setProgramName("");
      setProgramDescription("");
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi!",
        description: error.message || "Không thể tạo chương trình",
        variant: "destructive",
      });
    },
  });

  // Update program mutation
  const updateProgramMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertProgram> }) => {
      return await apiRequest("PUT", `/api/programs/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programs"] });
      toast({
        title: "Thành công!",
        description: "Chương trình đã được cập nhật",
      });
      setIsEditOpen(false);
      setEditingProgram(null);
      setProgramName("");
      setProgramDescription("");
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi!",
        description: error.message || "Không thể cập nhật chương trình",
        variant: "destructive",
      });
    },
  });

  // Delete program mutation
  const deleteProgramMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/programs/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programs"] });
      toast({
        title: "Thành công!",
        description: "Chương trình đã được xóa",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi!",
        description: error.message || "Không thể xóa chương trình",
        variant: "destructive",
      });
    },
  });

  const handleCreateProgram = () => {
    if (!programName.trim()) {
      toast({
        title: "Lỗi!",
        description: "Vui lòng nhập tên chương trình",
        variant: "destructive",
      });
      return;
    }

    createProgramMutation.mutate({
      name: programName,
      description: programDescription || null,
    });
  };

  const handleUpdateProgram = () => {
    if (!editingProgram) return;
    
    if (!programName.trim()) {
      toast({
        title: "Lỗi!",
        description: "Vui lòng nhập tên chương trình",
        variant: "destructive",
      });
      return;
    }

    updateProgramMutation.mutate({
      id: editingProgram.id,
      data: {
        name: programName,
        description: programDescription || null,
      },
    });
  };

  const handleEditClick = (program: Program, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingProgram(program);
    setProgramName(program.name);
    setProgramDescription(program.description || "");
    setIsEditOpen(true);
  };

  const handleDeleteClick = (programId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Bạn có chắc chắn muốn xóa chương trình này? Tất cả folders và documents sẽ bị xóa.")) {
      deleteProgramMutation.mutate(programId);
    }
  };

  const handleProgramClick = (programId: string) => {
    navigate(`/programs/${programId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-3xl mb-2">Chương trình STEAM</h1>
              <p className="text-muted-foreground">
                Quản lý tài liệu và nội dung của các chương trình STEAM
              </p>
            </div>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-600 to-blue-600" data-testid="button-create-program">
                  <Plus className="h-4 w-4 mr-2" />
                  Tạo chương trình mới
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tạo chương trình STEAM mới</DialogTitle>
                  <DialogDescription>
                    Tạo một chương trình mới để quản lý tài liệu và nội dung
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="program-name">Tên chương trình *</Label>
                    <Input
                      id="program-name"
                      placeholder="VD: STEAMER, STEAM AI, Robotics..."
                      value={programName}
                      onChange={(e) => setProgramName(e.target.value)}
                      data-testid="input-program-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="program-description">Mô tả (tùy chọn)</Label>
                    <Textarea
                      id="program-description"
                      placeholder="Mô tả ngắn gọn về chương trình..."
                      value={programDescription}
                      onChange={(e) => setProgramDescription(e.target.value)}
                      rows={3}
                      data-testid="input-program-description"
                    />
                  </div>
                  <Button 
                    onClick={handleCreateProgram} 
                    className="w-full"
                    disabled={createProgramMutation.isPending}
                    data-testid="button-submit-program"
                  >
                    {createProgramMutation.isPending ? "Đang tạo..." : "Tạo chương trình"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Edit Program Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Chỉnh sửa chương trình</DialogTitle>
                  <DialogDescription>
                    Cập nhật thông tin chương trình
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-program-name">Tên chương trình *</Label>
                    <Input
                      id="edit-program-name"
                      placeholder="VD: STEAMER, STEAM AI, Robotics..."
                      value={programName}
                      onChange={(e) => setProgramName(e.target.value)}
                      data-testid="input-edit-program-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-program-description">Mô tả (tùy chọn)</Label>
                    <Textarea
                      id="edit-program-description"
                      placeholder="Mô tả ngắn gọn về chương trình..."
                      value={programDescription}
                      onChange={(e) => setProgramDescription(e.target.value)}
                      rows={3}
                      data-testid="input-edit-program-description"
                    />
                  </div>
                  <Button 
                    onClick={handleUpdateProgram} 
                    className="w-full"
                    disabled={updateProgramMutation.isPending}
                    data-testid="button-update-program"
                  >
                    {updateProgramMutation.isPending ? "Đang cập nhật..." : "Cập nhật"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-full"></div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : programs && programs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((program) => (
              <Card 
                key={program.id} 
                className="hover:shadow-lg transition-shadow group"
                data-testid={`card-program-${program.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1" onClick={() => handleProgramClick(program.id)}>
                      <CardTitle className="flex items-center gap-2 group-hover:text-primary transition-colors">
                        <Folder className="h-5 w-5 text-primary" />
                        {program.name}
                      </CardTitle>
                      {program.description && (
                        <CardDescription className="mt-2">
                          {program.description}
                        </CardDescription>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" data-testid={`button-menu-${program.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSharingProgram(program);
                            setIsShareOpen(true);
                          }} 
                          data-testid={`button-share-${program.id}`}
                        >
                          <Share2 className="h-4 w-4 mr-2" />
                          Chia sẻ
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => handleEditClick(program, e)} data-testid={`button-edit-${program.id}`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Chỉnh sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={(e) => handleDeleteClick(program.id, e)} 
                          className="text-destructive"
                          data-testid={`button-delete-${program.id}`}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      <span data-testid={`text-documents-count-${program.id}`}>
                        {(program as any).documentCount || 0} tài liệu
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>
                        {(program as any).sharedUserCount || 1} người quản lý
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Folder className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Chưa có chương trình nào</h3>
              <p className="text-muted-foreground text-center mb-4">
                Bắt đầu bằng cách tạo chương trình STEAM đầu tiên của bạn
              </p>
              <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-first-program">
                <Plus className="h-4 w-4 mr-2" />
                Tạo chương trình đầu tiên
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Share Dialog */}
      {sharingProgram && (
        <ShareDialog
          open={isShareOpen}
          onOpenChange={setIsShareOpen}
          resourceType="program"
          resourceId={sharingProgram.id}
          resourceName={sharingProgram.name}
        />
      )}
    </div>
  );
}
