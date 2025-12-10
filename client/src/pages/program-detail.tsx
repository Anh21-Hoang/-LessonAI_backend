import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Folder, File, ArrowLeft, FolderPlus, FilePlus, Edit, Trash2, MoreVertical, Move, ChevronRight, ChevronDown, BookOpen } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Header from "@/components/layout/header";
import type { Program, Folder as FolderType, Document, LessonPlan } from "@shared/schema";

export default function ProgramDetailPage() {
  const [, params] = useRoute("/programs/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const programId = params?.id;

  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isEditFolderOpen, setIsEditFolderOpen] = useState(false);
  const [isMoveFolderOpen, setIsMoveFolderOpen] = useState(false);
  const [isCreateDocumentOpen, setIsCreateDocumentOpen] = useState(false);
  const [isEditDocumentOpen, setIsEditDocumentOpen] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [editingFolder, setEditingFolder] = useState<FolderType | null>(null);
  const [movingFolder, setMovingFolder] = useState<FolderType | null>(null);
  const [targetParentFolderId, setTargetParentFolderId] = useState<string | null>(null);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [parentFolderId, setParentFolderId] = useState<string | null>(null); // For creating subfolders
  const [createMode, setCreateMode] = useState<"auto" | "manual">("auto"); // "auto" = create Google file, "manual" = paste link
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set()); // Track expanded folders

  // Form states
  const [folderName, setFolderName] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [documentType, setDocumentType] = useState("other");
  const [documentLink, setDocumentLink] = useState("");

  // Fetch program details
  const { data: program } = useQuery<Program>({
    queryKey: [`/api/programs/${programId}`],
    enabled: !!programId,
  });

  // Fetch folders
  const { data: folders } = useQuery<FolderType[]>({
    queryKey: [`/api/programs/${programId}/folders`],
    enabled: !!programId,
  });

  // Fetch documents for selected folder
  const { data: documents } = useQuery<Document[]>({
    queryKey: [`/api/folders/${selectedFolderId}/documents`],
    enabled: !!selectedFolderId,
  });

  // Fetch lesson plans for selected folder
  const { data: lessonPlans } = useQuery<LessonPlan[]>({
    queryKey: [`/api/folders/${selectedFolderId}/lesson-plans`],
    enabled: !!selectedFolderId,
  });

  // Create folder mutation
  const createFolderMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/folders", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/programs/${programId}/folders`] });
      toast({ title: "Thành công!", description: "Folder đã được tạo" });
      setIsCreateFolderOpen(false);
      setFolderName("");
    },
  });

  // Update folder mutation
  const updateFolderMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PUT", `/api/folders/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/programs/${programId}/folders`] });
      toast({ title: "Thành công!", description: "Folder đã được cập nhật" });
      setIsEditFolderOpen(false);
      setEditingFolder(null);
      setFolderName("");
    },
  });

  // Delete folder mutation
  const deleteFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/folders/${id}`, undefined);
    },
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: [`/api/programs/${programId}/folders`] });
      if (selectedFolderId === deletedId) {
        setSelectedFolderId(null);
      }
      toast({ title: "Thành công!", description: "Folder đã được xóa" });
    },
  });

  // Create document with Google file auto-generation
  const createGoogleFileMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/documents/create-google-file", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/folders/${selectedFolderId}/documents`] });
      toast({ 
        title: "Thành công!", 
        description: "Google file đã được tạo và liên kết tự động" 
      });
      setIsCreateDocumentOpen(false);
      setDocumentName("");
      setDocumentType("other");
      setCreateMode("auto");
    },
    onError: (error: any) => {
      toast({ 
        title: "Lỗi!", 
        description: error.message || "Không thể tạo Google file. Vui lòng thử lại.",
        variant: "destructive"
      });
    },
  });

  // Create document with manual link
  const createDocumentMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/documents", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/folders/${selectedFolderId}/documents`] });
      toast({ title: "Thành công!", description: "Tài liệu đã được tạo" });
      setIsCreateDocumentOpen(false);
      setDocumentName("");
      setDocumentLink("");
      setDocumentType("other");
      setCreateMode("auto");
    },
  });

  // Update document mutation
  const updateDocumentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PUT", `/api/documents/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/folders/${selectedFolderId}/documents`] });
      toast({ title: "Thành công!", description: "Tài liệu đã được cập nhật" });
      setIsEditDocumentOpen(false);
      setEditingDocument(null);
      setDocumentName("");
      setDocumentLink("");
      setDocumentType("other");
    },
  });

  // Delete document mutation
  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/documents/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/folders/${selectedFolderId}/documents`] });
      toast({ title: "Thành công!", description: "Tài liệu đã được xóa" });
    },
  });

  const handleCreateFolder = () => {
    if (!folderName.trim()) {
      toast({ title: "Lỗi!", description: "Vui lòng nhập tên folder", variant: "destructive" });
      return;
    }

    createFolderMutation.mutate({
      name: folderName,
      programId: programId,
      parentFolderId: parentFolderId, // Use the parentFolderId state
    });
  };

  const handleOpenCreateFolderDialog = (parentId: string | null = null) => {
    setParentFolderId(parentId);
    setFolderName("");
    setIsCreateFolderOpen(true);
  };

  const handleUpdateFolder = () => {
    if (!editingFolder) return;
    if (!folderName.trim()) {
      toast({ title: "Lỗi!", description: "Vui lòng nhập tên folder", variant: "destructive" });
      return;
    }

    updateFolderMutation.mutate({
      id: editingFolder.id,
      data: { name: folderName },
    });
  };

  const handleEditFolderClick = (folder: FolderType, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFolder(folder);
    setFolderName(folder.name);
    setIsEditFolderOpen(true);
  };

  const handleDeleteFolderClick = (folder: FolderType, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Bạn có chắc chắn muốn xóa folder này? Tất cả documents sẽ bị xóa.")) {
      deleteFolderMutation.mutate(folder.id);
    }
  };

  const handleMoveFolderClick = (folder: FolderType, e: React.MouseEvent) => {
    e.stopPropagation();
    setMovingFolder(folder);
    setTargetParentFolderId(folder.parentFolderId || null);
    setIsMoveFolderOpen(true);
  };

  const handleMoveFolder = () => {
    if (!movingFolder) return;
    
    // Prevent moving folder into itself or its descendants
    const isDescendant = (folderId: string, potentialParentId: string | null): boolean => {
      if (!potentialParentId) return false;
      if (folderId === potentialParentId) return true;
      
      const parentFolder = folders?.find(f => f.id === potentialParentId);
      if (!parentFolder || !parentFolder.parentFolderId) return false;
      
      return isDescendant(folderId, parentFolder.parentFolderId);
    };

    if (targetParentFolderId && isDescendant(movingFolder.id, targetParentFolderId)) {
      toast({
        title: "Lỗi!",
        description: "Không thể di chuyển folder vào trong chính nó hoặc folder con của nó",
        variant: "destructive"
      });
      return;
    }

    updateFolderMutation.mutate({
      id: movingFolder.id,
      data: {
        name: movingFolder.name,
        programId: movingFolder.programId,
        parentFolderId: targetParentFolderId
      }
    }, {
      onSuccess: () => {
        setIsMoveFolderOpen(false);
        setMovingFolder(null);
        setTargetParentFolderId(null);
        toast({
          title: "Thành công!",
          description: "Folder đã được di chuyển"
        });
      }
    });
  };

  const handleCreateDocument = () => {
    if (!documentName.trim()) {
      toast({ title: "Lỗi!", description: "Vui lòng nhập tên tài liệu", variant: "destructive" });
      return;
    }

    if (!selectedFolderId) {
      toast({ title: "Lỗi!", description: "Vui lòng chọn folder", variant: "destructive" });
      return;
    }

    if (createMode === "auto") {
      // Auto-create Google file
      createGoogleFileMutation.mutate({
        name: documentName,
        documentType: documentType,
        folderId: selectedFolderId,
      });
    } else {
      // Manual link
      createDocumentMutation.mutate({
        name: documentName,
        type: documentType,
        folderId: selectedFolderId,
        externalLink: documentLink || null,
        status: "draft",
      });
    }
  };

  const handleUpdateDocument = () => {
    if (!editingDocument) return;
    if (!documentName.trim()) {
      toast({ title: "Lỗi!", description: "Vui lòng nhập tên tài liệu", variant: "destructive" });
      return;
    }

    updateDocumentMutation.mutate({
      id: editingDocument.id,
      data: {
        name: documentName,
        type: documentType,
        externalLink: documentLink || null,
      },
    });
  };

  const handleEditDocumentClick = (document: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingDocument(document);
    setDocumentName(document.name);
    setDocumentType(document.type);
    setDocumentLink(document.externalLink || "");
    setIsEditDocumentOpen(true);
  };

  const handleDeleteDocumentClick = (documentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Bạn có chắc chắn muốn xóa tài liệu này?")) {
      deleteDocumentMutation.mutate(documentId);
    }
  };

  // Toggle folder expand/collapse
  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  // Check if folder has children
  const hasChildren = (folderId: string) => {
    return folders?.some(f => f.parentFolderId === folderId);
  };

  // Natural sort function for folder names (Module 1, Module 2, ... Module 10)
  const naturalSort = (a: FolderType, b: FolderType) => {
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  };

  // Recursive folder rendering with indentation
  const renderFolderTree = (parentId: string | null = null, level: number = 0) => {
    const childFolders = folders?.filter(f => f.parentFolderId === parentId).sort(naturalSort) || [];
    
    return childFolders.map((folder) => {
      const isExpanded = expandedFolders.has(folder.id);
      const folderHasChildren = hasChildren(folder.id);
      
      return (
        <div key={folder.id}>
          <div
            className={`flex items-center gap-2 p-2 rounded-md transition-colors ${
              selectedFolderId === folder.id
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
            style={{ paddingLeft: `${level * 16 + 8}px` }}
            data-testid={`folder-item-${folder.id}`}
          >
            {/* Expand/Collapse chevron */}
            <div className="w-4 h-4 flex items-center justify-center">
              {folderHasChildren ? (
                isExpanded ? (
                  <ChevronDown 
                    className="h-4 w-4 cursor-pointer" 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFolder(folder.id);
                    }}
                    data-testid={`chevron-collapse-${folder.id}`}
                  />
                ) : (
                  <ChevronRight 
                    className="h-4 w-4 cursor-pointer" 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFolder(folder.id);
                    }}
                    data-testid={`chevron-expand-${folder.id}`}
                  />
                )
              ) : null}
            </div>
            
            <Folder className="h-5 w-5 cursor-pointer" onClick={() => setSelectedFolderId(folder.id)} />
            <span className="flex-1 truncate cursor-pointer" onClick={() => setSelectedFolderId(folder.id)}>{folder.name}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" data-testid={`button-folder-menu-${folder.id}`}>
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleOpenCreateFolderDialog(folder.id)} data-testid={`button-create-subfolder-${folder.id}`}>
                <FolderPlus className="h-4 w-4 mr-2" />
                Tạo folder con
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => handleEditFolderClick(folder, e)} data-testid={`button-edit-folder-${folder.id}`}>
                <Edit className="h-4 w-4 mr-2" />
                Đổi tên
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => handleMoveFolderClick(folder, e)} data-testid={`button-move-folder-${folder.id}`}>
                <Move className="h-4 w-4 mr-2" />
                Di chuyển
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={(e) => handleDeleteFolderClick(folder, e)} 
                className="text-destructive"
                data-testid={`button-delete-folder-${folder.id}`}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Xóa
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
          
          {/* Render children only if expanded */}
          {isExpanded && renderFolderTree(folder.id, level + 1)}
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate("/programs")} className="mb-4" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-3xl mb-2">{program?.name || "Chương trình"}</h1>
              {program?.description && (
                <p className="text-muted-foreground">{program.description}</p>
              )}
            </div>
            <div className="flex gap-3">
              <Dialog open={isCreateFolderOpen} onOpenChange={setIsCreateFolderOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" onClick={() => handleOpenCreateFolderDialog(null)} data-testid="button-create-folder">
                    <FolderPlus className="h-4 w-4 mr-2" />
                    Tạo Folder
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{parentFolderId ? "Tạo folder con" : "Tạo folder mới"}</DialogTitle>
                    <DialogDescription>{parentFolderId ? "Tạo folder con bên trong folder hiện tại" : "Tạo folder để tổ chức tài liệu"}</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="folder-name">Tên folder *</Label>
                      <Input
                        id="folder-name"
                        placeholder="VD: Bộ kết quả đánh giá, Tài liệu học tập..."
                        value={folderName}
                        onChange={(e) => setFolderName(e.target.value)}
                        data-testid="input-folder-name"
                      />
                    </div>
                    <Button onClick={handleCreateFolder} className="w-full" data-testid="button-submit-folder">
                      Tạo folder
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={isCreateDocumentOpen} onOpenChange={setIsCreateDocumentOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-purple-600 to-blue-600" disabled={!selectedFolderId} data-testid="button-create-document">
                    <FilePlus className="h-4 w-4 mr-2" />
                    Tạo Tài liệu
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Tạo tài liệu mới</DialogTitle>
                    <DialogDescription>Chọn cách tạo tài liệu của bạn</DialogDescription>
                  </DialogHeader>
                  
                  <Tabs value={createMode} onValueChange={(value) => setCreateMode(value as "auto" | "manual")} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="auto" data-testid="tab-auto-create">Tạo mới</TabsTrigger>
                      <TabsTrigger value="manual" data-testid="tab-manual-link">Gắn link</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="auto" className="space-y-4 mt-4">
                      <div className="text-sm text-muted-foreground mb-4">
                        Tự động tạo Google Doc/Sheet/Slide và liên kết vào hệ thống
                      </div>
                      <div>
                        <Label htmlFor="doc-name-auto">Tên tài liệu *</Label>
                        <Input
                          id="doc-name-auto"
                          placeholder="VD: Giáo án Bài 1, Slide Chương 2..."
                          value={documentName}
                          onChange={(e) => setDocumentName(e.target.value)}
                          data-testid="input-document-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="doc-type-auto">Loại tài liệu</Label>
                        <Select value={documentType} onValueChange={setDocumentType}>
                          <SelectTrigger id="doc-type-auto" data-testid="select-document-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="lesson_plan">Giáo án (Google Doc)</SelectItem>
                            <SelectItem value="slide">Slide (Google Slides)</SelectItem>
                            <SelectItem value="worksheet">Phiếu học tập (Google Sheet)</SelectItem>
                            <SelectItem value="ta">TA (Google Sheet)</SelectItem>
                            <SelectItem value="other">Khác (Google Doc)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button 
                        onClick={handleCreateDocument} 
                        className="w-full" 
                        data-testid="button-submit-document"
                        disabled={createGoogleFileMutation.isPending}
                      >
                        {createGoogleFileMutation.isPending ? "Đang tạo..." : "Tạo tài liệu Google"}
                      </Button>
                    </TabsContent>
                    
                    <TabsContent value="manual" className="space-y-4 mt-4">
                      <div className="text-sm text-muted-foreground mb-4">
                        Gắn link Google Doc/Sheet/Slide có sẵn vào hệ thống
                      </div>
                      <div>
                        <Label htmlFor="doc-name-manual">Tên tài liệu *</Label>
                        <Input
                          id="doc-name-manual"
                          placeholder="VD: Giáo án, Slide, Phiếu học tập..."
                          value={documentName}
                          onChange={(e) => setDocumentName(e.target.value)}
                          data-testid="input-document-name-manual"
                        />
                      </div>
                      <div>
                        <Label htmlFor="doc-type-manual">Loại tài liệu</Label>
                        <Select value={documentType} onValueChange={setDocumentType}>
                          <SelectTrigger id="doc-type-manual" data-testid="select-document-type-manual">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="lesson_plan">Giáo án</SelectItem>
                            <SelectItem value="slide">Slide</SelectItem>
                            <SelectItem value="worksheet">Phiếu học tập</SelectItem>
                            <SelectItem value="ta">TA</SelectItem>
                            <SelectItem value="other">Khác</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="doc-link">Link (tùy chọn)</Label>
                        <Input
                          id="doc-link"
                          placeholder="https://docs.google.com/..."
                          value={documentLink}
                          onChange={(e) => setDocumentLink(e.target.value)}
                          data-testid="input-document-link"
                        />
                      </div>
                      <Button 
                        onClick={handleCreateDocument} 
                        className="w-full" 
                        data-testid="button-submit-document-manual"
                        disabled={createDocumentMutation.isPending}
                      >
                        {createDocumentMutation.isPending ? "Đang lưu..." : "Lưu tài liệu"}
                      </Button>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>

              {/* Edit Folder Dialog */}
              <Dialog open={isEditFolderOpen} onOpenChange={setIsEditFolderOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Đổi tên folder</DialogTitle>
                    <DialogDescription>Cập nhật tên folder</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="edit-folder-name">Tên folder *</Label>
                      <Input
                        id="edit-folder-name"
                        placeholder="VD: Bộ kết quả đánh giá..."
                        value={folderName}
                        onChange={(e) => setFolderName(e.target.value)}
                        data-testid="input-edit-folder-name"
                      />
                    </div>
                    <Button onClick={handleUpdateFolder} className="w-full" data-testid="button-update-folder">
                      Cập nhật
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Edit Document Dialog */}
              <Dialog open={isEditDocumentOpen} onOpenChange={setIsEditDocumentOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Chỉnh sửa tài liệu</DialogTitle>
                    <DialogDescription>Cập nhật thông tin tài liệu</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="edit-doc-name">Tên tài liệu *</Label>
                      <Input
                        id="edit-doc-name"
                        placeholder="VD: Giáo án, Slide..."
                        value={documentName}
                        onChange={(e) => setDocumentName(e.target.value)}
                        data-testid="input-edit-document-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-doc-type">Loại tài liệu</Label>
                      <Select value={documentType} onValueChange={setDocumentType}>
                        <SelectTrigger id="edit-doc-type" data-testid="select-edit-document-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lesson_plan">Giáo án</SelectItem>
                          <SelectItem value="slide">Slide</SelectItem>
                          <SelectItem value="worksheet">Phiếu học tập</SelectItem>
                          <SelectItem value="ta">TA</SelectItem>
                          <SelectItem value="other">Khác</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="edit-doc-link">Link (tùy chọn)</Label>
                      <Input
                        id="edit-doc-link"
                        placeholder="https://..."
                        value={documentLink}
                        onChange={(e) => setDocumentLink(e.target.value)}
                        data-testid="input-edit-document-link"
                      />
                    </div>
                    <Button onClick={handleUpdateDocument} className="w-full" data-testid="button-update-document">
                      Cập nhật
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Folders sidebar */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Folders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {folders && folders.length > 0 ? (
                  renderFolderTree(null, 0)
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Chưa có folder nào
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Documents area */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">
                {selectedFolderId ? "Tài liệu" : "Chọn một folder để xem tài liệu"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedFolderId ? (
                (documents && documents.length > 0) || (lessonPlans && lessonPlans.length > 0) ? (
                  <div className="space-y-3">
                    {/* Render Documents */}
                    {documents
                      ?.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
                      .map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted transition-colors"
                        data-testid={`document-item-${doc.id}`}
                      >
                        <File className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {doc.type === "lesson_plan" && "Giáo án"}
                            {doc.type === "slide" && "Slide"}
                            {doc.type === "worksheet" && "Phiếu học tập"}
                            {doc.type === "ta" && "TA"}
                            {doc.type === "other" && "Khác"}
                          </p>
                        </div>
                        {doc.externalLink && (
                          <a
                            href={doc.externalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                            data-testid={`link-document-${doc.id}`}
                          >
                            Mở link
                          </a>
                        )}
                        <span className={`text-xs px-2 py-1 rounded ${
                          doc.status === "draft" ? "bg-yellow-100 text-yellow-800" :
                          doc.status === "in_review" ? "bg-blue-100 text-blue-800" :
                          "bg-green-100 text-green-800"
                        }`}>
                          {doc.status === "draft" && "Soạn mới"}
                          {doc.status === "in_review" && "Đang xem xét"}
                          {doc.status === "approved" && "Đã duyệt"}
                        </span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" data-testid={`button-document-menu-${doc.id}`}>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => handleEditDocumentClick(doc, e)} data-testid={`button-edit-document-${doc.id}`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Chỉnh sửa
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={(e) => handleDeleteDocumentClick(doc.id, e)} 
                              className="text-destructive"
                              data-testid={`button-delete-document-${doc.id}`}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ))}

                    {/* Render Lesson Plans */}
                    {lessonPlans
                      ?.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' }))
                      .map((plan) => (
                      <div
                        key={plan.id}
                        className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted transition-colors cursor-pointer"
                        onClick={() => navigate(`/lesson-plan/${plan.id}`)}
                        data-testid={`lesson-plan-item-${plan.id}`}
                      >
                        <BookOpen className="h-5 w-5 text-purple-600" />
                        <div className="flex-1">
                          <p className="font-medium">{plan.title}</p>
                          <p className="text-sm text-muted-foreground">
                            Giáo án AI • {plan.subject} • {plan.ageGroup}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded ${
                          plan.status === "completed" ? "bg-green-100 text-green-800" :
                          plan.status === "generating" ? "bg-blue-100 text-blue-800" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {plan.status === "completed" && "Hoàn thành"}
                          {plan.status === "generating" && "Đang tạo"}
                          {plan.status === "draft" && "Nháp"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <File className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Chưa có tài liệu nào trong folder này</p>
                  </div>
                )
              ) : (
                <div className="text-center py-12">
                  <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Chọn một folder bên trái để xem tài liệu</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Move Folder Dialog */}
      <Dialog open={isMoveFolderOpen} onOpenChange={setIsMoveFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Di chuyển folder</DialogTitle>
            <DialogDescription>
              Chọn vị trí mới cho folder "{movingFolder?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="target-parent">Folder đích</Label>
              <Select
                value={targetParentFolderId || "root"}
                onValueChange={(value) => setTargetParentFolderId(value === "root" ? null : value)}
              >
                <SelectTrigger data-testid="select-target-parent">
                  <SelectValue placeholder="Chọn folder đích" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="root">Cấp gốc (không có folder cha)</SelectItem>
                  {folders
                    ?.filter(f => f.id !== movingFolder?.id) // Exclude the folder being moved
                    ?.map(folder => (
                      <SelectItem key={folder.id} value={folder.id}>
                        {folder.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsMoveFolderOpen(false)} data-testid="button-cancel-move">
              Hủy
            </Button>
            <Button onClick={handleMoveFolder} data-testid="button-confirm-move">
              Di chuyển
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
