import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LessonPlan, LessonPlanForm } from "@shared/schema";

interface UseLessonPlanOptions {
  id?: string;
  enabled?: boolean;
}

export function useLessonPlan({ id, enabled = true }: UseLessonPlanOptions = {}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch single lesson plan
  const lessonPlanQuery = useQuery<LessonPlan>({
    queryKey: ["/api/lesson-plans", id],
    enabled: enabled && !!id,
    refetchInterval: (data) => {
      // Auto-refetch while generating
      return data?.status === "generating" ? 3000 : false;
    },
  });

  // Fetch all lesson plans
  const lessonPlansQuery = useQuery<LessonPlan[]>({
    queryKey: ["/api/lesson-plans"],
    enabled: enabled && !id,
  });

  // Create lesson plan mutation
  const createMutation = useMutation({
    mutationFn: async (data: LessonPlanForm) => {
      const response = await apiRequest("POST", "/api/lesson-plans", data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/lesson-plans"] });
      toast({
        title: "Bắt đầu tạo giáo án",
        description: "AI đang xử lý yêu cầu của bạn...",
      });
    },
    onError: (error) => {
      toast({
        title: "Lỗi tạo giáo án",
        description: "Không thể tạo giáo án. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
  });

  // Update lesson plan mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<LessonPlanForm> }) => {
      const response = await apiRequest("PUT", `/api/lesson-plans/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lesson-plans"] });
      toast({
        title: "Cập nhật thành công",
        description: "Giáo án đã được cập nhật.",
      });
    },
    onError: () => {
      toast({
        title: "Lỗi cập nhật",
        description: "Không thể cập nhật giáo án. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
  });

  // Delete lesson plan mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/lesson-plans/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lesson-plans"] });
      toast({
        title: "Xóa thành công",
        description: "Giáo án đã được xóa.",
      });
    },
    onError: () => {
      toast({
        title: "Lỗi xóa",
        description: "Không thể xóa giáo án. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
  });

  // Download PDF functions
  const downloadPDF = useCallback(async (id: string, type: 'lesson-plan' | 'worksheets' | 'preparation') => {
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
      
      const fileName = type === 'lesson-plan' 
        ? 'giao-an'
        : type === 'worksheets'
        ? 'phieu-hoc-tap'
        : 'huong-dan-chuan-bi';
        
      a.download = `${fileName}-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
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
  }, [toast]);

  // Get generation progress
  const getProgress = useCallback((lessonPlan: LessonPlan) => {
    if (!lessonPlan) return 0;
    
    let progress = 0;
    if (lessonPlan.generatedContent) progress += 25;
    if (lessonPlan.worksheets) progress += 25;
    if (lessonPlan.slides) progress += 25;
    if (lessonPlan.avatarScript) progress += 25;
    
    return progress;
  }, []);

  // Check if content is ready for export
  const isContentReady = useCallback((lessonPlan: LessonPlan) => {
    return lessonPlan?.status === "completed" && 
           lessonPlan.generatedContent && 
           lessonPlan.worksheets && 
           lessonPlan.slides;
  }, []);

  return {
    // Data
    lessonPlan: lessonPlanQuery.data,
    lessonPlans: lessonPlansQuery.data,
    
    // Loading states
    isLoading: lessonPlanQuery.isLoading || lessonPlansQuery.isLoading,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    
    // Error states
    error: lessonPlanQuery.error || lessonPlansQuery.error,
    
    // Actions
    create: createMutation.mutate,
    update: updateMutation.mutate,
    delete: deleteMutation.mutate,
    downloadPDF,
    
    // Utilities
    getProgress,
    isContentReady,
    
    // Refetch
    refetch: lessonPlanQuery.refetch,
  };
}

export default useLessonPlan;
