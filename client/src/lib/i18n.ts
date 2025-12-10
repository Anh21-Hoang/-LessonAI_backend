import { useState, useCallback, createContext, useContext, ReactNode } from "react";

type Language = "vi" | "en";

interface Translations {
  [key: string]: {
    vi: string;
    en: string;
  };
}

const translations: Translations = {
  // Header
  "header.title": {
    vi: "GiaoAnAI",
    en: "LessonAI"
  },
  "header.subtitle": {
    vi: "LYDINC",
    en: "LYDINC"
  },
  "header.help": {
    vi: "Trợ giúp",
    en: "Help"
  },

  // Navigation
  "nav.duration": {
    vi: "Thời lượng học tập", 
    en: "Learning Duration"
  },
  "nav.students": {
    vi: "Thông tin học sinh",
    en: "Student Information"
  },
  "nav.teacher": {
    vi: "Năng lực giáo viên",
    en: "Teacher Experience"
  },
  "nav.topic": {
    vi: "Chủ đề STEAM",
    en: "STEAM Topic"
  },
  "nav.space": {
    vi: "Không gian học tập",
    en: "Learning Space"
  },
  "nav.method": {
    vi: "Phương pháp dạy học",
    en: "Teaching Method"
  },
  "nav.activities": {
    vi: "Hoạt động học tập",
    en: "Learning Activities"
  },
  "nav.assessment": {
    vi: "Hoạt động đánh giá",
    en: "Assessment Activities"
  },

  // Buttons
  "button.next": {
    vi: "Tiếp theo",
    en: "Next"
  },
  "button.previous": {
    vi: "Quay lại", 
    en: "Previous"
  },
  "button.save": {
    vi: "Lưu nháp",
    en: "Save Draft"
  },
  "button.create": {
    vi: "Tạo giáo án",
    en: "Create Lesson Plan"
  },
  "button.download": {
    vi: "Tải xuống",
    en: "Download"
  },
  "button.share": {
    vi: "Chia sẻ",
    en: "Share"
  },

  // Status
  "status.generating": {
    vi: "Đang tạo nội dung...",
    en: "Generating content..."
  },
  "status.completed": {
    vi: "Hoàn thành",
    en: "Completed"
  },
  "status.error": {
    vi: "Có lỗi xảy ra", 
    en: "Error occurred"
  },
  "status.draft": {
    vi: "Nháp",
    en: "Draft"
  },

  // Forms
  "form.duration.title": {
    vi: "Cấu hình thời gian học tập",
    en: "Learning Duration Configuration"
  },
  "form.duration.description": {
    vi: "Thiết lập thời lượng cho từng buổi học và tổng thời gian chương trình STEAM",
    en: "Set duration for each session and total STEAM program time"
  },
  "form.students.title": {
    vi: "Thông tin học sinh",
    en: "Student Information"
  },
  "form.students.description": {
    vi: "Cung cấp thông tin chi tiết về học sinh để tạo nội dung phù hợp",
    en: "Provide detailed student information for appropriate content creation"
  },

  // AI Assistant
  "ai.title": {
    vi: "AI Assistant",
    en: "AI Assistant"
  },
  "ai.subtitle": {
    vi: "Hỗ trợ thiết kế giáo án",
    en: "Lesson Design Support"
  },
  "ai.tips.title": {
    vi: "Gợi ý cho bước này",
    en: "Tips for this step"
  },
  "ai.content.title": {
    vi: "Nội dung sẽ được tạo",
    en: "Content to be generated"
  },
  "ai.placeholder": {
    vi: "Hỏi AI Assistant...",
    en: "Ask AI Assistant..."
  },

  // Results
  "results.overview": {
    vi: "Tổng quan",
    en: "Overview"
  },
  "results.content": {
    vi: "Nội dung", 
    en: "Content"
  },
  "results.slides": {
    vi: "Slides",
    en: "Slides"
  },
  "results.avatar": {
    vi: "Avatar 3D",
    en: "3D Avatar"
  },

  // Common
  "common.loading": {
    vi: "Đang tải...",
    en: "Loading..."
  },
  "common.error": {
    vi: "Có lỗi xảy ra",
    en: "An error occurred"
  },
  "common.success": {
    vi: "Thành công",
    en: "Success"
  },
  "common.cancel": {
    vi: "Hủy",
    en: "Cancel"
  },
  "common.confirm": {
    vi: "Xác nhận", 
    en: "Confirm"
  }
};

interface I18nContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("vi");

  const t = useCallback((key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    return translation[language] || translation.vi || key;
  }, [language]);

  const value = {
    language,
    setLanguage,
    t,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

// Hook for easy translation
export function useTranslation() {
  const { t } = useI18n();
  return { t };
}

// Utility function for standalone usage
export function getTranslation(key: string, language: Language = "vi"): string {
  const translation = translations[key];
  if (!translation) {
    return key;
  }
  return translation[language] || translation.vi || key;
}

// Add new translation dynamically
export function addTranslation(key: string, vi: string, en: string) {
  translations[key] = { vi, en };
}

// Get all available languages
export function getAvailableLanguages(): Language[] {
  return ["vi", "en"];
}

// Format numbers according to locale
export function formatNumber(num: number, language: Language = "vi"): string {
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return new Intl.NumberFormat(locale).format(num);
}

// Format dates according to locale
export function formatDate(date: Date, language: Language = "vi"): string {
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
}

// Format time duration
export function formatDuration(minutes: number, language: Language = "vi"): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (language === "vi") {
    if (hours > 0) {
      return `${hours} giờ ${mins > 0 ? `${mins} phút` : ''}`.trim();
    }
    return `${mins} phút`;
  } else {
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`.trim();
    }
    return `${mins}m`;
  }
}

export default useI18n;
