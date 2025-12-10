import { 
  type User, type UpsertUser, type LessonPlan, type InsertLessonPlan, type InsertUser, 
  type WebsiteConfig, type InsertWebsiteConfig,
  type Program, type InsertProgram, type Folder, type InsertFolder, type Document, type InsertDocument,
  type Permission, type InsertPermission, type SharedLink, type InsertSharedLink,
  type ReferenceMaterial, type InsertReferenceMaterial,
  type ApiKey, type InsertApiKey
} from "@shared/schema";
import { randomUUID } from "crypto";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

export interface IStorage {
  // User operations for custom authentication
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByOdooId(odooId: number): Promise<User | undefined>;
  createOrUpdateSSOUser(odooId: number, email: string, firstName: string, lastName: string): Promise<User>;
  
  // Lesson Plan CRUD operations
  createLessonPlan(lessonPlan: InsertLessonPlan): Promise<LessonPlan>;
  getLessonPlan(id: string): Promise<LessonPlan | undefined>;
  getAllLessonPlans(): Promise<LessonPlan[]>;
  getLessonPlansByUser(userId: string): Promise<LessonPlan[]>;
  getLessonPlansByFolder(folderId: string): Promise<LessonPlan[]>;
  updateLessonPlan(id: string, updates: Partial<LessonPlan>): Promise<LessonPlan | undefined>;
  deleteLessonPlan(id: string): Promise<boolean>;
  searchLessonPlans(query: string): Promise<LessonPlan[]>;
  getLessonPlansByStatus(status: string): Promise<LessonPlan[]>;
  moveLessonPlanToFolder(lessonPlanId: string, folderId: string | null): Promise<LessonPlan | undefined>;
  
  // Website Configuration CRUD operations
  getWebsiteConfig(configKey: string): Promise<WebsiteConfig | undefined>;
  getAllWebsiteConfigs(): Promise<WebsiteConfig[]>;
  createWebsiteConfig(config: InsertWebsiteConfig): Promise<WebsiteConfig>;
  updateWebsiteConfig(configKey: string, configValue: any, updatedBy: string): Promise<WebsiteConfig | undefined>;
  deleteWebsiteConfig(configKey: string): Promise<boolean>;

  // Program CRUD operations
  createProgram(program: InsertProgram): Promise<Program>;
  getProgram(id: string): Promise<Program | undefined>;
  getAllPrograms(): Promise<Program[]>;
  getProgramsByOwner(ownerId: string): Promise<Program[]>;
  updateProgram(id: string, updates: Partial<Program>): Promise<Program | undefined>;
  deleteProgram(id: string): Promise<boolean>;

  // Folder CRUD operations
  createFolder(folder: InsertFolder): Promise<Folder>;
  getFolder(id: string): Promise<Folder | undefined>;
  getFoldersByProgram(programId: string): Promise<Folder[]>;
  getFoldersByParent(parentFolderId: string): Promise<Folder[]>;
  updateFolder(id: string, updates: Partial<Folder>): Promise<Folder | undefined>;
  deleteFolder(id: string): Promise<boolean>;

  // Document CRUD operations
  createDocument(document: InsertDocument): Promise<Document>;
  getDocument(id: string): Promise<Document | undefined>;
  getDocumentsByFolder(folderId: string): Promise<Document[]>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined>;
  deleteDocument(id: string): Promise<boolean>;

  // Permission CRUD operations
  grantPermission(permission: InsertPermission): Promise<Permission>;
  revokePermission(id: string): Promise<boolean>;
  getPermissionsByResource(resourceType: string, resourceId: string): Promise<Permission[]>;
  getPermissionsByUser(userId: string): Promise<Permission[]>;
  getUserPermission(userId: string, resourceType: string, resourceId: string): Promise<Permission | undefined>;
  checkPermission(userId: string, resourceType: string, resourceId: string, requiredLevel: string): Promise<boolean>;

  // Shared Link CRUD operations
  createSharedLink(link: InsertSharedLink): Promise<SharedLink>;
  getSharedLink(token: string): Promise<SharedLink | undefined>;
  getSharedLinksByResource(resourceType: string, resourceId: string): Promise<SharedLink[]>;
  deleteSharedLink(id: string): Promise<boolean>;

  // Reference Material CRUD operations
  createReferenceMaterial(material: InsertReferenceMaterial): Promise<ReferenceMaterial>;
  getReferenceMaterial(id: string): Promise<ReferenceMaterial | undefined>;
  getAllReferenceMaterials(): Promise<ReferenceMaterial[]>;
  getReferenceMaterialsByOwner(ownerId: string): Promise<ReferenceMaterial[]>;
  getReferenceMaterialsByStatus(status: string): Promise<ReferenceMaterial[]>;
  getApprovedExpertMaterials(): Promise<ReferenceMaterial[]>;
  updateReferenceMaterial(id: string, updates: Partial<ReferenceMaterial>): Promise<ReferenceMaterial | undefined>;
  approveReferenceMaterial(id: string, approvedBy: string): Promise<ReferenceMaterial | undefined>;
  rejectReferenceMaterial(id: string, rejectionReason: string): Promise<ReferenceMaterial | undefined>;
  deleteReferenceMaterial(id: string): Promise<boolean>;
  searchReferenceMaterials(query: string, tags?: string[]): Promise<ReferenceMaterial[]>;

  // API Key operations for Odoo integration
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  verifyApiKey(keyHash: string): Promise<ApiKey | undefined>;
  updateApiKeyLastUsed(id: string): Promise<void>;
  getAllApiKeys(): Promise<ApiKey[]>;
  revokeApiKey(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private lessonPlans: Map<string, LessonPlan>;
  private websiteConfigs: Map<string, WebsiteConfig>;
  private programs: Map<string, Program>;
  private folders: Map<string, Folder>;
  private documents: Map<string, Document>;
  private permissions: Map<string, Permission>;
  private sharedLinks: Map<string, SharedLink>;
  private referenceMaterials: Map<string, ReferenceMaterial>;
  private apiKeys: Map<string, ApiKey>;

  constructor() {
    this.users = new Map();
    this.lessonPlans = new Map();
    this.websiteConfigs = new Map();
    this.programs = new Map();
    this.folders = new Map();
    this.documents = new Map();
    this.permissions = new Map();
    this.sharedLinks = new Map();
    this.referenceMaterials = new Map();
    this.apiKeys = new Map();
    this.initializeDefaultData();
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const buf = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${buf.toString("hex")}.${salt}`;
  }

  private async createDefaultAdminUser(): Promise<void> {
    // Check if admin user already exists
    const existingAdmin = await this.getUserByUsername("admin");
    if (existingAdmin) {
      return; // Admin already exists
    }

    // Create admin user with hashed password
    const hashedPassword = await this.hashPassword("admin123");
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      email: "admin@lyidinc.com",
      password: hashedPassword,
      firstName: "Admin",
      lastName: "User",
      profileImageUrl: null,
      isAdmin: true,
      odooId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.set(adminUser.id, adminUser);
    console.log("✅ Default admin user created - Username: admin, Password: admin123");
  }

  private async initializeDefaultWebsiteConfig(): Promise<void> {
    if (this.websiteConfigs.size > 0) {
      return; // Already initialized
    }

    const adminUser = await this.getUserByUsername("admin");
    const adminId = adminUser?.id || "system";

    const defaultConfigs: Array<Omit<WebsiteConfig, "id">> = [
      {
        configKey: "hero_title",
        configValue: "Tạo Giáo Án STEAM Bằng AI",
        configType: "text",
        description: "Tiêu đề chính trang chủ",
        updatedAt: new Date(),
        updatedBy: adminId,
      },
      {
        configKey: "hero_subtitle", 
        configValue: "Bằng AI",
        configType: "text",
        description: "Phụ đề màu vàng",
        updatedAt: new Date(),
        updatedBy: adminId,
      },
      {
        configKey: "hero_description",
        configValue: "Công cụ AI tiên tiến giúp giáo viên tạo giáo án STEAM chi tiết, bài tập thực hành, slide thuyết trình và kịch bản avatar 3D một cách tự động",
        configType: "text",
        description: "Mô tả trang chủ",
        updatedAt: new Date(),
        updatedBy: adminId,
      },
      {
        configKey: "features",
        configValue: [
          {
            title: "Giáo án chi tiết",
            description: "Tạo giáo án STEAM đầy đủ với mục tiêu, hoạt động và đánh giá",
            icon: "BookOpen"
          },
          {
            title: "Bài tập thực hành", 
            description: "Tự động tạo worksheet và bài tập phù hợp với độ tuổi",
            icon: "FileText"
          },
          {
            title: "Kịch bản 3D Avatar",
            description: "Tạo kịch bản cho avatar 3D hỗ trợ giảng dạy tương tác",
            icon: "Bot"
          }
        ],
        configType: "json",
        description: "Danh sách tính năng nổi bật",
        updatedAt: new Date(),
        updatedBy: adminId,
      },
      {
        configKey: "benefits",
        configValue: [
          {
            title: "Tiết kiệm thời gian",
            description: "Giảm 80% thời gian chuẩn bị giáo án",
            icon: "Zap"
          },
          {
            title: "Chất lượng cao",
            description: "Giáo án được tối ưu theo chuẩn giáo dục", 
            icon: "Award"
          },
          {
            title: "Cá nhân hóa",
            description: "Phù hợp với từng lớp học và học sinh",
            icon: "Users"
          },
          {
            title: "Công nghệ AI",
            description: "Sử dụng AI tiên tiến nhất hiện tại",
            icon: "Bot"
          }
        ],
        configType: "json",
        description: "Danh sách lợi ích cho giáo viên",
        updatedAt: new Date(),
        updatedBy: adminId,
      },
      {
        configKey: "demo_video_url",
        configValue: "",
        configType: "text",
        description: "Link video demo sản phẩm (YouTube, Vimeo, etc.)",
        updatedAt: new Date(),
        updatedBy: adminId,
      }
    ];

    defaultConfigs.forEach(config => {
      const fullConfig: WebsiteConfig = {
        ...config,
        id: randomUUID(),
      };
      this.websiteConfigs.set(config.configKey, fullConfig);
    });

    console.log("✅ Default website configuration initialized");
  }

  private async initializeDefaultData() {
    // Create default admin user
    await this.createDefaultAdminUser();
    
    // Initialize default website configuration
    await this.initializeDefaultWebsiteConfig();
    
    // Create a sample completed lesson plan for demonstration (only for admin)
    const adminUser = await this.getUserByUsername("admin");
    const adminUserId = adminUser?.id || null;
    
    const sampleLessonPlan: LessonPlan = {
      id: "sample-1",
      userId: adminUserId, // Assign to admin user only
      title: "Robot dọn rác thông minh",
      subject: "Khoa học tự nhiên tích hợp",
      ageGroup: "12-14",
      duration: {
        hoursPerSession: 2,
        sessionsPerWeek: 2,
        totalWeeks: 8
      },
      studentInfo: {
        ageGroup: "12-14",
        interests: ["Robot", "Môi trường", "Công nghệ"],
        priorKnowledge: "Đã học cơ bản về điện và lập trình Scratch",
        learningStyle: ["kinesthetic", "visual"]
      },
      teacherExperience: "partial",
      steamTopic: "Thiết kế và lập trình robot thu gom rác tự động để bảo vệ môi trường",
      learningSpace: {
        facilityLevel: "intermediate",
        equipment: ["Máy tính", "Robot giáo dục", "Arduino"],
        hasMultipleSpaces: true
      },
      teachingMethod: "project_based",
      learningActivities: {
        groupWork: true,
        individualWork: true,
        interactiveTools: ["Kahoot", "Scratch"],
        handsOnActivities: true,
        digitalTools: ["Tinkercad", "MIT App Inventor"]
      },
      assessmentActivities: {
        formativeAssessment: ["Quan sát hoạt động", "Peer feedback"],
        summativeAssessment: ["Dự án cuối khóa", "Presentation"],
        portfolioAssessment: true,
        peerAssessment: true,
        selfAssessment: false
      },
      generatedContent: {
        overview: "Chương trình Robot dọn rác thông minh được thiết kế để học sinh THCS khám phá và ứng dụng công nghệ robotics vào việc giải quyết vấn đề môi trường thực tế...",
        objectives: [
          "Hiểu nguyên lý hoạt động của robot và sensor",
          "Lập trình điều khiển robot cơ bản",
          "Thiết kế giải pháp cho vấn đề môi trường",
          "Phát triển kỹ năng làm việc nhóm và thuyết trình"
        ],
        weeklyBreakdown: [],
        materials: ["Robot kit", "Arduino board", "Sensors", "Laptops"],
        preparationSteps: [
          "Chuẩn bị robot kit và kiểm tra hoạt động",
          "Tải và cài đặt phần mềm lập trình", 
          "Thiết lập không gian thực hành an toàn"
        ],
        assessmentRubric: {}
      },
      worksheets: [],
      slides: [],
      speakerNotes: [],
      avatarScript: "Chào các em học sinh! Tôi là cô Alice, và hôm nay chúng ta sẽ bắt đầu hành trình thú vị để tạo ra những robot dọn rác thông minh...",
      status: "completed",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.lessonPlans.set(sampleLessonPlan.id, sampleLessonPlan);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.username === username) {
        return user;
      }
    }
    return undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return undefined;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date();
    const newUser: User = {
      id,
      username: userData.username,
      email: userData.email,
      password: userData.password,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      isAdmin: false,
      odooId: null,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    if (existingUser) {
      const updatedUser: User = {
        ...existingUser,
        ...userData,
        updatedAt: new Date(),
      };
      this.users.set(userData.id!, updatedUser);
      return updatedUser;
    } else {
      const newUser: User = {
        id: userData.id || randomUUID(),
        username: userData.username || "",
        email: userData.email || "",
        password: userData.password || "",
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        isAdmin: userData.isAdmin || false,
        odooId: userData.odooId || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.set(newUser.id, newUser);
      return newUser;
    }
  }

  async getUserByOdooId(odooId: number): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.odooId === odooId) {
        return user;
      }
    }
    return undefined;
  }

  async createOrUpdateSSOUser(odooId: number, email: string, firstName: string, lastName: string): Promise<User> {
    // Validate inputs
    if (!odooId || odooId <= 0) {
      throw new Error("Invalid Odoo user ID");
    }
    if (!email || email.length === 0) {
      throw new Error("Email is required");
    }
    
    // Normalize inputs
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedFirstName = firstName?.trim() || "";
    const normalizedLastName = lastName?.trim() || "";
    
    // Check if user exists by Odoo ID
    let existingUser = await this.getUserByOdooId(odooId);
    
    if (existingUser) {
      // Update existing user
      const updatedUser: User = {
        ...existingUser,
        email: normalizedEmail,
        firstName: normalizedFirstName || existingUser.firstName,
        lastName: normalizedLastName || existingUser.lastName,
        updatedAt: new Date(),
      };
      this.users.set(existingUser.id, updatedUser);
      console.log(`[Storage] Updated SSO user ${existingUser.id} (Odoo ID: ${odooId})`);
      return updatedUser;
    }
    
    // Check for email conflicts with existing users
    const existingEmailUser = await this.getUserByEmail(normalizedEmail);
    if (existingEmailUser) {
      // If email exists but odooId is null, link this user to Odoo
      if (!existingEmailUser.odooId) {
        const linkedUser: User = {
          ...existingEmailUser,
          odooId,
          updatedAt: new Date(),
        };
        this.users.set(existingEmailUser.id, linkedUser);
        console.log(`[Storage] Linked existing user ${existingEmailUser.id} to Odoo ID ${odooId}`);
        return linkedUser;
      }
      
      throw new Error(`Email ${normalizedEmail} already associated with a different Odoo user`);
    }
    
    // Create new user
    const id = randomUUID();
    const username = `odoo_${odooId}`;
    const password = await this.hashPassword(randomBytes(32).toString('hex')); // Random password for SSO users
    
    const newUser: User = {
      id,
      username,
      email: normalizedEmail,
      password,
      firstName: normalizedFirstName,
      lastName: normalizedLastName,
      profileImageUrl: null,
      isAdmin: false,
      odooId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.users.set(id, newUser);
    console.log(`[Storage] Created new SSO user ${id} (Odoo ID: ${odooId}, email: ${normalizedEmail})`);
    return newUser;
  }

  async createLessonPlan(insertLessonPlan: InsertLessonPlan): Promise<LessonPlan> {
    const id = randomUUID();
    const now = new Date();
    const lessonPlan: LessonPlan = { 
      ...insertLessonPlan, 
      id, 
      status: insertLessonPlan.status || 'draft',
      createdAt: now, 
      updatedAt: now 
    };
    this.lessonPlans.set(id, lessonPlan);
    return lessonPlan;
  }

  async getLessonPlan(id: string): Promise<LessonPlan | undefined> {
    return this.lessonPlans.get(id);
  }

  async getAllLessonPlans(): Promise<LessonPlan[]> {
    return Array.from(this.lessonPlans.values()).sort(
      (a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)
    );
  }

  async getLessonPlansByUser(userId: string): Promise<LessonPlan[]> {
    return Array.from(this.lessonPlans.values()).filter(
      (lessonPlan) => lessonPlan.userId === userId
    ).sort(
      (a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)
    );
  }

  async getLessonPlansByFolder(folderId: string): Promise<LessonPlan[]> {
    return Array.from(this.lessonPlans.values()).filter(
      (lessonPlan) => lessonPlan.folderId === folderId
    ).sort(
      (a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)
    );
  }

  async updateLessonPlan(id: string, updates: Partial<LessonPlan>): Promise<LessonPlan | undefined> {
    console.log(`[DEBUG] Updating lesson plan ${id} with updates:`, Object.keys(updates));
    
    const existing = this.lessonPlans.get(id);
    if (!existing) {
      console.log(`[DEBUG] Lesson plan ${id} not found`);
      return undefined;
    }

    const updated: LessonPlan = {
      ...existing,
      ...updates,
      updatedAt: new Date()
    };
    
    console.log(`[DEBUG] Updated lesson plan ${id} status: ${updated.status}`);
    this.lessonPlans.set(id, updated);
    return updated;
  }

  async deleteLessonPlan(id: string): Promise<boolean> {
    return this.lessonPlans.delete(id);
  }

  async searchLessonPlans(query: string): Promise<LessonPlan[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.lessonPlans.values()).filter(
      (lessonPlan) =>
        lessonPlan.title.toLowerCase().includes(lowercaseQuery) ||
        lessonPlan.subject.toLowerCase().includes(lowercaseQuery) ||
        lessonPlan.steamTopic.toLowerCase().includes(lowercaseQuery)
    ).sort(
      (a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)
    );
  }

  async getLessonPlansByStatus(status: string): Promise<LessonPlan[]> {
    return Array.from(this.lessonPlans.values()).filter(
      (lessonPlan) => lessonPlan.status === status
    ).sort(
      (a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)
    );
  }

  async moveLessonPlanToFolder(lessonPlanId: string, folderId: string | null): Promise<LessonPlan | undefined> {
    const existing = this.lessonPlans.get(lessonPlanId);
    if (!existing) {
      return undefined;
    }

    const updated: LessonPlan = {
      ...existing,
      folderId: folderId || null,
      updatedAt: new Date(),
    };
    this.lessonPlans.set(lessonPlanId, updated);
    return updated;
  }

  // Website Configuration CRUD operations
  async getWebsiteConfig(configKey: string): Promise<WebsiteConfig | undefined> {
    return this.websiteConfigs.get(configKey);
  }

  async getAllWebsiteConfigs(): Promise<WebsiteConfig[]> {
    return Array.from(this.websiteConfigs.values()).sort(
      (a, b) => a.configKey.localeCompare(b.configKey)
    );
  }

  async createWebsiteConfig(configData: InsertWebsiteConfig): Promise<WebsiteConfig> {
    const config: WebsiteConfig = {
      id: randomUUID(),
      ...configData,
      updatedAt: new Date(),
    };
    this.websiteConfigs.set(config.configKey, config);
    return config;
  }

  async updateWebsiteConfig(configKey: string, configValue: any, updatedBy: string): Promise<WebsiteConfig | undefined> {
    const existing = this.websiteConfigs.get(configKey);
    if (!existing) return undefined;

    const updated: WebsiteConfig = {
      ...existing,
      configValue,
      updatedBy,
      updatedAt: new Date(),
    };
    
    this.websiteConfigs.set(configKey, updated);
    return updated;
  }

  async deleteWebsiteConfig(configKey: string): Promise<boolean> {
    return this.websiteConfigs.delete(configKey);
  }

  // Program operations
  async createProgram(program: InsertProgram): Promise<Program> {
    const newProgram: Program = {
      id: randomUUID(),
      ...program,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.programs.set(newProgram.id, newProgram);
    return newProgram;
  }

  async getProgram(id: string): Promise<Program | undefined> {
    return this.programs.get(id);
  }

  async getAllPrograms(): Promise<Program[]> {
    return Array.from(this.programs.values());
  }

  async getProgramsByOwner(ownerId: string): Promise<Program[]> {
    return Array.from(this.programs.values()).filter(p => p.ownerId === ownerId);
  }

  async updateProgram(id: string, updates: Partial<Program>): Promise<Program | undefined> {
    const existing = this.programs.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.programs.set(id, updated);
    return updated;
  }

  async deleteProgram(id: string): Promise<boolean> {
    return this.programs.delete(id);
  }

  // Folder operations
  async createFolder(folder: InsertFolder): Promise<Folder> {
    const newFolder: Folder = {
      id: randomUUID(),
      ...folder,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.folders.set(newFolder.id, newFolder);
    return newFolder;
  }

  async getFolder(id: string): Promise<Folder | undefined> {
    return this.folders.get(id);
  }

  async getFoldersByProgram(programId: string): Promise<Folder[]> {
    return Array.from(this.folders.values()).filter(f => f.programId === programId);
  }

  async getFoldersByParent(parentFolderId: string): Promise<Folder[]> {
    return Array.from(this.folders.values()).filter(f => f.parentFolderId === parentFolderId);
  }

  async updateFolder(id: string, updates: Partial<Folder>): Promise<Folder | undefined> {
    const existing = this.folders.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.folders.set(id, updated);
    return updated;
  }

  async deleteFolder(id: string): Promise<boolean> {
    // Check if folder exists
    const folder = this.folders.get(id);
    if (!folder) {
      return false;
    }
    
    // Recursively delete subfolders and documents
    const deleteFolderRecursive = (folderId: string): void => {
      // Find all subfolders
      const subfolders = Array.from(this.folders.values()).filter(f => f.parentFolderId === folderId);
      
      // Recursively delete each subfolder
      for (const subfolder of subfolders) {
        deleteFolderRecursive(subfolder.id);
      }
      
      // Delete all documents in this folder
      const documentsToDelete = Array.from(this.documents.values()).filter(d => d.folderId === folderId);
      documentsToDelete.forEach(doc => this.documents.delete(doc.id));
      
      // Delete the folder itself
      this.folders.delete(folderId);
    };
    
    deleteFolderRecursive(id);
    return true;
  }

  // Document operations
  async createDocument(document: InsertDocument): Promise<Document> {
    const newDocument: Document = {
      id: randomUUID(),
      ...document,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.documents.set(newDocument.id, newDocument);
    return newDocument;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getDocumentsByFolder(folderId: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(d => d.folderId === folderId);
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const existing = this.documents.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.documents.set(id, updated);
    return updated;
  }

  async deleteDocument(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }

  // Permission operations
  async grantPermission(permissionData: InsertPermission): Promise<Permission> {
    const id = randomUUID();
    const newPermission: Permission = {
      id,
      ...permissionData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.permissions.set(id, newPermission);
    return newPermission;
  }

  async revokePermission(id: string): Promise<boolean> {
    return this.permissions.delete(id);
  }

  async getPermissionsByResource(resourceType: string, resourceId: string): Promise<Permission[]> {
    return Array.from(this.permissions.values()).filter(
      p => p.resourceType === resourceType && p.resourceId === resourceId
    );
  }

  async getPermissionsByUser(userId: string): Promise<Permission[]> {
    return Array.from(this.permissions.values()).filter(p => p.userId === userId);
  }

  async getUserPermission(userId: string, resourceType: string, resourceId: string): Promise<Permission | undefined> {
    return Array.from(this.permissions.values()).find(
      p => p.userId === userId && p.resourceType === resourceType && p.resourceId === resourceId
    );
  }

  async checkPermission(userId: string, resourceType: string, resourceId: string, requiredLevel: string): Promise<boolean> {
    const permission = await this.getUserPermission(userId, resourceType, resourceId);
    if (!permission) return false;
    
    const levels = ['viewer', 'editor', 'admin'];
    const userLevel = levels.indexOf(permission.permissionLevel);
    const required = levels.indexOf(requiredLevel);
    
    return userLevel >= required;
  }

  // Shared Link operations
  async createSharedLink(linkData: InsertSharedLink): Promise<SharedLink> {
    const id = randomUUID();
    const newLink: SharedLink = {
      id,
      ...linkData,
      createdAt: new Date(),
    };
    this.sharedLinks.set(id, newLink);
    return newLink;
  }

  async getSharedLink(token: string): Promise<SharedLink | undefined> {
    return Array.from(this.sharedLinks.values()).find(l => l.token === token);
  }

  async getSharedLinksByResource(resourceType: string, resourceId: string): Promise<SharedLink[]> {
    return Array.from(this.sharedLinks.values()).filter(
      l => l.resourceType === resourceType && l.resourceId === resourceId
    );
  }

  async deleteSharedLink(id: string): Promise<boolean> {
    return this.sharedLinks.delete(id);
  }

  // Reference Material operations
  async createReferenceMaterial(material: InsertReferenceMaterial): Promise<ReferenceMaterial> {
    const id = randomUUID();
    const newMaterial: ReferenceMaterial = {
      id,
      ...material,
      uploadedAt: new Date(),
      approvedAt: null,
      approvedBy: null,
    };
    this.referenceMaterials.set(id, newMaterial);
    return newMaterial;
  }

  async getReferenceMaterial(id: string): Promise<ReferenceMaterial | undefined> {
    return this.referenceMaterials.get(id);
  }

  async getAllReferenceMaterials(): Promise<ReferenceMaterial[]> {
    return Array.from(this.referenceMaterials.values());
  }

  async getReferenceMaterialsByOwner(ownerId: string): Promise<ReferenceMaterial[]> {
    return Array.from(this.referenceMaterials.values()).filter(m => m.ownerId === ownerId);
  }

  async getReferenceMaterialsByStatus(status: string): Promise<ReferenceMaterial[]> {
    return Array.from(this.referenceMaterials.values()).filter(m => m.status === status);
  }

  async getApprovedExpertMaterials(): Promise<ReferenceMaterial[]> {
    return Array.from(this.referenceMaterials.values()).filter(
      m => m.status === "approved" && m.category === "expert"
    );
  }

  async updateReferenceMaterial(id: string, updates: Partial<ReferenceMaterial>): Promise<ReferenceMaterial | undefined> {
    const existing = this.referenceMaterials.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.referenceMaterials.set(id, updated);
    return updated;
  }

  async approveReferenceMaterial(id: string, approvedBy: string): Promise<ReferenceMaterial | undefined> {
    const existing = this.referenceMaterials.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      status: "approved",
      approvedAt: new Date(),
      approvedBy: approvedBy
    };
    this.referenceMaterials.set(id, updated);
    return updated;
  }

  async rejectReferenceMaterial(id: string, rejectionReason: string): Promise<ReferenceMaterial | undefined> {
    const existing = this.referenceMaterials.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      status: "rejected",
      rejectionReason: rejectionReason
    };
    this.referenceMaterials.set(id, updated);
    return updated;
  }

  async deleteReferenceMaterial(id: string): Promise<boolean> {
    return this.referenceMaterials.delete(id);
  }

  async searchReferenceMaterials(query: string, tags?: string[]): Promise<ReferenceMaterial[]> {
    return Array.from(this.referenceMaterials.values()).filter(m => {
      const matchesQuery = !query || 
        m.title.toLowerCase().includes(query.toLowerCase()) ||
        (m.description && m.description.toLowerCase().includes(query.toLowerCase()));
      
      const matchesTags = !tags || tags.length === 0 ||
        (m.tags && tags.some(tag => m.tags!.includes(tag)));
      
      return matchesQuery && matchesTags;
    });
  }

  // API Key CRUD operations for Odoo integration
  async createApiKey(apiKey: InsertApiKey): Promise<ApiKey> {
    const id = randomUUID();
    const newKey: ApiKey = {
      id,
      ...apiKey,
      createdAt: new Date(),
      lastUsedAt: null,
    };
    this.apiKeys.set(id, newKey);
    return newKey;
  }

  async verifyApiKey(keyHash: string): Promise<ApiKey | undefined> {
    const key = Array.from(this.apiKeys.values()).find(
      k => k.keyHash === keyHash && k.isActive
    );
    
    // Check if key has expired
    if (key && key.expiresAt && new Date(key.expiresAt) < new Date()) {
      return undefined;
    }
    
    return key;
  }

  async updateApiKeyLastUsed(id: string): Promise<void> {
    const key = this.apiKeys.get(id);
    if (key) {
      key.lastUsedAt = new Date();
      this.apiKeys.set(id, key);
    }
  }

  async getAllApiKeys(): Promise<ApiKey[]> {
    return Array.from(this.apiKeys.values());
  }

  async revokeApiKey(id: string): Promise<boolean> {
    const key = this.apiKeys.get(id);
    if (key) {
      key.isActive = false;
      this.apiKeys.set(id, key);
      return true;
    }
    return false;
  }
}

// Database implementation using Drizzle ORM
import { db } from "./db";
import { 
  users as usersTable, 
  lessonPlans as lessonPlansTable, 
  websiteConfig as websiteConfigsTable,
  programs as programsTable,
  folders as foldersTable,
  documents as documentsTable,
  permissions as permissionsTable,
  sharedLinks as sharedLinksTable,
  referenceMaterials as referenceMaterialsTable,
  apiKeys as apiKeysTable
} from "@shared/schema";
import { eq, sql, and } from "drizzle-orm";

export class DatabaseStorage implements IStorage {
  constructor() {
    this.initializeDefaultData();
  }

  // User CRUD operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username));
      return user || undefined;
    } catch (error) {
      console.error(`[Storage] Error getting user by username ${username}:`, error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
    return user || undefined;
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    try {
      console.log(`[Storage] Creating user: ${userData.username}, email: ${userData.email}`);
      const [user] = await db.insert(usersTable).values({
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();
      console.log(`[Storage] User created successfully: ${user.id}`);
      return user;
    } catch (error) {
      console.error(`[Storage] Error creating user ${userData.username}:`, error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`[Storage] Error details:`, errorMessage);
      throw new Error(`Failed to create user: ${errorMessage}`);
    }
  }

  async updateUser(id: string, updates: Partial<Omit<User, 'id'>>): Promise<User | undefined> {
    const [user] = await db.update(usersTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(usersTable.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(usersTable).where(eq(usersTable.id, id));
    return result.rowCount! > 0;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(usersTable);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = userData.id ? await this.getUser(userData.id) : undefined;
    
    if (existingUser) {
      const [updatedUser] = await db.update(usersTable)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(usersTable.id, userData.id!))
        .returning();
      return updatedUser;
    } else {
      const [newUser] = await db.insert(usersTable).values({
        ...userData,
        id: userData.id || undefined,
        username: userData.username || "",
        email: userData.email || "",
        password: userData.password || "",
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        isAdmin: userData.isAdmin || false,
        odooId: userData.odooId || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).returning();
      return newUser;
    }
  }

  async getUserByOdooId(odooId: number): Promise<User | undefined> {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.odooId, odooId));
    return user || undefined;
  }

  async createOrUpdateSSOUser(odooId: number, email: string, firstName: string, lastName: string): Promise<User> {
    // Validate inputs
    if (!odooId || odooId <= 0) {
      throw new Error("Invalid Odoo user ID");
    }
    if (!email || email.length === 0) {
      throw new Error("Email is required");
    }
    
    // Normalize inputs
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedFirstName = firstName?.trim() || "";
    const normalizedLastName = lastName?.trim() || "";
    
    // Check if user exists by Odoo ID
    let existingUser = await this.getUserByOdooId(odooId);
    
    if (existingUser) {
      // Update existing user
      const [updatedUser] = await db.update(usersTable)
        .set({ 
          email: normalizedEmail,
          firstName: normalizedFirstName || existingUser.firstName,
          lastName: normalizedLastName || existingUser.lastName,
          updatedAt: new Date()
        })
        .where(eq(usersTable.id, existingUser.id))
        .returning();
      console.log(`[Storage] Updated SSO user ${existingUser.id} (Odoo ID: ${odooId})`);
      return updatedUser;
    }
    
    // Check for email conflicts with existing users
    const existingEmailUser = await this.getUserByEmail(normalizedEmail);
    if (existingEmailUser) {
      // If email exists but odooId is null, link this user to Odoo
      if (!existingEmailUser.odooId) {
        const [linkedUser] = await db.update(usersTable)
          .set({ 
            odooId,
            updatedAt: new Date()
          })
          .where(eq(usersTable.id, existingEmailUser.id))
          .returning();
        console.log(`[Storage] Linked existing user ${existingEmailUser.id} to Odoo ID ${odooId}`);
        return linkedUser;
      }
      
      throw new Error(`Email ${normalizedEmail} already associated with a different Odoo user`);
    }
    
    // Create new user
    const username = `odoo_${odooId}`;
    const password = randomBytes(32).toString('hex'); // Random password for SSO users
    
    const [newUser] = await db.insert(usersTable).values({
      username,
      email: normalizedEmail,
      password,
      firstName: normalizedFirstName,
      lastName: normalizedLastName,
      profileImageUrl: null,
      isAdmin: false,
      odooId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    console.log(`[Storage] Created new SSO user ${newUser.id} (Odoo ID: ${odooId}, email: ${normalizedEmail})`);
    return newUser;
  }

  // Lesson Plan CRUD operations
  async createLessonPlan(lessonPlan: Omit<LessonPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<LessonPlan> {
    const [plan] = await db.insert(lessonPlansTable).values({
      ...lessonPlan,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return plan;
  }

  async getLessonPlan(id: string): Promise<LessonPlan | undefined> {
    const [plan] = await db.select().from(lessonPlansTable).where(eq(lessonPlansTable.id, id));
    return plan || undefined;
  }

  async getAllLessonPlans(): Promise<LessonPlan[]> {
    return await db.select().from(lessonPlansTable).orderBy(lessonPlansTable.updatedAt);
  }

  async getLessonPlansByUser(userId: string): Promise<LessonPlan[]> {
    return await db.select().from(lessonPlansTable).where(eq(lessonPlansTable.userId, userId));
  }

  async updateLessonPlan(id: string, updates: Partial<LessonPlan>): Promise<LessonPlan | undefined> {
    console.log(`[DEBUG] Updating lesson plan ${id} with updates:`, Object.keys(updates));
    
    const [plan] = await db.update(lessonPlansTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(lessonPlansTable.id, id))
      .returning();
    
    console.log(`[DEBUG] Updated lesson plan ${id} status: ${plan?.status}`);
    return plan || undefined;
  }

  async deleteLessonPlan(id: string): Promise<boolean> {
    const result = await db.delete(lessonPlansTable).where(eq(lessonPlansTable.id, id));
    return result.rowCount! > 0;
  }

  async searchLessonPlans(query: string): Promise<LessonPlan[]> {
    // Simple search using ILIKE for PostgreSQL
    const searchPattern = `%${query}%`;
    return await db.select().from(lessonPlansTable)
      .where(sql`${lessonPlansTable.title} ILIKE ${searchPattern} 
                 OR ${lessonPlansTable.subject} ILIKE ${searchPattern}
                 OR ${lessonPlansTable.steamTopic} ILIKE ${searchPattern}`);
  }

  async getLessonPlansByStatus(status: string): Promise<LessonPlan[]> {
    return await db.select().from(lessonPlansTable).where(eq(lessonPlansTable.status, status));
  }

  async getLessonPlansByFolder(folderId: string): Promise<LessonPlan[]> {
    return await db.select().from(lessonPlansTable).where(eq(lessonPlansTable.folderId, folderId));
  }

  async moveLessonPlanToFolder(lessonPlanId: string, folderId: string | null): Promise<LessonPlan | undefined> {
    const [plan] = await db.update(lessonPlansTable)
      .set({ folderId, updatedAt: new Date() })
      .where(eq(lessonPlansTable.id, lessonPlanId))
      .returning();
    return plan || undefined;
  }

  // Website Configuration CRUD operations
  async getWebsiteConfig(configKey: string): Promise<WebsiteConfig | undefined> {
    const [config] = await db.select().from(websiteConfigsTable).where(eq(websiteConfigsTable.configKey, configKey));
    return config || undefined;
  }

  async getAllWebsiteConfigs(): Promise<WebsiteConfig[]> {
    return await db.select().from(websiteConfigsTable);
  }

  async createWebsiteConfig(config: Omit<WebsiteConfig, 'id' | 'updatedAt'>): Promise<WebsiteConfig> {
    const [newConfig] = await db.insert(websiteConfigsTable).values({
      ...config,
      updatedAt: new Date()
    }).returning();
    return newConfig;
  }

  async updateWebsiteConfig(configKey: string, updates: Partial<Omit<WebsiteConfig, 'id' | 'configKey'>>): Promise<WebsiteConfig | undefined> {
    const [config] = await db.update(websiteConfigsTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(websiteConfigsTable.configKey, configKey))
      .returning();
    return config || undefined;
  }

  async deleteWebsiteConfig(configKey: string): Promise<boolean> {
    const result = await db.delete(websiteConfigsTable).where(eq(websiteConfigsTable.configKey, configKey));
    return result.rowCount! > 0;
  }

  // Program CRUD operations
  async createProgram(program: Omit<Program, 'id' | 'createdAt' | 'updatedAt'>): Promise<Program> {
    const [newProgram] = await db.insert(programsTable).values({
      ...program,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return newProgram;
  }

  async getProgram(id: string): Promise<Program | undefined> {
    const [program] = await db.select().from(programsTable).where(eq(programsTable.id, id));
    return program || undefined;
  }

  async getAllPrograms(): Promise<Program[]> {
    return await db.select().from(programsTable);
  }

  async getProgramsByOwner(ownerId: string): Promise<Program[]> {
    return await db.select().from(programsTable).where(eq(programsTable.ownerId, ownerId));
  }

  async updateProgram(id: string, updates: Partial<Program>): Promise<Program | undefined> {
    const [program] = await db.update(programsTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(programsTable.id, id))
      .returning();
    return program || undefined;
  }

  async deleteProgram(id: string): Promise<boolean> {
    const result = await db.delete(programsTable).where(eq(programsTable.id, id));
    return result.rowCount! > 0;
  }

  // Folder CRUD operations
  async createFolder(folder: Omit<Folder, 'id' | 'createdAt' | 'updatedAt'>): Promise<Folder> {
    const [newFolder] = await db.insert(foldersTable).values({
      ...folder,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return newFolder;
  }

  async getFolder(id: string): Promise<Folder | undefined> {
    const [folder] = await db.select().from(foldersTable).where(eq(foldersTable.id, id));
    return folder || undefined;
  }

  async getFoldersByProgram(programId: string): Promise<Folder[]> {
    return await db.select().from(foldersTable).where(eq(foldersTable.programId, programId));
  }

  async getFoldersByParent(parentFolderId: string): Promise<Folder[]> {
    return await db.select().from(foldersTable).where(eq(foldersTable.parentFolderId, parentFolderId));
  }

  async updateFolder(id: string, updates: Partial<Folder>): Promise<Folder | undefined> {
    const [folder] = await db.update(foldersTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(foldersTable.id, id))
      .returning();
    return folder || undefined;
  }

  async deleteFolder(id: string): Promise<boolean> {
    // Check if folder exists
    const folder = await this.getFolder(id);
    if (!folder) {
      return false;
    }
    
    // Use transaction for atomic cascade delete
    await db.transaction(async (tx) => {
      // Recursively delete subfolders and documents
      const deleteFolderRecursive = async (folderId: string): Promise<void> => {
        // Find all subfolders
        const subfolders = await tx.select().from(foldersTable).where(eq(foldersTable.parentFolderId, folderId));
        
        // Recursively delete each subfolder
        for (const subfolder of subfolders) {
          await deleteFolderRecursive(subfolder.id);
        }
        
        // Delete all documents in this folder
        await tx.delete(documentsTable).where(eq(documentsTable.folderId, folderId));
        
        // Delete the folder itself
        await tx.delete(foldersTable).where(eq(foldersTable.id, folderId));
      };
      
      await deleteFolderRecursive(id);
    });
    
    return true;
  }

  // Document CRUD operations
  async createDocument(document: Omit<Document, 'id' | 'createdAt' | 'updatedAt'>): Promise<Document> {
    const [newDocument] = await db.insert(documentsTable).values({
      ...document,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return newDocument;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    const [document] = await db.select().from(documentsTable).where(eq(documentsTable.id, id));
    return document || undefined;
  }

  async getDocumentsByFolder(folderId: string): Promise<Document[]> {
    return await db.select().from(documentsTable).where(eq(documentsTable.folderId, folderId));
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const [document] = await db.update(documentsTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(documentsTable.id, id))
      .returning();
    return document || undefined;
  }

  async deleteDocument(id: string): Promise<boolean> {
    const result = await db.delete(documentsTable).where(eq(documentsTable.id, id));
    return result.rowCount! > 0;
  }

  // Permission operations
  async grantPermission(permissionData: InsertPermission): Promise<Permission> {
    const [newPermission] = await db.insert(permissionsTable).values({
      ...permissionData,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return newPermission;
  }

  async revokePermission(id: string): Promise<boolean> {
    const result = await db.delete(permissionsTable).where(eq(permissionsTable.id, id));
    return result.rowCount! > 0;
  }

  async getPermissionsByResource(resourceType: string, resourceId: string): Promise<Permission[]> {
    return await db.select().from(permissionsTable).where(
      and(
        eq(permissionsTable.resourceType, resourceType),
        eq(permissionsTable.resourceId, resourceId)
      )
    );
  }

  async getPermissionsByUser(userId: string): Promise<Permission[]> {
    return await db.select().from(permissionsTable).where(eq(permissionsTable.userId, userId));
  }

  async getUserPermission(userId: string, resourceType: string, resourceId: string): Promise<Permission | undefined> {
    const [permission] = await db.select().from(permissionsTable).where(
      and(
        eq(permissionsTable.userId, userId),
        eq(permissionsTable.resourceType, resourceType),
        eq(permissionsTable.resourceId, resourceId)
      )
    );
    return permission || undefined;
  }

  async checkPermission(userId: string, resourceType: string, resourceId: string, requiredLevel: string): Promise<boolean> {
    // Check if user owns the resource
    let resource: any;
    if (resourceType === 'program') {
      resource = await this.getProgram(resourceId);
    } else if (resourceType === 'folder') {
      resource = await this.getFolder(resourceId);
    } else if (resourceType === 'document') {
      resource = await this.getDocument(resourceId);
    }
    
    if (resource && resource.ownerId === userId) {
      return true; // Owner has all permissions
    }

    // Check explicit permission
    const permission = await this.getUserPermission(userId, resourceType, resourceId);
    if (!permission) return false;
    
    const levels = ['viewer', 'editor', 'admin'];
    const userLevel = levels.indexOf(permission.permissionLevel);
    const required = levels.indexOf(requiredLevel);
    
    return userLevel >= required;
  }

  // Shared Link operations
  async createSharedLink(linkData: InsertSharedLink): Promise<SharedLink> {
    const [newLink] = await db.insert(sharedLinksTable).values({
      ...linkData,
      createdAt: new Date()
    }).returning();
    return newLink;
  }

  async getSharedLink(token: string): Promise<SharedLink | undefined> {
    const [link] = await db.select().from(sharedLinksTable).where(eq(sharedLinksTable.token, token));
    return link || undefined;
  }

  async getSharedLinksByResource(resourceType: string, resourceId: string): Promise<SharedLink[]> {
    return await db.select().from(sharedLinksTable).where(
      and(
        eq(sharedLinksTable.resourceType, resourceType),
        eq(sharedLinksTable.resourceId, resourceId)
      )
    );
  }

  async deleteSharedLink(id: string): Promise<boolean> {
    const result = await db.delete(sharedLinksTable).where(eq(sharedLinksTable.id, id));
    return result.rowCount! > 0;
  }

  // Reference Material operations
  async createReferenceMaterial(material: InsertReferenceMaterial): Promise<ReferenceMaterial> {
    const [created] = await db.insert(referenceMaterialsTable).values(material).returning();
    return created;
  }

  async getReferenceMaterial(id: string): Promise<ReferenceMaterial | undefined> {
    const [material] = await db.select().from(referenceMaterialsTable).where(eq(referenceMaterialsTable.id, id));
    return material || undefined;
  }

  async getAllReferenceMaterials(): Promise<ReferenceMaterial[]> {
    return await db.select().from(referenceMaterialsTable);
  }

  async getReferenceMaterialsByOwner(ownerId: string): Promise<ReferenceMaterial[]> {
    return await db.select().from(referenceMaterialsTable).where(eq(referenceMaterialsTable.ownerId, ownerId));
  }

  async getReferenceMaterialsByStatus(status: string): Promise<ReferenceMaterial[]> {
    return await db.select().from(referenceMaterialsTable).where(eq(referenceMaterialsTable.status, status));
  }

  async getApprovedExpertMaterials(): Promise<ReferenceMaterial[]> {
    return await db.select().from(referenceMaterialsTable).where(
      and(
        eq(referenceMaterialsTable.status, "approved"),
        eq(referenceMaterialsTable.category, "expert")
      )
    );
  }

  async updateReferenceMaterial(id: string, updates: Partial<ReferenceMaterial>): Promise<ReferenceMaterial | undefined> {
    const [updated] = await db.update(referenceMaterialsTable)
      .set(updates)
      .where(eq(referenceMaterialsTable.id, id))
      .returning();
    return updated || undefined;
  }

  async approveReferenceMaterial(id: string, approvedBy: string): Promise<ReferenceMaterial | undefined> {
    const [approved] = await db.update(referenceMaterialsTable)
      .set({
        status: "approved",
        approvedAt: new Date(),
        approvedBy: approvedBy
      })
      .where(eq(referenceMaterialsTable.id, id))
      .returning();
    return approved || undefined;
  }

  async rejectReferenceMaterial(id: string, rejectionReason: string): Promise<ReferenceMaterial | undefined> {
    const [rejected] = await db.update(referenceMaterialsTable)
      .set({
        status: "rejected",
        rejectionReason: rejectionReason
      })
      .where(eq(referenceMaterialsTable.id, id))
      .returning();
    return rejected || undefined;
  }

  async deleteReferenceMaterial(id: string): Promise<boolean> {
    const result = await db.delete(referenceMaterialsTable).where(eq(referenceMaterialsTable.id, id));
    return result.rowCount! > 0;
  }

  async searchReferenceMaterials(query: string, tags?: string[]): Promise<ReferenceMaterial[]> {
    let conditions = [];
    
    // Search in title and description
    if (query) {
      conditions.push(
        sql`(${referenceMaterialsTable.title} ILIKE ${`%${query}%`} OR ${referenceMaterialsTable.description} ILIKE ${`%${query}%`})`
      );
    }
    
    // Filter by tags if provided
    if (tags && tags.length > 0) {
      conditions.push(
        sql`${referenceMaterialsTable.tags} && ${tags}`
      );
    }
    
    if (conditions.length === 0) {
      return await this.getAllReferenceMaterials();
    }
    
    return await db.select().from(referenceMaterialsTable).where(and(...conditions));
  }

  // API Key CRUD operations for Odoo integration
  async createApiKey(apiKey: InsertApiKey): Promise<ApiKey> {
    const [newKey] = await db.insert(apiKeysTable).values({
      ...apiKey,
      createdAt: new Date()
    }).returning();
    return newKey;
  }

  async verifyApiKey(keyHash: string): Promise<ApiKey | undefined> {
    const [key] = await db.select().from(apiKeysTable)
      .where(and(
        eq(apiKeysTable.keyHash, keyHash),
        eq(apiKeysTable.isActive, true)
      ));
    
    // Check if key has expired
    if (key && key.expiresAt && new Date(key.expiresAt) < new Date()) {
      return undefined;
    }
    
    return key || undefined;
  }

  async updateApiKeyLastUsed(id: string): Promise<void> {
    await db.update(apiKeysTable)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiKeysTable.id, id));
  }

  async getAllApiKeys(): Promise<ApiKey[]> {
    return await db.select().from(apiKeysTable);
  }

  async revokeApiKey(id: string): Promise<boolean> {
    const result = await db.update(apiKeysTable)
      .set({ isActive: false })
      .where(eq(apiKeysTable.id, id));
    return result.rowCount! > 0;
  }

  // Initialize default data
  private async initializeDefaultData() {
    await this.createDefaultAdminUser();
    await this.initializeDefaultWebsiteConfig();
    await this.createSampleLessonPlan();
  }

  private async createDefaultAdminUser() {
    try {
      const existingAdmin = await this.getUserByUsername("admin");
      if (!existingAdmin) {
        // Generate proper scrypt hash for admin123
        const { scrypt, randomBytes } = await import("crypto");
        const { promisify } = await import("util");
        const scryptAsync = promisify(scrypt);
        
        const salt = randomBytes(16).toString("hex");
        const buf = (await scryptAsync("admin123", salt, 64)) as Buffer;
        const hashedPassword = `${buf.toString("hex")}.${salt}`;
        
        await this.createUser({
          username: "admin",
          email: "admin@giaoanai.com",
          password: hashedPassword, // proper scrypt format
          firstName: "Admin",
          lastName: "User",
          profileImageUrl: null,
          isAdmin: true,
          odooId: null
        });
        console.log("✅ Default admin user created - Username: admin, Password: admin123");
      }
    } catch (error) {
      console.error("Error creating default admin user:", error);
    }
  }

  private async initializeDefaultWebsiteConfig() {
    try {
      const existingConfig = await this.getWebsiteConfig("hero-section");
      if (!existingConfig) {
        await this.createWebsiteConfig({
          configKey: "hero-section",
          configValue: {
            benefits: [
              {
                title: "Tiết kiệm thời gian",
                description: "Tạo giáo án STEAM chỉ trong 2-3 phút thay vì hàng giờ"
              },
              {
                title: "Nội dung chất lượng",
                description: "Được thiết kế bởi các chuyên gia giáo dục và AI tiên tiến"
              },
              {
                title: "Tùy chỉnh linh hoạt",
                description: "Điều chỉnh theo độ tuổi, môn học và sở thích học sinh"
              }
            ],
            demoVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
          },
          configType: "json",
          description: "Hero section configuration for landing page",
          updatedBy: null
        });
        console.log("✅ Default website configuration initialized");
      }
    } catch (error) {
      console.error("Error initializing website config:", error);
    }
  }

  private async createSampleLessonPlan() {
    try {
      const existing = await this.getLessonPlan("sample-1");
      if (!existing) {
        // Get admin user to assign sample lesson plan
        const adminUser = await this.getUserByUsername("admin");
        const adminUserId = adminUser?.id || null;
        
        await db.insert(lessonPlansTable).values({
          id: "sample-1",
          userId: adminUserId, // Assign to admin user only
          title: "Robot dọn rác thông minh",
          subject: "Khoa học tự nhiên tích hợp",
          ageGroup: "12-14",
          duration: {
            hoursPerSession: 2,
            sessionsPerWeek: 2,
            totalWeeks: 8
          },
          studentInfo: {
            ageGroup: "12-14",
            interests: ["Robot", "Môi trường", "Công nghệ"],
            priorKnowledge: "Đã học cơ bản về điện và lập trình Scratch",
            learningStyle: ["kinesthetic", "visual"]
          },
          teacherExperience: "partial",
          steamTopic: "Thiết kế và lập trình robot thu gom rác tự động để bảo vệ môi trường",
          learningSpace: {
            facilityLevel: "intermediate",
            equipment: ["Máy tính", "Robot giáo dục", "Arduino"],
            hasMultipleSpaces: true
          },
          teachingMethod: "project_based",
          learningActivities: {
            groupWork: true,
            individualWork: true,
            interactiveTools: ["Kahoot", "Scratch"],
            handsOnActivities: true,
            digitalTools: ["Tinkercad", "MIT App Inventor"]
          },
          assessmentActivities: {
            formativeAssessment: ["Quan sát hoạt động", "Peer feedback"],
            summativeAssessment: ["Dự án cuối khóa", "Presentation"],
            portfolioAssessment: true,
            peerAssessment: true,
            selfAssessment: false
          },
          generatedContent: {
            overview: "Chương trình Robot dọn rác thông minh được thiết kế để học sinh THCS khám phá và ứng dụng công nghệ robotics vào việc giải quyết vấn đề môi trường thực tế...",
            objectives: [
              "Hiểu nguyên lý hoạt động của robot và sensor",
              "Lập trình điều khiển robot cơ bản",
              "Thiết kế giải pháp cho vấn đề môi trường",
              "Phát triển kỹ năng làm việc nhóm và thuyết trình"
            ],
            weeklyBreakdown: [],
            materials: ["Robot kit", "Arduino board", "Sensors", "Laptops"],
            preparationSteps: [
              "Chuẩn bị robot kit và kiểm tra hoạt động",
              "Tải và cài đặt phần mềm lập trình",
              "Thiết lập không gian thực hành an toàn"
            ],
            assessmentRubric: {}
          },
          worksheets: [],
          slides: [],
          speakerNotes: [],
          avatarScript: "Chào các em học sinh! Tôi là cô Alice, và hôm nay chúng ta sẽ bắt đầu hành trình thú vị để tạo ra những robot dọn rác thông minh...",
          status: "completed",
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    } catch (error) {
      console.error("Error creating sample lesson plan:", error);
    }
  }
}

export const storage = new DatabaseStorage();
