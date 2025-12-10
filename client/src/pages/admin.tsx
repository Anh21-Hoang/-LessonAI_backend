import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Header from "@/components/layout/header";
import { Settings, Save, Plus, Edit, Trash2, Eye, BookOpen, Globe, Brain, Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export default function AdminPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("content");
  const [, navigate] = useLocation();

  // Check if user is admin
  const { data: currentUser, isLoading } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  useEffect(() => {
    if (!isLoading && currentUser && !currentUser.isAdmin) {
      toast({
        title: "Không có quyền truy cập",
        description: "Bạn không có quyền truy cập vào trang quản trị.",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [currentUser, isLoading, navigate, toast]);

  // Show loading state while checking permissions
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  // Don't render admin UI for non-admin users
  if (!currentUser?.isAdmin) {
    return null;
  }

  // Dữ liệu mẫu cho các lựa chọn có thể chỉnh sửa
  const [subjects, setSubjects] = useState([
    { id: "science", name: "Khoa học (Science)", description: "Môn khoa học tự nhiên" },
    { id: "technology", name: "Công nghệ (Technology)", description: "Môn công nghệ thông tin" },
    { id: "engineering", name: "Kỹ thuật (Engineering)", description: "Môn kỹ thuật và thiết kế" },
    { id: "arts", name: "Nghệ thuật (Arts)", description: "Môn nghệ thuật và sáng tạo" },
    { id: "mathematics", name: "Toán học (Mathematics)", description: "Môn toán học ứng dụng" },
    { id: "steam_integrated", name: "STEAM tích hợp", description: "Chương trình STEAM tổng hợp" }
  ]);

  const [ageGroups, setAgeGroups] = useState([
    { id: "3-5", name: "3-5 tuổi", description: "Mầm non" },
    { id: "6-8", name: "6-8 tuổi", description: "Tiểu học thấp" },
    { id: "9-11", name: "9-11 tuổi", description: "Tiểu học cao" },
    { id: "12-14", name: "12-14 tuổi", description: "Trung học cơ sở" },
    { id: "15-18", name: "15-18 tuổi", description: "Trung học phổ thông" }
  ]);

  const [steamTopics, setSteamTopics] = useState([
    { id: "robotics", name: "Robot và tự động hóa", description: "Học về robot, cảm biến và lập trình" },
    { id: "environment", name: "Môi trường và bền vững", description: "Nghiên cứu môi trường và giải pháp xanh" },
    { id: "space", name: "Vũ trụ và hàng không", description: "Khám phá vũ trụ và công nghệ hàng không" },
    { id: "biotechnology", name: "Công nghệ sinh học", description: "Ứng dụng công nghệ trong sinh học" },
    { id: "smart_city", name: "Thành phố thông minh", description: "Thiết kế và quy hoạch đô thị thông minh" }
  ]);

  const [editingItem, setEditingItem] = useState(null);

  // Chương trình học
  const [curriculums, setCurriculums] = useState([
    {
      id: "steam_elementary_full",
      name: "Chương trình STEAM Tiểu học",
      description: "Chương trình học STEAM hoàn chỉnh cho học sinh tiểu học (6-11 tuổi)",
      duration: "1 năm học",
      modules: [
        {
          id: "module_1",
          title: "Module 1: Khám phá thế giới tự nhiên",
          duration: "8 tuần",
          objectives: "Giúp học sinh hiểu về môi trường xung quanh và các hiện tượng tự nhiên",
          lessons: [
            { id: "lesson_1", title: "Bài 1: Khám phá nước", duration: "2 tiết", description: "Tìm hiểu tính chất và ứng dụng của nước" },
            { id: "lesson_2", title: "Bài 2: Ánh sáng và màu sắc", duration: "2 tiết", description: "Nghiên cứu về ánh sáng và phổ màu" },
            { id: "lesson_3", title: "Bài 3: Âm thanh xung quanh", duration: "2 tiết", description: "Khám phá về sóng âm và tần số" }
          ]
        },
        {
          id: "module_2", 
          title: "Module 2: Công nghệ trong cuộc sống",
          duration: "10 tuần",
          objectives: "Hiểu về vai trò của công nghệ và cách ứng dụng vào đời sống",
          lessons: [
            { id: "lesson_4", title: "Bài 4: Robot đơn giản", duration: "3 tiết", description: "Xây dựng và lập trình robot cơ bản" },
            { id: "lesson_5", title: "Bài 5: Ứng dụng di động", duration: "2 tiết", description: "Thiết kế giao diện ứng dụng đơn giản" }
          ]
        }
      ]
    },
    {
      id: "steam_middle_full",
      name: "Chương trình STEAM THCS", 
      description: "Chương trình học STEAM cho học sinh trung học cơ sở (12-15 tuổi)",
      duration: "1 năm học",
      modules: [
        {
          id: "module_advanced_1",
          title: "Module 1: Khoa học và Kỹ thuật",
          duration: "12 tuần", 
          objectives: "Nâng cao kỹ năng khoa học và kỹ thuật thông qua các dự án thực tế",
          lessons: [
            { id: "lesson_adv_1", title: "Bài 1: Năng lượng tái tạo", duration: "4 tiết", description: "Nghiên cứu và chế tạo mô hình năng lượng mặt trời" },
            { id: "lesson_adv_2", title: "Bài 2: Thành phố thông minh", duration: "6 tiết", description: "Thiết kế mô hình thành phố thông minh với IoT" }
          ]
        }
      ]
    }
  ]);

  // Template giáo án mẫu
  const [lessonTemplates, setLessonTemplates] = useState([
    {
      id: "elementary_steam",
      name: "Template STEAM Tiểu học",
      description: "Mẫu giáo án cho học sinh tiểu học",
      sessions: [
        {
          session: 1,
          title: "Khám phá và làm quen",
          activities: [
            { 
              time: "10 phút", 
              activity: "Giới thiệu chủ đề và mục tiêu", 
              type: "introduction",
              objective: "Học sinh hiểu được mục tiêu bài học và tạo hứng thú tham gia",
              detailedContent: "1. Chào hỏi và điểm danh\n2. Giới thiệu chủ đề bài học bằng câu hỏi mở\n3. Trình bày mục tiêu học tập\n4. Tạo không khí học tập tích cực",
              assessment: "Quan sát sự tham gia và phản hồi của học sinh",
              notes: "Chuẩn bị slide giới thiệu, câu hỏi kích thích tư duy"
            },
            { 
              time: "20 phút", 
              activity: "Hoạt động khám phá ban đầu", 
              type: "exploration",
              objective: "Học sinh khám phá và thu thập thông tin cơ bản về chủ đề",
              detailedContent: "1. Chia nhóm 4-5 học sinh\n2. Phát tài liệu khám phá\n3. Hướng dẫn cách quan sát và ghi chép\n4. Học sinh thực hiện khám phá",
              assessment: "Đánh giá qua sản phẩm khám phá và thái độ làm việc nhóm",
              notes: "Chuẩn bị tài liệu khám phá, bảng ghi chép cho từng nhóm"
            },
            { 
              time: "15 phút", 
              activity: "Thảo luận và chia sẻ", 
              type: "discussion",
              objective: "Học sinh chia sẻ kết quả khám phá và rút ra nhận xét",
              detailedContent: "1. Các nhóm trình bày kết quả\n2. Thảo luận chung về phát hiện\n3. Giáo viên tổng kết và làm rõ\n4. Liên hệ với kiến thức đã học",
              assessment: "Đánh giá khả năng trình bày và tư duy phản biện",
              notes: "Chuẩn bị câu hỏi gợi ý để hướng dẫn thảo luận"
            }
          ]
        },
        {
          session: 2,
          title: "Thiết kế và lập kế hoạch",
          activities: [
            { 
              time: "15 phút", 
              activity: "Ôn tập kiến thức cũ", 
              type: "review",
              objective: "Củng cố kiến thức đã học ở buổi trước",
              detailedContent: "1. Hỏi đáp về bài cũ\n2. Kiểm tra bài tập về nhà\n3. Liên hệ với bài mới",
              assessment: "Đánh giá qua câu trả lời và bài tập",
              notes: "Chuẩn bị câu hỏi ôn tập"
            },
            { 
              time: "25 phút", 
              activity: "Thiết kế giải pháp", 
              type: "design",
              objective: "Học sinh áp dụng kiến thức để thiết kế giải pháp cụ thể",
              detailedContent: "1. Phân tích vấn đề\n2. Brainstorming ý tưởng\n3. Lựa chọn giải pháp tối ưu\n4. Thiết kế chi tiết",
              assessment: "Đánh giá tính sáng tạo và tính khả thi của giải pháp",
              notes: "Chuẩn bị vật liệu thiết kế, giấy, bút màu"
            },
            { 
              time: "5 phút", 
              activity: "Trình bày ý tưởng", 
              type: "presentation",
              objective: "Học sinh thuyết trình ý tưởng một cách rõ ràng và thuyết phục",
              detailedContent: "1. Chuẩn bị bài thuyết trình\n2. Trình bày trước lớp\n3. Nhận góp ý từ bạn bè",
              assessment: "Đánh giá kỹ năng thuyết trình và nội dung ý tưởng",
              notes: "Khuyến khích học sinh tự tin thể hiện"
            }
          ]
        }
      ]
    },
    {
      id: "middle_school_steam",
      name: "Template STEAM THCS",
      description: "Mẫu giáo án cho học sinh trung học cơ sở",
      sessions: [
        {
          session: 1,
          title: "Nghiên cứu vấn đề",
          activities: [
            { time: "10 phút", activity: "Đặt vấn đề và mục tiêu", type: "introduction" },
            { time: "30 phút", activity: "Nghiên cứu và phân tích", type: "research" },
            { time: "5 phút", activity: "Tổng kết và giao bài tập", type: "conclusion" }
          ]
        }
      ]
    }
  ]);

  const handleSave = (category: string, item: any) => {
    if (category === "subjects") {
      if (editingItem) {
        setSubjects(subjects.map(s => s.id === item.id ? item : s));
      } else {
        setSubjects([...subjects, { ...item, id: Date.now().toString() }]);
      }
    } else if (category === "ageGroups") {
      if (editingItem) {
        setAgeGroups(ageGroups.map(a => a.id === item.id ? item : a));
      } else {
        setAgeGroups([...ageGroups, { ...item, id: Date.now().toString() }]);
      }
    } else if (category === "steamTopics") {
      if (editingItem) {
        setSteamTopics(steamTopics.map(t => t.id === item.id ? item : t));
      } else {
        setSteamTopics([...steamTopics, { ...item, id: Date.now().toString() }]);
      }
    }

    setEditingItem(null);
    toast({
      title: "Đã lưu thành công",
      description: "Nội dung đã được cập nhật."
    });
  };

  const handleDelete = (category: string, id: string) => {
    if (category === "subjects") {
      setSubjects(subjects.filter(s => s.id !== id));
    } else if (category === "ageGroups") {
      setAgeGroups(ageGroups.filter(a => a.id !== id));
    } else if (category === "steamTopics") {
      setSteamTopics(steamTopics.filter(t => t.id !== id));
    }

    toast({
      title: "Đã xóa thành công",
      description: "Mục đã được xóa khỏi danh sách."
    });
  };

  const CurriculumEditor = () => {
    const [selectedCurriculum, setSelectedCurriculum] = useState(null);
    const [selectedModule, setSelectedModule] = useState(null);
    const [editingLesson, setEditingLesson] = useState(null);

    const addModule = (curriculumId: string) => {
      const curriculum = curriculums.find(c => c.id === curriculumId);
      if (curriculum) {
        const newModule = {
          id: `module_${Date.now()}`,
          title: `Module ${curriculum.modules.length + 1}: Module mới`,
          duration: "4 tuần",
          objectives: "Mục tiêu học tập của module",
          lessons: []
        };
        
        const updatedCurriculums = curriculums.map(c => 
          c.id === curriculumId 
            ? { ...c, modules: [...c.modules, newModule] }
            : c
        );
        setCurriculums(updatedCurriculums);
      }
    };

    const addLesson = (curriculumId: string, moduleId: string) => {
      const updatedCurriculums = curriculums.map(curriculum => {
        if (curriculum.id === curriculumId) {
          const updatedModules = curriculum.modules.map(module => {
            if (module.id === moduleId) {
              const newLesson = {
                id: `lesson_${Date.now()}`,
                title: `Bài ${module.lessons.length + 1}: Bài học mới`,
                duration: "2 tiết",
                description: "Mô tả nội dung bài học"
              };
              return { ...module, lessons: [...module.lessons, newLesson] };
            }
            return module;
          });
          return { ...curriculum, modules: updatedModules };
        }
        return curriculum;
      });
      setCurriculums(updatedCurriculums);
    };

    const updateModuleField = (curriculumId: string, moduleId: string, field: string, value: string) => {
      const updatedCurriculums = curriculums.map(curriculum => {
        if (curriculum.id === curriculumId) {
          const updatedModules = curriculum.modules.map(module => {
            if (module.id === moduleId) {
              return { ...module, [field]: value };
            }
            return module;
          });
          return { ...curriculum, modules: updatedModules };
        }
        return curriculum;
      });
      setCurriculums(updatedCurriculums);
    };

    const updateLessonField = (curriculumId: string, moduleId: string, lessonId: string, field: string, value: string) => {
      const updatedCurriculums = curriculums.map(curriculum => {
        if (curriculum.id === curriculumId) {
          const updatedModules = curriculum.modules.map(module => {
            if (module.id === moduleId) {
              const updatedLessons = module.lessons.map(lesson => {
                if (lesson.id === lessonId) {
                  return { ...lesson, [field]: value };
                }
                return lesson;
              });
              return { ...module, lessons: updatedLessons };
            }
            return module;
          });
          return { ...curriculum, modules: updatedModules };
        }
        return curriculum;
      });
      setCurriculums(updatedCurriculums);
    };

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Quản lý Chương trình học
            </CardTitle>
            <CardDescription>
              Tạo và chỉnh sửa toàn bộ chương trình học STEAM với modules và bài học chi tiết
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Danh sách chương trình */}
              <div className="space-y-4">
                <h4 className="font-medium">Chương trình học</h4>
                {curriculums.map((curriculum) => (
                  <Card 
                    key={curriculum.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedCurriculum?.id === curriculum.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => {
                      setSelectedCurriculum(curriculum);
                      setSelectedModule(null);
                    }}
                  >
                    <CardContent className="p-4">
                      <h5 className="font-medium">{curriculum.name}</h5>
                      <p className="text-sm text-muted-foreground">{curriculum.description}</p>
                      <div className="text-xs text-muted-foreground mt-2 space-y-1">
                        <p>Thời lượng: {curriculum.duration}</p>
                        <p>{curriculum.modules.length} modules</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Danh sách modules */}
              {selectedCurriculum && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Modules</h4>
                    <Button
                      onClick={() => addModule(selectedCurriculum.id)}
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm Module
                    </Button>
                  </div>
                  {selectedCurriculum.modules.map((module) => (
                    <Card 
                      key={module.id}
                      className={`cursor-pointer transition-colors ${
                        selectedModule?.id === module.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedModule(module)}
                    >
                      <CardContent className="p-4">
                        <h5 className="font-medium text-sm">{module.title}</h5>
                        <p className="text-xs text-muted-foreground">{module.duration}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {module.lessons.length} bài học
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Chi tiết module */}
              {selectedModule && (
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Chi tiết Module</h4>
                    <Button
                      onClick={() => addLesson(selectedCurriculum.id, selectedModule.id)}
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm bài học
                    </Button>
                  </div>

                  <Card>
                    <CardHeader>
                      <Input
                        value={selectedModule.title}
                        onChange={(e) => updateModuleField(selectedCurriculum.id, selectedModule.id, 'title', e.target.value)}
                        className="font-medium"
                        placeholder="Tiêu đề module"
                      />
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Thời lượng</label>
                        <Input
                          value={selectedModule.duration}
                          onChange={(e) => updateModuleField(selectedCurriculum.id, selectedModule.id, 'duration', e.target.value)}
                          placeholder="Thời lượng module"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Mục tiêu học tập</label>
                        <Textarea
                          value={selectedModule.objectives}
                          onChange={(e) => updateModuleField(selectedCurriculum.id, selectedModule.id, 'objectives', e.target.value)}
                          placeholder="Mục tiêu học tập của module"
                          rows={3}
                        />
                      </div>

                      <div className="space-y-3">
                        <h5 className="font-medium">Danh sách bài học</h5>
                        {selectedModule.lessons.map((lesson) => (
                          <Card key={lesson.id} className="p-4">
                            <div className="space-y-3">
                              <Input
                                value={lesson.title}
                                onChange={(e) => updateLessonField(selectedCurriculum.id, selectedModule.id, lesson.id, 'title', e.target.value)}
                                placeholder="Tiêu đề bài học"
                                className="font-medium"
                              />
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <label className="text-xs text-muted-foreground">Thời lượng</label>
                                  <Input
                                    value={lesson.duration}
                                    onChange={(e) => updateLessonField(selectedCurriculum.id, selectedModule.id, lesson.id, 'duration', e.target.value)}
                                    placeholder="Thời lượng bài học"
                                  />
                                </div>
                                <div className="flex items-end">
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => {
                                      const updatedCurriculums = curriculums.map(curriculum => {
                                        if (curriculum.id === selectedCurriculum.id) {
                                          const updatedModules = curriculum.modules.map(module => {
                                            if (module.id === selectedModule.id) {
                                              const updatedLessons = module.lessons.filter(l => l.id !== lesson.id);
                                              return { ...module, lessons: updatedLessons };
                                            }
                                            return module;
                                          });
                                          return { ...curriculum, modules: updatedModules };
                                        }
                                        return curriculum;
                                      });
                                      setCurriculums(updatedCurriculums);
                                      setSelectedModule(updatedCurriculums.find(c => c.id === selectedCurriculum.id)?.modules.find(m => m.id === selectedModule.id));
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground">Mô tả nội dung</label>
                                <Textarea
                                  value={lesson.description}
                                  onChange={(e) => updateLessonField(selectedCurriculum.id, selectedModule.id, lesson.id, 'description', e.target.value)}
                                  placeholder="Mô tả chi tiết nội dung bài học"
                                  rows={2}
                                />
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Preview chương trình */}
        <Card>
          <CardHeader>
            <CardTitle>Preview Chương trình học</CardTitle>
            <CardDescription>
              Xem trước toàn bộ cấu trúc chương trình học
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedCurriculum && (
              <div className="border rounded-lg p-4 bg-muted/50">
                <div className="mb-4">
                  <h4 className="font-medium text-lg">{selectedCurriculum.name}</h4>
                  <p className="text-sm text-muted-foreground">{selectedCurriculum.description}</p>
                  <p className="text-sm font-medium mt-2">Thời lượng: {selectedCurriculum.duration}</p>
                </div>
                
                <div className="space-y-4">
                  {selectedCurriculum.modules.map((module, moduleIndex) => (
                    <div key={module.id} className="border rounded-lg p-4 bg-background">
                      <div className="mb-3">
                        <h5 className="font-medium">{module.title}</h5>
                        <p className="text-sm text-muted-foreground">Thời lượng: {module.duration}</p>
                        <p className="text-sm mt-1">{module.objectives}</p>
                      </div>
                      
                      <div className="space-y-2">
                        <h6 className="text-sm font-medium">Danh sách bài học:</h6>
                        {module.lessons.map((lesson, lessonIndex) => (
                          <div key={lesson.id} className="flex items-start gap-3 text-sm border-l-2 border-primary pl-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{lesson.title}</span>
                                  <span className="text-xs bg-secondary px-2 py-1 rounded">
                                    {lesson.duration}
                                  </span>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setActiveTab("templates")}
                                  className="text-xs"
                                >
                                  <Edit className="h-3 w-3 mr-1" />
                                  Chỉnh sửa template
                                </Button>
                              </div>
                              <p className="text-muted-foreground text-xs mt-1">{lesson.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const TemplateEditor = () => {
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [editingSession, setEditingSession] = useState(null);

    const addSession = (templateId: string) => {
      const template = lessonTemplates.find(t => t.id === templateId);
      if (template) {
        const newSession = {
          session: template.sessions.length + 1,
          title: `Buổi ${template.sessions.length + 1}`,
          activities: [
            { time: "10 phút", activity: "Hoạt động mới", type: "introduction" }
          ]
        };
        
        const updatedTemplates = lessonTemplates.map(t => 
          t.id === templateId 
            ? { ...t, sessions: [...t.sessions, newSession] }
            : t
        );
        setLessonTemplates(updatedTemplates);
      }
    };

    const updateActivity = (templateId: string, sessionIndex: number, activityIndex: number, field: string, value: string) => {
      const updatedTemplates = lessonTemplates.map(template => {
        if (template.id === templateId) {
          const updatedSessions = template.sessions.map((session, sIndex) => {
            if (sIndex === sessionIndex) {
              const updatedActivities = session.activities.map((activity, aIndex) => {
                if (aIndex === activityIndex) {
                  return { ...activity, [field]: value };
                }
                return activity;
              });
              return { ...session, activities: updatedActivities };
            }
            return session;
          });
          return { ...template, sessions: updatedSessions };
        }
        return template;
      });
      setLessonTemplates(updatedTemplates);
    };

    const addActivity = (templateId: string, sessionIndex: number) => {
      const updatedTemplates = lessonTemplates.map(template => {
        if (template.id === templateId) {
          const updatedSessions = template.sessions.map((session, sIndex) => {
            if (sIndex === sessionIndex) {
              const newActivity = { time: "10 phút", activity: "Hoạt động mới", type: "activity" };
              return { ...session, activities: [...session.activities, newActivity] };
            }
            return session;
          });
          return { ...template, sessions: updatedSessions };
        }
        return template;
      });
      setLessonTemplates(updatedTemplates);
    };

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Quản lý Template Giáo án
            </CardTitle>
            <CardDescription>
              Chỉnh sửa cấu trúc và nội dung của các mẫu giáo án chi tiết
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Danh sách template */}
              <div className="space-y-4">
                <h4 className="font-medium">Danh sách Template</h4>
                {lessonTemplates.map((template) => (
                  <Card 
                    key={template.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <CardContent className="p-4">
                      <h5 className="font-medium">{template.name}</h5>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {template.sessions.length} buổi học
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Chi tiết template */}
              {selectedTemplate && (
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{selectedTemplate.name}</h4>
                    <Button
                      onClick={() => addSession(selectedTemplate.id)}
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm buổi học
                    </Button>
                  </div>

                  {selectedTemplate.sessions.map((session, sessionIndex) => (
                    <Card key={sessionIndex}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="font-medium">Buổi {session.session}</h5>
                            <Input
                              value={session.title}
                              onChange={(e) => {
                                const updatedTemplates = lessonTemplates.map(template => {
                                  if (template.id === selectedTemplate.id) {
                                    const updatedSessions = template.sessions.map((s, sIndex) => {
                                      if (sIndex === sessionIndex) {
                                        return { ...s, title: e.target.value };
                                      }
                                      return s;
                                    });
                                    return { ...template, sessions: updatedSessions };
                                  }
                                  return template;
                                });
                                setLessonTemplates(updatedTemplates);
                                setSelectedTemplate(updatedTemplates.find(t => t.id === selectedTemplate.id));
                              }}
                              className="mt-1 font-normal"
                              placeholder="Tiêu đề buổi học"
                            />
                          </div>
                          <Button
                            onClick={() => addActivity(selectedTemplate.id, sessionIndex)}
                            size="sm"
                            variant="outline"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Thêm hoạt động
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {session.activities.map((activity, activityIndex) => (
                          <Card key={activityIndex} className="p-4">
                            <div className="space-y-3">
                              {/* Hàng đầu: Thời gian, Hoạt động, Loại, Nút xóa */}
                              <div className="grid grid-cols-12 gap-2 items-center">
                                <div className="col-span-2">
                                  <Label className="text-xs">Thời gian</Label>
                                  <Input
                                    value={activity.time}
                                    onChange={(e) => updateActivity(selectedTemplate.id, sessionIndex, activityIndex, 'time', e.target.value)}
                                    placeholder="Thời gian"
                                    className="text-sm"
                                  />
                                </div>
                                <div className="col-span-6">
                                  <Label className="text-xs">Tên hoạt động</Label>
                                  <Input
                                    value={activity.activity}
                                    onChange={(e) => updateActivity(selectedTemplate.id, sessionIndex, activityIndex, 'activity', e.target.value)}
                                    placeholder="Tên hoạt động"
                                    className="text-sm"
                                  />
                                </div>
                                <div className="col-span-3">
                                  <Label className="text-xs">Loại hoạt động</Label>
                                  <Select
                                    value={activity.type}
                                    onValueChange={(value) => updateActivity(selectedTemplate.id, sessionIndex, activityIndex, 'type', value)}
                                  >
                                    <SelectTrigger className="text-sm">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="introduction">Giới thiệu</SelectItem>
                                      <SelectItem value="exploration">Khám phá</SelectItem>
                                      <SelectItem value="activity">Hoạt động</SelectItem>
                                      <SelectItem value="discussion">Thảo luận</SelectItem>
                                      <SelectItem value="design">Thiết kế</SelectItem>
                                      <SelectItem value="research">Nghiên cứu</SelectItem>
                                      <SelectItem value="presentation">Trình bày</SelectItem>
                                      <SelectItem value="review">Ôn tập</SelectItem>
                                      <SelectItem value="conclusion">Kết luận</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="col-span-1">
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => {
                                      const updatedTemplates = lessonTemplates.map(template => {
                                        if (template.id === selectedTemplate.id) {
                                          const updatedSessions = template.sessions.map((s, sIndex) => {
                                            if (sIndex === sessionIndex) {
                                              const updatedActivities = s.activities.filter((_, aIndex) => aIndex !== activityIndex);
                                              return { ...s, activities: updatedActivities };
                                            }
                                            return s;
                                          });
                                          return { ...template, sessions: updatedSessions };
                                        }
                                        return template;
                                      });
                                      setLessonTemplates(updatedTemplates);
                                      setSelectedTemplate(updatedTemplates.find(t => t.id === selectedTemplate.id));
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>

                              {/* Hàng thứ hai: Mục tiêu */}
                              <div>
                                <Label className="text-xs">Mục tiêu cụ thể</Label>
                                <Textarea
                                  value={activity.objective || ''}
                                  onChange={(e) => updateActivity(selectedTemplate.id, sessionIndex, activityIndex, 'objective', e.target.value)}
                                  placeholder="Mục tiêu học tập cụ thể của hoạt động này..."
                                  rows={2}
                                  className="text-sm"
                                />
                              </div>

                              {/* Hàng thứ ba: Nội dung chi tiết */}
                              <div>
                                <Label className="text-xs">Nội dung chi tiết</Label>
                                <Textarea
                                  value={activity.detailedContent || ''}
                                  onChange={(e) => updateActivity(selectedTemplate.id, sessionIndex, activityIndex, 'detailedContent', e.target.value)}
                                  placeholder="Mô tả chi tiết các bước thực hiện, tài liệu cần thiết, cách tổ chức..."
                                  rows={3}
                                  className="text-sm"
                                />
                              </div>

                              {/* Hàng thứ tư: Đánh giá và Ghi chú */}
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <Label className="text-xs">Phương pháp đánh giá</Label>
                                  <Textarea
                                    value={activity.assessment || ''}
                                    onChange={(e) => updateActivity(selectedTemplate.id, sessionIndex, activityIndex, 'assessment', e.target.value)}
                                    placeholder="Cách đánh giá kết quả học tập..."
                                    rows={2}
                                    className="text-sm"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Ghi chú</Label>
                                  <Textarea
                                    value={activity.notes || ''}
                                    onChange={(e) => updateActivity(selectedTemplate.id, sessionIndex, activityIndex, 'notes', e.target.value)}
                                    placeholder="Lưu ý đặc biệt, vật dụng cần chuẩn bị..."
                                    rows={2}
                                    className="text-sm"
                                  />
                                </div>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preview Template</CardTitle>
            <CardDescription>
              Xem trước template giáo án đã chỉnh sửa
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedTemplate && (
              <div className="border rounded-lg p-4 bg-muted/50">
                <h4 className="font-medium mb-4">{selectedTemplate.name}</h4>
                <div className="space-y-4">
                  {selectedTemplate.sessions.map((session, index) => (
                    <div key={index} className="border rounded-lg p-3 bg-background">
                      <h5 className="font-medium mb-2">Buổi {session.session}: {session.title}</h5>
                      <div className="space-y-2">
                        {session.activities.map((activity, actIndex) => (
                          <div key={actIndex} className="flex items-center gap-3 text-sm">
                            <span className="font-medium text-primary">{activity.time}</span>
                            <span>{activity.activity}</span>
                            <span className="text-xs bg-secondary px-2 py-1 rounded">
                              {activity.type}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const ContentEditor = ({ items, category, title, onSave, onDelete }: any) => {
    const [newItem, setNewItem] = useState({ name: "", description: "" });

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            {title}
          </CardTitle>
          <CardDescription>
            Quản lý danh sách {title.toLowerCase()} trong hệ thống
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Form thêm mới */}
          <div className="border rounded-lg p-4 bg-muted/50">
            <h4 className="font-medium mb-3">Thêm mới</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Tên hiển thị</Label>
                <Input
                  id="name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="Nhập tên..."
                />
              </div>
              <div>
                <Label htmlFor="description">Mô tả</Label>
                <Input
                  id="description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Nhập mô tả..."
                />
              </div>
            </div>
            <Button 
              onClick={() => {
                onSave(category, newItem);
                setNewItem({ name: "", description: "" });
              }}
              className="mt-3"
              disabled={!newItem.name}
            >
              <Plus className="h-4 w-4 mr-2" />
              Thêm mới
            </Button>
          </div>

          {/* Danh sách hiện có */}
          <div className="space-y-2">
            <h4 className="font-medium">Danh sách hiện có</h4>
            {items.map((item: any) => (
              <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <h5 className="font-medium">{item.name}</h5>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingItem(item)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(category, item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-3xl mb-2">Quản lý nội dung hệ thống</h1>
              <p className="text-muted-foreground">
                Chỉnh sửa và quản lý các tùy chọn trong form tạo giáo án
              </p>
            </div>
            <div className="flex gap-3">
              <Button asChild className="bg-purple-600 hover:bg-purple-700" data-testid="button-prompts-admin">
                <Link href="/admin/prompts">
                  <Brain className="h-4 w-4 mr-2" />
                  Quản lý AI Prompts
                </Link>
              </Button>
              <Button asChild className="bg-orange-600 hover:bg-orange-700" data-testid="button-api-keys-admin">
                <Link href="/admin/api-keys">
                  <Key className="h-4 w-4 mr-2" />
                  API Keys
                </Link>
              </Button>
              <Button asChild className="bg-green-600 hover:bg-green-700" data-testid="button-materials-admin">
                <Link href="/admin/reference-materials">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Tài liệu tham khảo
                </Link>
              </Button>
              <Button asChild className="bg-blue-600 hover:bg-blue-700" data-testid="button-website-admin">
                <Link href="/admin/website">
                  <Globe className="h-4 w-4 mr-2" />
                  Quản trị Website
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="content">Nội dung</TabsTrigger>
            <TabsTrigger value="subjects">Môn học</TabsTrigger>
            <TabsTrigger value="ages">Độ tuổi</TabsTrigger>
            <TabsTrigger value="topics">Chủ đề STEAM</TabsTrigger>
            <TabsTrigger value="templates">Template giáo án</TabsTrigger>
            <TabsTrigger value="curriculum">Chương trình học</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cài đặt chung</CardTitle>
                <CardDescription>
                  Cấu hình các thông số chung của hệ thống
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="app-name">Tên ứng dụng</Label>
                    <Input id="app-name" defaultValue="GiaoAnAI" />
                  </div>
                  <div>
                    <Label htmlFor="company">Công ty</Label>
                    <Input id="company" defaultValue="LYDINC" />
                  </div>
                  <div>
                    <Label htmlFor="ai-model">Mô hình AI</Label>
                    <Select defaultValue="gpt-5">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-5">GPT-5</SelectItem>
                        <SelectItem value="gpt-4">GPT-4</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="max-sessions">Số buổi học tối đa</Label>
                    <Input id="max-sessions" type="number" defaultValue="50" />
                  </div>
                </div>
                <Button>
                  <Save className="h-4 w-4 mr-2" />
                  Lưu cài đặt
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subjects">
            <ContentEditor
              items={subjects}
              category="subjects"
              title="Môn học"
              onSave={handleSave}
              onDelete={handleDelete}
            />
          </TabsContent>

          <TabsContent value="ages">
            <ContentEditor
              items={ageGroups}
              category="ageGroups"
              title="Độ tuổi học sinh"
              onSave={handleSave}
              onDelete={handleDelete}
            />
          </TabsContent>

          <TabsContent value="topics">
            <ContentEditor
              items={steamTopics}
              category="steamTopics"
              title="Chủ đề STEAM"
              onSave={handleSave}
              onDelete={handleDelete}
            />
          </TabsContent>

          <TabsContent value="templates">
            <TemplateEditor />
          </TabsContent>

          <TabsContent value="curriculum">
            <CurriculumEditor />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}