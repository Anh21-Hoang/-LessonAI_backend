import OpenAI from "openai";
import { storage } from "../storage";
import type { DataSourceConfig } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || (() => { throw new Error('OpenAI API key not configured') })()
});

export interface LessonPlanRequest {
  title: string;
  subject: string;
  ageGroup: string;
  duration: {
    hoursPerSession: number;
    sessionsPerWeek: number;
    totalWeeks: number;
  };
  studentInfo: any;
  teacherExperience: string;
  steamTopic: string;
  learningSpace: any;
  teachingMethod: string;
  learningActivities: any;
  assessmentActivities: any;
  roboticsInfo?: any;
  equipmentDetails?: any;
  timeAllocation?: any;
  materialsList?: any;
  weeklyPlan?: any;
}

export interface GeneratedLessonPlan {
  overview: string;
  objectives: string[];
  weeklyBreakdown: WeeklyPlan[];
  materials: string[];
  preparationSteps: string[];
  assessmentRubric: Record<string, Record<number, string>>;
}

export interface WeeklyPlan {
  week: number;
  topic: string;
  objectives: string[];
  activities: Activity[];
  assessments: string[];
  materials: string[];
  // Detailed lesson structure (5E method)
  preparation?: PreparationInfo;
  lessonSteps?: LessonStep[];
  expectedOutcomes?: string[];
}

export interface Activity {
  name: string;
  duration: number;
  description: string;
  type: string;
  materials: string[];
}

// Preparation information for each lesson
export interface PreparationInfo {
  tools: string[]; // Equipment/tools needed
  personnel: {
    teachers: number;
    assistants: number;
    notes?: string;
  };
}

// Detailed lesson step following 5E methodology
export interface LessonStep {
  stepNumber: number;
  phase: "warmup" | "engage" | "explore" | "explain" | "elaborate" | "evaluate";
  title: string; // e.g., "Warm-up (10 phút)", "Engage (15 phút)"
  duration: number; // Duration in minutes
  teacherActivities: string[]; // What teacher does
  studentActivities: string[]; // What students do
  expectedProducts: string[]; // What outputs/products are expected
  materials: string[]; // Materials needed for this step
}

export interface Worksheet {
  title: string;
  section: string;
  activities: WorksheetActivity[];
  instructions: string;
  ageAppropriate: boolean;
}

export interface WorksheetActivity {
  type: string;
  question: string;
  options?: string[];
  answer?: string;
  points: number;
}

export interface Slide {
  slideNumber: number;
  title: string;
  content: string[];
  visuals: string[];
  animations: string[];
  interactivity: string[];
  ageAppropriate: boolean;
}

export interface SpeakerNotes {
  slideNumber: number;
  notes: string;
  timing: number;
  transitions: string;
  interactionCues: string[];
}

export class OpenAIService {
  // Helper method to fetch AI prompts from database with fallback
  private async getPrompt(key: string, defaultPrompt: string): Promise<string> {
    try {
      const config = await storage.getWebsiteConfig(`ai_prompt_${key}`);
      return config?.configValue as string || defaultPrompt;
    } catch (error) {
      console.error(`Error fetching prompt ${key}, using default:`, error);
      return defaultPrompt;
    }
  }

  // Helper method to build reference materials context for AI prompts
  private async buildReferenceMaterialsContext(dataSourceConfig?: DataSourceConfig): Promise<string> {
    if (!dataSourceConfig || !dataSourceConfig.useExpertData) {
      return "";
    }

    try {
      let materials = [];

      // Fetch selected materials by IDs if specified
      if (dataSourceConfig.selectedMaterialIds && dataSourceConfig.selectedMaterialIds.length > 0) {
        for (const materialId of dataSourceConfig.selectedMaterialIds) {
          const material = await storage.getReferenceMaterial(materialId);
          if (material && material.status === "approved") {
            materials.push(material);
          }
        }
      } else {
        // Fetch all approved expert materials
        materials = await storage.getApprovedExpertMaterials();
      }

      if (materials.length === 0) {
        return "";
      }

      // Build context string from materials
      let context = "\n\n=== TÀI LIỆU THAM KHẢO TỪ CHUYÊN GIA ===\n\n";
      context += "Dưới đây là tài liệu chuyên môn đã được phê duyệt. Hãy sử dụng các thông tin này làm nền tảng để tạo giáo án chất lượng cao:\n\n";

      for (const material of materials) {
        context += `📚 ${material.title}\n`;
        if (material.description) {
          context += `Mô tả: ${material.description}\n`;
        }
        if (material.extractedContent) {
          // Limit content length to avoid token limits (max 2000 chars per material)
          const truncatedContent = material.extractedContent.substring(0, 2000);
          context += `Nội dung:\n${truncatedContent}\n`;
          if (material.extractedContent.length > 2000) {
            context += `[... và ${material.extractedContent.length - 2000} ký tự nữa]\n`;
          }
        }
        if (material.tags && material.tags.length > 0) {
          context += `Tags: ${material.tags.join(", ")}\n`;
        }
        context += "\n---\n\n";
      }

      context += "=== KẾT THÚC TÀI LIỆU THAM KHẢO ===\n\n";
      context += "HÃY ÁP DỤNG các nguyên tắc, phương pháp và kinh nghiệm từ tài liệu trên vào giáo án bạn tạo.\n";

      return context;
    } catch (error) {
      console.error("Error building reference materials context:", error);
      return "";
    }
  }

  async chatCompletion(message: string, context?: any): Promise<string> {
    try {
      // Fetch chat prompt from database
      const defaultChatPrompt = "Bạn là một AI Assistant chuyên về giáo dục STEAM tại Việt Nam. Bạn giúp giáo viên thiết kế giáo án, đưa ra gợi ý sáng tạo và giải đáp thắc mắc về phương pháp giáo dục hiện đại. Hãy trả lời ngắn gọn, hữu ích và thực tế.";
      let systemPrompt = await this.getPrompt('chat', defaultChatPrompt);
      
      if (context) {
        systemPrompt += `\n\nThông tin về giáo án đang thiết kế:
- Chủ đề: ${context.title || 'Chưa có'}
- Môn học: ${context.subject || 'Chưa có'}
- Độ tuổi: ${context.studentInfo?.ageGroup || context.ageGroup || 'Chưa có'}
- Chủ đề STEAM: ${context.steamTopic || 'Chưa có'}`;
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: message
          }
        ],
        max_completion_tokens: 500,
        temperature: 0.7
      });

      const choice = response.choices?.[0];
      let text = choice?.message?.content?.trim();
      
      if (!text) {
        console.error('OpenAI empty response:', { 
          finish_reason: choice?.finish_reason, 
          refusal: choice?.message?.refusal,
          choices_count: response.choices.length 
        });
        return "Xin lỗi, tôi không thể trả lời câu hỏi này lúc này.";
      }
      
      return text;
    } catch (error) {
      console.error('OpenAI Chat Error:', error);
      return "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.";
    }
  }

  async generateLessonPlan(request: LessonPlanRequest, dataSourceConfig?: DataSourceConfig): Promise<GeneratedLessonPlan> {
    try {
      // Build reference materials context if enabled
      const referenceMaterialsContext = await this.buildReferenceMaterialsContext(dataSourceConfig);
      
      // Fetch lesson plan prompt template from database
      const defaultLessonPlanPrompt = `Tạo giáo án STEAM CỰC KỲ CHI TIẾT theo phương pháp 5E cho:

CHƯƠNG TRÌNH: {{title}}
MÔN HỌC: {{subject}}
ĐỘ TUỔI: {{ageGroup}}
CHỦ ĐỀ: {{steamTopic}}

THỜI GIAN: {{hoursPerSession}} giờ/buổi, {{sessionsPerWeek}} buổi/tuần, {{totalWeeks}} tuần
PHƯƠNG PHÁP: {{teachingMethod}}

YÊU CẦU QUAN TRỌNG:
- Mỗi tuần học phải có tiến trình chi tiết theo phương pháp 5E (Warm-up, Engage, Explore & Explain, Elaborate, Evaluate)
- Mỗi bước phải có: thời gian cụ thể, hoạt động GV, hoạt động HS, sản phẩm mong đợi, vật liệu
- Nội dung phải thực tế, có thể triển khai ngay, phù hợp độ tuổi

Trả về JSON với cấu trúc:
{
  "overview": "Tổng quan chương trình 200-300 từ, mô tả cụ thể mục tiêu và phương pháp",
  "objectives": ["Mục tiêu học tập cụ thể 1", "Mục tiêu 2", "Mục tiêu 3", "..."],
  "weeklyBreakdown": [
    {
      "week": 1,
      "topic": "Tên bài học cụ thể (ví dụ: Gương mặt biết nói gì? – Khám phá AI nhận diện cảm xúc)",
      "objectives": ["Mục tiêu tuần 1", "Mục tiêu tuần 2", "..."],
      "preparation": {
        "tools": ["Máy tính + máy chiếu", "Webcam (1 chiếc/nhóm)", "Ảnh minh họa", "Phiếu học tập in sẵn"],
        "personnel": {
          "teachers": 1,
          "assistants": 1,
          "notes": "GV và trợ giảng cần chuẩn bị trước video và ảnh demo"
        }
      },
      "lessonSteps": [
        {
          "stepNumber": 0,
          "phase": "warmup",
          "title": "Warm-up",
          "duration": 10,
          "teacherActivities": ["GV - TA tạo hoạt động giới thiệu", "GV giới thiệu nguyên tắc an toàn", "GV đặt câu hỏi gợi mở về chủ đề"],
          "studentActivities": ["HS giới thiệu bản thân", "HS đưa ra dự đoán/câu trả lời", "HS điền phiếu học tập"],
          "expectedProducts": ["HS làm quen với nhau và thầy cô", "Phiếu học tập có dự đoán ban đầu"],
          "materials": ["Phiếu học tập in sẵn", "Ảnh minh họa"]
        },
        {
          "stepNumber": 1,
          "phase": "engage",
          "title": "Engage - Đặt vấn đề",
          "duration": 15,
          "teacherActivities": ["GV chiếu video ngắn về ứng dụng nhận diện gương mặt (FaceID, filter)", "GV hỏi: 'Tại sao điện thoại nhận ra được gương mặt?'", "GV dẫn dắt vào chủ đề AI nhận diện cảm xúc", "GV cho HS quan sát 4 bức ảnh gương mặt với cảm xúc khác nhau"],
          "studentActivities": ["HS chia sẻ trải nghiệm với FaceID/filter", "HS trả lời câu hỏi về video", "HS quan sát ảnh và nhận xét cảm xúc"],
          "expectedProducts": ["HS chia sẻ trải nghiệm thực tế", "HS đưa ra nhận xét ban đầu về cảm xúc qua hình ảnh"],
          "materials": ["Máy tính, máy chiếu", "Video FaceID/filter TikTok", "Ảnh gương mặt 4 cảm xúc"]
        },
        {
          "stepNumber": 2,
          "phase": "explore",
          "title": "Explore & Explain",
          "duration": 30,
          "teacherActivities": ["GV chia nhóm, phát hình ảnh gương mặt thể hiện cảm xúc", "GV gợi ý: 'Nếu che miệng, em có đoán được không?'", "GV giải thích khái niệm AI và AI nhận diện cảm xúc", "GV chiếu slide minh họa landmark detection", "GV đặt câu hỏi củng cố về sự giống/khác nhau"],
          "studentActivities": ["HS thảo luận nhóm về cảm xúc trong ảnh", "HS ghi từ khóa (miệng cười → vui)", "HS quan sát và so sánh cách con người vs AI nhận diện", "HS trả lời câu hỏi củng cố"],
          "expectedProducts": ["Ghi chú từ khóa phân tích cảm xúc", "Báo cáo ngắn về đặc điểm nhận diện", "HS nắm được khái niệm AI", "HS so sánh được con người và AI"],
          "materials": ["Bộ ảnh 4-5 cảm xúc", "Bút, giấy", "Ảnh landmark detection"]
        },
        {
          "stepNumber": 3,
          "phase": "elaborate",
          "title": "Elaborate - Vận dụng",
          "duration": 25,
          "teacherActivities": ["GV cho HS dùng ứng dụng AI nhận diện cảm xúc", "GV gợi mở: 'Tại sao có lúc AI đoán đúng, có lúc nhầm?'", "GV hướng dẫn thảo luận về giới hạn của AI"],
          "studentActivities": ["HS thử nghiệm ứng dụng AI", "HS quan sát và so sánh kết quả AI với dự đoán của mình", "HS thảo luận về tình huống AI dễ nhầm lẫn"],
          "expectedProducts": ["Kết quả thử nghiệm AI (đúng/sai)", "Bảng ghi tình huống AI dễ nhầm", "HS rút ra: AI cũng có giới hạn như con người"],
          "materials": ["Ứng dụng AI nhận diện cảm xúc", "Webcam", "Máy tính, màn hình"]
        },
        {
          "stepNumber": 4,
          "phase": "evaluate",
          "title": "Evaluate - Đánh giá",
          "duration": 10,
          "teacherActivities": ["GV cho HS xem 4 hình gương mặt mới", "GV yêu cầu điền nhanh cảm xúc vào phiếu", "GV so sánh với kết quả AI", "GV đặt câu hỏi củng cố", "GV kết luận về ưu-nhược điểm của AI"],
          "studentActivities": ["HS điền cảm xúc vào phiếu học tập", "HS so sánh kết quả với AI", "HS trả lời câu hỏi về điểm giống/khác"],
          "expectedProducts": ["Phiếu học tập đã điền", "Câu trả lời về điểm giống/khác AI và con người"],
          "materials": ["Bộ ảnh mới (4 hình)", "Phiếu học tập"]
        }
      ],
      "expectedOutcomes": [
        "HS hiểu được khái niệm AI, Computer Vision, nhận diện cảm xúc",
        "HS nhận biết các đặc trưng gương mặt giúp AI dự đoán cảm xúc",
        "HS biết liên hệ ứng dụng AI trong đời sống: FaceID, filter mạng xã hội",
        "HS hình thành hứng thú với môn STEAM AI"
      ],
      "activities": [{"name": "Tổng hợp các hoạt động 5E", "duration": 90, "description": "Xem lessonSteps để biết chi tiết", "type": "5E methodology", "materials": []}],
      "assessments": ["Phiếu học tập", "Quan sát thảo luận nhóm", "Sản phẩm thử nghiệm AI"],
      "materials": ["Tổng hợp từ lessonSteps"]
    }
  ],
  "materials": ["Danh sách vật liệu tổng hợp cho toàn bộ chương trình"],
  "preparationSteps": ["Bước chuẩn bị 1", "Bước 2", "..."],
  "assessmentRubric": {
    "Hiểu khái niệm AI": {"1": "Chưa hiểu", "2": "Hiểu sơ bộ", "3": "Hiểu tốt", "4": "Hiểu xuất sắc, vận dụng được"},
    "Kỹ năng thực hành": {"1": "Chưa làm được", "2": "Làm được một phần", "3": "Làm tốt", "4": "Làm xuất sắc"},
    "Thuyết trình": {"1": "Chưa tự tin", "2": "Trình bày được", "3": "Trình bày tốt", "4": "Trình bày xuất sắc"}
  }
}

QUAN TRỌNG: Tạo {{totalWeeks}} tuần học, MỖI TUẦN phải có đầy đủ preparation, lessonSteps chi tiết theo 5E, và expectedOutcomes cụ thể. Nội dung phải phù hợp độ tuổi {{ageGroup}}, thực tế và triển khai được ngay.`;
      
      let promptTemplate = await this.getPrompt('lesson_plan', defaultLessonPlanPrompt);
      
      // Replace template variables
      const prompt = promptTemplate
        .replace(/\{\{title\}\}/g, request.title)
        .replace(/\{\{subject\}\}/g, request.subject)
        .replace(/\{\{ageGroup\}\}/g, request.ageGroup)
        .replace(/\{\{steamTopic\}\}/g, request.steamTopic)
        .replace(/\{\{hoursPerSession\}\}/g, request.duration.hoursPerSession.toString())
        .replace(/\{\{sessionsPerWeek\}\}/g, request.duration.sessionsPerWeek.toString())
        .replace(/\{\{totalWeeks\}\}/g, request.duration.totalWeeks.toString())
        .replace(/\{\{teachingMethod\}\}/g, request.teachingMethod);

      // Append optional context from robotics/equipment/time/materials/weekly plan to influence generation
      const optionalContextParts: string[] = [];
      if (request.roboticsInfo) {
        optionalContextParts.push(`Thông tin Robotics/Equipment: ${JSON.stringify(request.roboticsInfo).slice(0, 800)}`);
      }
      if (request.equipmentDetails) {
        optionalContextParts.push(`Chi tiết trang thiết bị: ${JSON.stringify(request.equipmentDetails).slice(0, 800)}`);
      }
      if (request.timeAllocation) {
        optionalContextParts.push(`Phân bổ thời gian: ${JSON.stringify(request.timeAllocation).slice(0, 800)}`);
      }
      if (request.materialsList) {
        optionalContextParts.push(`Danh sách vật liệu: ${JSON.stringify(request.materialsList).slice(0, 800)}`);
      }
      if (request.weeklyPlan) {
        optionalContextParts.push(`Kế hoạch tuần chi tiết (nếu có): ${JSON.stringify(request.weeklyPlan).slice(0, 800)}`);
      }
      const optionalContext = optionalContextParts.length > 0
        ? `\n\nTHÔNG TIN BỔ SUNG TỪ FORM:\n${optionalContextParts.join("\n")}\n\nHãy phản ánh đầy đủ các yếu tố này trong giáo án.`
        : "";

      const defaultSystemPrompt = "Bạn là một chuyên gia giáo dục STEAM hàng đầu tại Việt Nam với 15+ năm kinh nghiệm thiết kế giáo án cho trẻ em. Bạn hiểu rõ tâm lý lứa tuổi, phương pháp giáo dục tiên tiến và bối cảnh giáo dục Việt Nam. Hãy tạo nội dung giáo dục chất lượng cao, thực tế và có thể triển khai ngay.";
      let systemPrompt = await this.getPrompt('lesson_plan_system', defaultSystemPrompt);
      
      // Append reference materials context to system prompt if available
      if (referenceMaterialsContext) {
        systemPrompt += referenceMaterialsContext;
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: prompt + optionalContext
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 16000,
      });

      const content = response.choices[0].message.content;
      
      // Debug logging
      console.log("OpenAI Response Content:", content?.substring(0, 200) + "...");
      
      if (!content) {
        console.warn("Empty response from OpenAI, using fallback");
        // Return detailed fallback lesson plan
        const getDetailedWeeklyContent = (weekNum: number, topic: string) => {
          const baseActivities = [
            {
              name: `Khám phá: ${topic}`,
              duration: Math.floor(request.duration.hoursPerSession * 30),
              description: `Học sinh tìm hiểu khái niệm cơ bản về ${topic.toLowerCase()} qua video, hình ảnh và thảo luận. Giáo viên hướng dẫn quan sát, đặt câu hỏi và ghi chép.`,
              type: "khám phá",
              materials: ["Video giới thiệu", "Hình ảnh minh họa", "Giấy ghi chép", "Bút màu"]
            },
            {
              name: `Thực hành: ${topic}`,
              duration: Math.floor(request.duration.hoursPerSession * 45),
              description: `Hoạt động thực hành cho phép học sinh áp dụng kiến thức qua dự án nhóm. Thiết kế, xây dựng và thử nghiệm ý tưởng sáng tạo.`,
              type: "thực hành",
              materials: ["Vật liệu tái chế", "Keo dán", "Băng dính", "Giấy carton", "Bút vẽ"]
            },
            {
              name: `Thuyết trình kết quả`,
              duration: Math.floor(request.duration.hoursPerSession * 25),
              description: `Các nhóm trình bày sản phẩm và chia sẻ quá trình. Học sinh khác đặt câu hỏi và đóng góp ý kiến.`,
              type: "trình bày",
              materials: ["Máy chiếu", "Poster trình bày"]
            }
          ];
          return baseActivities;
        };

        const getWeeklyTopic = (weekNum: number) => {
          const topics = [
            `Giới thiệu ${request.steamTopic || request.title}`,
            `Khám phá nguyên lý cơ bản`,
            `Thiết kế và lập kế hoạch`, 
            `Thực hiện dự án nhóm`,
            `Kiểm tra và cải tiến`,
            `Hoàn thiện sản phẩm`,
            `Thuyết trình và đánh giá`,
            `Ứng dụng thực tế`,
            `Sáng tạo nâng cao`,
            `Tổng kết và mở rộng`,
            `Dự án cá nhân`,
            `Triển lãm kết quả`
          ];
          return topics[(weekNum - 1) % topics.length];
        };

        return {
          overview: `Chương trình STEAM "${request.title}" được thiết kế cho học sinh ${request.ageGroup} với tổng thời lượng ${request.duration.totalWeeks} tuần. Chương trình tích hợp Science, Technology, Engineering, Arts và Mathematics qua hoạt động thực hành và dự án. Học sinh phát triển tư duy sáng tạo, kỹ năng giải quyết vấn đề và làm việc nhóm qua các dự án STEAM thú vị và ý nghĩa.`,
          objectives: [
            "Phát triển tư duy khoa học và kỹ năng quan sát qua thí nghiệm thực tế",
            "Rèn luyện kỹ năng sáng tạo và giải quyết vấn đề trong dự án STEAM",
            "Nâng cao khả năng làm việc nhóm và giao tiếp hiệu quả",
            "Ứng dụng công nghệ vào học tập và cuộc sống hàng ngày",
            "Xây dựng niềm đam mê học tập và khám phá khoa học",
            "Phát triển kỹ năng thực hành và sáng tạo với tay"
          ],
          weeklyBreakdown: Array.from({length: request.duration.totalWeeks}, (_, i) => ({
            week: i + 1,
            topic: getWeeklyTopic(i + 1),
            objectives: [
              `Hiểu khái niệm cơ bản về ${getWeeklyTopic(i + 1).toLowerCase()}`,
              `Thực hiện thành công hoạt động thực hành theo nhóm`,
              `Phát triển kỹ năng giao tiếp và thuyết trình`
            ],
            activities: getDetailedWeeklyContent(i + 1, getWeeklyTopic(i + 1)),
            assessments: [
              "Đánh giá quá trình tham gia hoạt động",
              "Đánh giá sản phẩm thực hành",
              "Đánh giá kỹ năng làm việc nhóm",
              "Đánh giá khả năng thuyết trình"
            ],
            materials: [
              "Tài liệu học tập và hướng dẫn chi tiết",
              "Vật liệu thí nghiệm và thực hành cần thiết", 
              "Thiết bị hỗ trợ (máy tính, máy chiếu)",
              "Vật liệu sáng tạo (giấy, bút, dụng cụ làm việc)"
            ]
          })),
          materials: [
            "Máy tính/tablet cho từng nhóm học sinh",
            "Giấy A4, giấy màu và vật liệu vẽ đa dạng",
            "Bút màu, bút chì và các dụng cụ viết",
            "Keo dán, băng dính và dụng cụ cắt an toàn",
            "Vật liệu tái chế (chai nhựa, hộp carton)",
            "Máy chiếu và thiết bị âm thanh",
            "Bảng trắng và bút viết bảng"
          ],
          preparationSteps: [
            "Chuẩn bị đầy đủ vật liệu học tập cho từng tuần theo kế hoạch",
            "Thiết lập không gian học tập phù hợp với hoạt động nhóm",
            "Chuẩn bị slide bài giảng và tài liệu hướng dẫn chi tiết",
            "Kiểm tra thiết bị công nghệ trước khi sử dụng",
            "Tạo template đánh giá cho từng hoạt động",
            "Chuẩn bị câu hỏi thảo luận kích thích tư duy"
          ],
          assessmentRubric: {
            "Tham gia": {
              "1": "Thụ động, ít tham gia thảo luận", 
              "2": "Tham gia bình thường, thỉnh thoảng đóng góp", 
              "3": "Tích cực tham gia, đóng góp ý kiến hay", 
              "4": "Rất tích cực, dẫn dắt và khuyến khích nhóm"
            },
            "Kỹ năng thực hành": {
              "1": "Cần hỗ trợ nhiều trong hoạt động", 
              "2": "Thực hiện được với hướng dẫn", 
              "3": "Thực hiện tốt các nhiệm vụ được giao", 
              "4": "Xuất sắc, có thể hỗ trợ bạn khác"
            },
            "Sáng tạo": {
              "1": "Ít ý tưởng mới, làm theo hướng dẫn", 
              "2": "Có một số ý tưởng nhỏ", 
              "3": "Sáng tạo trong cách thực hiện", 
              "4": "Rất sáng tạo, đưa ra nhiều ý tưởng mới"
            }
          }
        };
      }
      
      let result;
      try {
        result = JSON.parse(content);
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        console.error("Full content:", content);
        console.warn("Using fallback due to JSON parse error");
        
        // Return detailed fallback on parse error
        return {
          overview: `Chương trình STEAM "${request.title}" được thiết kế cho học sinh ${request.ageGroup} với ${request.duration.totalWeeks} tuần học. Tích hợp Science, Technology, Engineering, Arts, Mathematics qua hoạt động thực hành sáng tạo.`,
          objectives: [
            "Phát triển tư duy khoa học và kỹ năng quan sát", 
            "Rèn luyện kỹ năng sáng tạo và giải quyết vấn đề",
            "Nâng cao khả năng giao tiếp và làm việc nhóm",
            "Ứng dụng công nghệ vào học tập thực tế"
          ],
          weeklyBreakdown: Array.from({length: Math.min(request.duration.totalWeeks, 12)}, (_, i) => ({
            week: i + 1,
            topic: `Tuần ${i + 1}: Khám phá ${request.steamTopic || 'STEAM'} - Phần ${i + 1}`,
            objectives: [
              `Hiểu được khái niệm cơ bản tuần ${i + 1}`,
              `Thực hành kỹ năng ${request.steamTopic || 'STEAM'} cơ bản`,
              "Làm việc nhóm hiệu quả"
            ],
            activities: [
              {
                name: `Khám phá lý thuyết - Tuần ${i + 1}`,
                duration: Math.floor(request.duration.hoursPerSession * 30),
                description: `Tìm hiểu kiến thức cơ bản về ${request.steamTopic || 'STEAM'} qua video, hình ảnh và thảo luận nhóm tích cực.`,
                type: "lý thuyết",
                materials: ["Video giáo dục", "Tài liệu hướng dẫn", "Giấy ghi chép"]
              },
              {
                name: `Thực hành sáng tạo - Tuần ${i + 1}`,
                duration: Math.floor(request.duration.hoursPerSession * 50),
                description: `Áp dụng kiến thức vào dự án thực tế. Học sinh làm việc theo nhóm để tạo ra sản phẩm sáng tạo.`,
                type: "thực hành",
                materials: ["Vật liệu thí nghiệm", "Dụng cụ làm việc", "Máy tính/tablet"]
              },
              {
                name: `Chia sẻ và đánh giá`,
                duration: Math.floor(request.duration.hoursPerSession * 20),
                description: "Trình bày kết quả, chia sẻ kinh nghiệm và học hỏi từ các nhóm khác.",
                type: "thuyết trình",
                materials: ["Máy chiếu", "Poster"]
              }
            ],
            assessments: ["Đánh giá quá trình", "Đánh giá sản phẩm", "Đánh giá thuyết trình"],
            materials: ["Tài liệu học tập", "Vật liệu thực hành", "Thiết bị hỗ trợ"]
          })),
          materials: ["Máy tính/tablet", "Giấy A4 và giấy màu", "Bút viết đa dạng", "Vật liệu thí nghiệm", "Dụng cụ an toàn"],
          preparationSteps: [
            "Chuẩn bị đầy đủ vật liệu cho các hoạt động",
            "Thiết lập không gian học tập phù hợp", 
            "Chuẩn bị slide và tài liệu hướng dẫn",
            "Kiểm tra thiết bị công nghệ"
          ],
          assessmentRubric: {
            "Tham gia": {"1": "Thụ động", "2": "Bình thường", "3": "Tích cực", "4": "Rất tích cực"},
            "Thực hành": {"1": "Cần hỗ trợ", "2": "Cơ bản", "3": "Tốt", "4": "Xuất sắc"}
          }
        };
      }
      
      // Validate and ensure proper structure
      return {
        overview: result.overview || "Tổng quan chương trình STEAM được thiết kế để...",
        objectives: result.objectives || [],
        weeklyBreakdown: result.weeklyBreakdown || [],
        materials: result.materials || [],
        preparationSteps: result.preparationSteps || [],
        assessmentRubric: result.assessmentRubric || {}
      };
    } catch (error) {
      console.error("Error generating lesson plan:", error);
      throw new Error(`Failed to generate lesson plan: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateWorksheets(lessonPlan: GeneratedLessonPlan, ageGroup: string): Promise<Worksheet[]> {
    try {
      const defaultWorksheetPrompt = `Dựa trên giáo án STEAM chi tiết sau, tạo phiếu học tập cho học sinh độ tuổi {{ageGroup}}:

**GIÁO ÁN:**
Tổng quan: {{overview}}
Mục tiêu: {{objectives}}

**KẾ HOẠCH HÀNG TUẦN:**
{{weeklyBreakdown}}

Tạo phiếu học tập cho mỗi tuần học bao gồm:

1. **Thông tin cơ bản:**
   - title: Tiêu đề phiếu học tập
   - section: Phần/tuần học
   - instructions: Hướng dẫn làm bài chi tiết
   - ageAppropriate: true (đảm bảo phù hợp độ tuổi)

2. **Hoạt động đa dạng (activities):**
   - Câu hỏi trắc nghiệm (multiple_choice): 3-4 câu
   - Câu hỏi tự luận ngắn (short_answer): 2-3 câu  
   - Hoạt động thực hành (hands_on): 1-2 hoạt động
   - Tư duy sáng tạo (creative_thinking): 1-2 câu
   - Mỗi hoạt động cần: type, question, options (nếu có), answer (gợi ý), points

**YÊU CẦU:**
- Ngôn ngữ phù hợp với độ tuổi {{ageGroup}}
- Câu hỏi thú vị, gắn liền thực tế
- Có tính tư duy và sáng tạo cao
- Kết hợp kiến thức liên môn
- Điểm số hợp lý (tổng 100 điểm/phiếu)

Trả về mảng JSON với cấu trúc Worksheet đã định nghĩa.`;

      let promptTemplate = await this.getPrompt('worksheet', defaultWorksheetPrompt);
      
      const weeklyBreakdownText = lessonPlan.weeklyBreakdown.map(week => `
Tuần ${week.week}: ${week.topic}
- Hoạt động: ${week.activities.map(a => a.name).join(", ")}
`).join("\n");

      const prompt = promptTemplate
        .replace(/\{\{ageGroup\}\}/g, ageGroup)
        .replace(/\{\{overview\}\}/g, lessonPlan.overview)
        .replace(/\{\{objectives\}\}/g, lessonPlan.objectives.join(", "))
        .replace(/\{\{weeklyBreakdown\}\}/g, weeklyBreakdownText);

      const defaultSystemPrompt = "Bạn là chuyên gia thiết kế hoạt động học tập cho trẻ em, có kinh nghiệm tạo phiếu bài tập hấp dẫn và hiệu quả. Đảm bảo nội dung vừa thú vị vừa có giá trị giáo dục cao.";
      const systemPrompt = await this.getPrompt('worksheet_system', defaultSystemPrompt);

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },

        max_completion_tokens: 3000,
      });

      const content = response.choices[0].message.content;
      
      if (!content) {
        console.warn("Empty response from OpenAI for worksheets, using fallback");
        return [{
          title: "Phiếu học tập cơ bản",
          section: "Tuần 1",
          instructions: "Hoàn thành các câu hỏi dưới đây để củng cố kiến thức đã học",
          ageAppropriate: true,
          activities: [
            {
              type: "multiple_choice",
              question: "Câu hỏi trắc nghiệm mẫu",
              options: ["Đáp án A", "Đáp án B", "Đáp án C"],
              answer: "Đáp án A",
              points: 25
            },
            {
              type: "short_answer", 
              question: "Câu hỏi tự luận ngắn",
              answer: "Gợi ý trả lời",
              points: 25
            }
          ]
        }];
      }

      let result;
      try {
        result = JSON.parse(content);
      } catch (parseError) {
        console.warn("JSON parse error for worksheets, using fallback");
        return [{
          title: "Phiếu học tập",
          section: "Cơ bản",
          instructions: "Làm các bài tập sau",
          ageAppropriate: true,
          activities: [{
            type: "multiple_choice",
            question: "Câu hỏi mẫu",
            options: ["A", "B", "C"],
            answer: "A",
            points: 100
          }]
        }];
      }

      return result.worksheets || [];
    } catch (error) {
      console.error("Error generating worksheets:", error);
      throw new Error(`Failed to generate worksheets: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateSlides(lessonPlan: GeneratedLessonPlan, ageGroup: string): Promise<Slide[]> {
    try {
      const prompt = `
Thiết kế slides thuyết trình cho giáo án STEAM với thông tin:

**GIÁO ÁN:**
${JSON.stringify(lessonPlan, null, 2)}

**ĐỘ TUỔI:** ${ageGroup}

Tạo slides presentation với thiết kế LYDINC branding:

**THÔNG TIN SLIDE:**
- slideNumber: số thứ tự slide
- title: tiêu đề ngắn gọn, hấp dẫn
- content: 3-5 điểm chính, ngôn ngữ phù hợp độ tuổi
- visuals: mô tả hình ảnh/biểu đồ đề xuất
- animations: hiệu ứng entrance/exit đề xuất
- interactivity: hoạt động tương tác với học sinh
- ageAppropriate: true

**YÊU CẦU THIẾT KẾ:**
- Màu sắc: Primary blue (#3B82F6), Secondary green (#059669), Accent orange (#EA580C)
- Font: Inter cho text, Poppins cho tiêu đề
- Style: Hiện đại, thân thiện, chuyên nghiệp
- Layout: Cân đối, dễ đọc, có space breathing

**NỘI DUNG CHO MỖI TUẦN:**
${lessonPlan.weeklyBreakdown.map(week => `
Tuần ${week.week} (${week.topic}): tạo 8-12 slides bao gồm:
1. Title slide giới thiệu chủ đề tuần
2. Objective slide - mục tiêu học tập
3. Warm-up activity slide 
4. Content slides chính (4-6 slides)
5. Hands-on activity instruction slides
6. Assessment/reflection slide
7. Next week preview slide
`).join("\n")}

**TƯƠNG TÁC:**
- Câu hỏi gợi mở tư duy
- Poll/Vote activities  
- Break time cho thảo luận nhóm
- Kahoot/Quizizz mini games
- Show & tell moments

Tạo khoảng ${lessonPlan.weeklyBreakdown.length * 10} slides tổng cộng.
Trả về mảng JSON với cấu trúc Slide đã định nghĩa.
`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "Bạn là chuyên gia thiết kế slide giáo dục với 10+ năm kinh nghiệm. Bạn hiểu rõ nguyên tắc thiết kế UX/UI, tâm lý học màu sắc và cách thu hút sự chú ý của trẻ em. Tạo slides vừa đẹp mắt vừa hiệu quả trong giảng dạy."
          },
          {
            role: "user", 
            content: prompt
          }
        ],
        response_format: { type: "json_object" },

        max_completion_tokens: 4000,
      });

      const content = response.choices[0].message.content;
      
      if (!content) {
        console.warn("Empty response from OpenAI for slides, using fallback");
        return [{
          slideNumber: 1,
          title: "Giới thiệu chương trình",
          content: ["Chào mừng đến với chương trình STEAM", "Mục tiêu của chương trình", "Hoạt động sẽ thực hiện"],
          visuals: ["Hình ảnh chào mừng", "Biểu đồ mục tiêu"],
          animations: ["Fade in", "Slide from left"],
          interactivity: ["Câu hỏi khởi động", "Poll về kiến thức"],
          ageAppropriate: true
        }];
      }

      let result;
      try {
        result = JSON.parse(content);
      } catch (parseError) {
        console.warn("JSON parse error for slides, using fallback");
        return [{
          slideNumber: 1,
          title: "Slide cơ bản",
          content: ["Nội dung slide"],
          visuals: ["Hình ảnh"],
          animations: [],
          interactivity: [],
          ageAppropriate: true
        }];
      }

      return result.slides || [];
    } catch (error) {
      console.error("Error generating slides:", error);
      throw new Error(`Failed to generate slides: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateSpeakerNotes(slides: Slide[]): Promise<SpeakerNotes[]> {
    try {
      const prompt = `
Tạo speaker notes chi tiết cho ${slides.length} slides sau:

**SLIDES:**
${JSON.stringify(slides, null, 2)}

Cho mỗi slide, tạo speaker notes bao gồm:

1. **slideNumber**: số slide tương ứng
2. **notes**: Hướng dẫn thuyết trình chi tiết (150-250 từ):
   - Cách mở đầu slide  
   - Giải thích từng điểm chính
   - Câu hỏi tương tác với học sinh
   - Ví dụ minh họa cụ thể
   - Cách kết thúc và chuyển sang slide tiếp theo

3. **timing**: Thời gian ước tính cho slide (phút)
4. **transitions**: Câu chuyển tiếp tự nhiên sang slide tiếp theo
5. **interactionCues**: Mảng các gợi ý tương tác cụ thể:
   - Thời điểm đặt câu hỏi
   - Cách kích thích thảo luận
   - Hoạt động break/movement
   - Checkpoints hiểu bài

**PHONG CÁCH THUYẾT TRÌNH:**
- Thân thiện, nhiệt tình
- Ngôn ngữ đơn giản, dễ hiểu  
- Kích thích tò mò và tham gia
- Khuyến khích và động viên học sinh
- Kết nối với kinh nghiệm thực tế của học sinh

**GỢI Ý CHO GIÁO VIÊN:**
- Cách xử lý khi học sinh không hiểu
- Điều chỉnh khi thời gian không đủ/dư
- Gợi ý cho học sinh ngại tham gia
- Cách duy trì sự chú ý

Trả về mảng JSON với cấu trúc SpeakerNotes đã định nghĩa.
`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "Bạn là chuyên gia đào tạo giáo viên với kinh nghiệm sư phạm sâu rộng. Bạn hiểu cách hướng dẫn giáo viên thuyết trình hiệu quả, quản lý lớp học và tạo môi trường học tập tích cực. Tạo hướng dẫn thực tế, dễ áp dụng và chuyên nghiệp."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 4000,
      });

      const content = response.choices[0].message.content;
      
      if (!content) {
        console.warn("Empty response from OpenAI for speaker notes, using fallback");
        return [{
          slideNumber: 1,
          notes: "Chào mừng các em đến với buổi học hôm nay. Hãy bắt đầu bằng câu hỏi: Các em có biết STEAM là gì không?",
          timing: 5,
          transitions: "Chuyển sang slide tiếp theo bằng cách giới thiệu hoạt động đầu tiên",
          interactionCues: ["Đặt câu hỏi mở", "Chờ học sinh phản hồi"]
        }];
      }

      let result;
      try {
        result = JSON.parse(content);
      } catch (parseError) {
        console.warn("JSON parse error for speaker notes, using fallback");
        return [{
          slideNumber: 1,
          notes: "Ghi chú cơ bản cho slide",
          timing: 3,
          transitions: "Chuyển slide",
          interactionCues: []
        }];
      }

      return result.speakerNotes || [];
    } catch (error) {
      console.error("Error generating speaker notes:", error);
      throw new Error(`Failed to generate speaker notes: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateAvatarScript(lessonPlan: GeneratedLessonPlan, speakerNotes: SpeakerNotes[]): Promise<string> {
    try {
      const prompt = `
Tạo script cho nhân vật 3D ảo dựa trên giáo án và speaker notes:

**GIÁO ÁN TỔNG QUAN:**
${lessonPlan.overview}

**MỤC TIÊU:**
${lessonPlan.objectives.join("\n- ")}

**SPEAKER NOTES CHI TIẾT:**
${speakerNotes.map(note => `
Slide ${note.slideNumber}:
- Nội dung: ${note.notes}
- Thời gian: ${note.timing} phút
- Tương tác: ${note.interactionCues?.join(", ") || "Không có"}
`).join("\n")}

Tạo script hoàn chỉnh cho avatar với các yêu cầu:

**PHONG CÁCH GIỌNG ĐIỆU:**
- Thân thiện, gần gũi như một người bạn
- Nhiệt tình nhưng không quá phấn khích
- Rõ ràng, từ tốn phù hợp với độ tuổi
- Khuyến khích và động viên học sinh

**CẤU TRÚC SCRIPT:**
- Mở đầu: Chào hỏi ấm áp và giới thiệu bản thân
- Giới thiệu chủ đề: Tạo hứng thú và kích thích tò mò
- Nội dung chính: Giải thích từng phần với ngôn ngữ đơn giản
- Hoạt động tương tác: Hướng dẫn và khuyến khích tham gia
- Kết thúc: Tổng kết và động viên

**MARKER ĐIỀU KHIỂN:**
- [PAUSE] - Dừng 2-3 giây để học sinh suy nghĩ
- [INTERACTION] - Dừng để chờ học sinh phản hồi/thảo luận
- [SLIDE_CHANGE] - Chuyển sang slide tiếp theo
- [EMPHASIS] - Nhấn mạnh từ khóa quan trọng
- [GESTURE:point] - Chỉ tay vào nội dung
- [GESTURE:welcome] - Cử chỉ mời gọi tham gia

**YÊU CẦU KỸ THUẬT:**
- Độ dài phù hợp cho TTS (không quá 200 từ/đoạn)
- Tốc độ đọc: ~150 từ/phút
- Ngắt câu tự nhiên cho nhịp thở
- Tránh từ khó phát âm hoặc quá học thuật

**VÍ DỤ ĐỊNH DẠNG:**
"Chào các em! Tôi là cô Alice, và hôm nay chúng ta sẽ cùng khám phá... [PAUSE] Trước khi bắt đầu, các em có biết... [INTERACTION] Tuyệt vời! Bây giờ chúng ta cùng xem... [SLIDE_CHANGE]"

Tạo script đầy đủ cho tất cả các slides, đảm bảo mạch lạc và hấp dẫn.
`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "Bạn là chuyên gia viết script cho giáo dục trẻ em, có kinh nghiệm với voice acting và interactive media. Bạn hiểu cách tạo nội dung hấp dẫn qua giọng nói, sử dụng intonation và pacing hiệu quả để giữ sự chú ý của trẻ em."
          },
          {
            role: "user",
            content: prompt
          }
        ],

        max_completion_tokens: 4000,
      });

      const content = response.choices[0].message.content;
      
      if (!content) {
        console.warn("Empty response from OpenAI for avatar script, using fallback");
        return "Chào các em! Tôi là trợ lý AI của các em. [PAUSE] Hôm nay chúng ta sẽ cùng khám phá thế giới STEAM thú vị. [INTERACTION] Các em đã sẵn sàng chưa? [SLIDE_CHANGE] Hãy bắt đầu hành trình học tập này nhé!";
      }
      
      return content;
    } catch (error) {
      console.error("Error generating avatar script:", error);
      throw new Error(`Failed to generate avatar script: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateSuggestions(context: string, currentStep: number): Promise<string[]> {
    try {
      const stepPrompts = {
        1: "Gợi ý về thời lượng học tập phù hợp cho STEAM education",
        2: "Gợi ý về cách hiểu học sinh để thiết kế nội dung phù hợp",
        3: "Gợi ý hỗ trợ giáo viên trong việc giảng dạy STEAM",
        4: "Gợi ý chủ đề STEAM thú vị và phù hợp",
        5: "Gợi ý tối ưu hóa không gian học tập cho STEAM",
        6: "Gợi ý về phương pháp giảng dạy STEAM hiệu quả",
        7: "Gợi ý về hoạt động học tập tương tác cho STEAM",
        8: "Gợi ý về đánh giá học tập trong STEAM education"
      };

      const prompt = `
Dựa trên ngữ cảnh sau và bước hiện tại trong quy trình tạo giáo án STEAM:

**NGỮ CẢNH:** ${context}
**BƯỚC HIỆN TẠI:** ${currentStep} - ${stepPrompts[currentStep as keyof typeof stepPrompts] || ""}

Tạo 3-4 gợi ý ngắn gọn, thực tế và hữu ích cho giáo viên. Mỗi gợi ý:
- 1-2 câu, dễ hiểu
- Thực tế và có thể áp dụng ngay
- Phù hợp với bối cảnh giáo dục Việt Nam
- Tích cực và khuyến khích

Trả về mảng JSON với format: ["gợi ý 1", "gợi ý 2", "gợi ý 3"]
`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "Bạn là một AI assistant chuyên hỗ trợ giáo viên Việt Nam. Đưa ra lời khuyên ngắn gọn, thực tế và dễ áp dụng."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },

        max_completion_tokens: 500,
      });

      const result = JSON.parse(response.choices[0].message.content!);
      return result.suggestions || [];
    } catch (error) {
      console.error("Error generating suggestions:", error);
      return [];
    }
  }
}

export const openaiService = new OpenAIService();
