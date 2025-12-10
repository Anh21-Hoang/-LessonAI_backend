import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, integer, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for custom authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").unique().notNull(),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(), // hashed password
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: boolean("is_admin").default(false).notNull(),
  odooId: integer("odoo_id").unique(), // For SSO integration with Odoo
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const lessonPlans = pgTable("lesson_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  ageGroup: text("age_group").notNull(),
  
  // Basic lesson info
  duration: jsonb("duration").notNull(), // { hoursPerSession, sessionsPerWeek, totalWeeks }
  studentInfo: jsonb("student_info").notNull(),
  teacherExperience: text("teacher_experience").notNull(),
  steamTopic: text("steam_topic").notNull(),
  learningSpace: jsonb("learning_space").notNull(),
  teachingMethod: text("teaching_method").notNull(),
  learningActivities: jsonb("learning_activities").notNull(),
  assessmentActivities: jsonb("assessment_activities").notNull(),

  // Detailed robotics/equipment info
  roboticsInfo: jsonb("robotics_info"), // Robot types, sensors, components
  equipmentDetails: jsonb("equipment_details"), // Detailed equipment lists
  weeklyPlan: jsonb("weekly_plan"), // Detailed weekly breakdown
  timeAllocation: jsonb("time_allocation"), // Time for each activity
  materialsList: jsonb("materials_list"), // Comprehensive materials with quantities
  
  // Generated content
  generatedContent: jsonb("generated_content"), // AI generated lesson plan
  worksheets: jsonb("worksheets"), // Generated worksheets
  slides: jsonb("slides"), // Generated slides with speaker notes
  speakerNotes: jsonb("speaker_notes"), // Detailed speaker notes
  avatarScript: text("avatar_script"), // Script for 3D avatar
  
  // Folder linkage (optional - null means standalone)
  folderId: varchar("folder_id").references((): any => folders.id, { onDelete: "set null" }),
  
  // Data source configuration for AI generation
  dataSourceConfig: jsonb("data_source_config"), // Configuration for which data sources to use
  
  status: text("status").default("draft"), // draft, generating, completed, error
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const generatedContent = pgTable("generated_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lessonPlanId: varchar("lesson_plan_id").references(() => lessonPlans.id),
  contentType: text("content_type").notNull(), // lesson_plan, worksheet, slide, avatar_script
  content: jsonb("content").notNull(),
  metadata: jsonb("metadata"), // Additional data like slide number, worksheet section
  createdAt: timestamp("created_at").defaultNow(),
});

// Website configuration table for admin customization
export const websiteConfig = pgTable("website_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  configKey: varchar("config_key").unique().notNull(), // hero_title, hero_description, features, etc.
  configValue: jsonb("config_value").notNull(),
  configType: text("config_type").notNull(), // text, json, boolean
  description: text("description"), // Human readable description
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedBy: varchar("updated_by").references(() => users.id),
});

// Validation schemas
export const durationSchema = z.object({
  hoursPerSession: z.number().min(0.5).max(8),
  sessionsPerWeek: z.number().min(1).max(7),
  totalWeeks: z.number().min(1).max(52),
});

export const studentInfoSchema = z.object({
  ageGroup: z.string().min(1),
  interests: z.array(z.string()),
  gender: z.string().optional(),
  specialNeeds: z.string().optional(),
  priorKnowledge: z.string(),
  learningStyle: z.array(z.string()),
});

export const learningSpaceSchema = z.object({
  facilityLevel: z.enum(["basic", "intermediate", "advanced"]),
  equipment: z.array(z.string()),
  hasMultipleSpaces: z.boolean(),
  spaceLimitations: z.string().optional(),
});

export const learningActivitiesSchema = z.object({
  groupWork: z.boolean(),
  individualWork: z.boolean(),
  interactiveTools: z.array(z.string()),
  handsOnActivities: z.boolean(),
  digitalTools: z.array(z.string()),
});

export const assessmentActivitiesSchema = z.object({
  formativeAssessment: z.array(z.string()),
  summativeAssessment: z.array(z.string()),
  portfolioAssessment: z.boolean(),
  peerAssessment: z.boolean(),
  selfAssessment: z.boolean(),
});

// New detailed schemas for robotics and equipment
export const roboticsInfoSchema = z.object({
  robotType: z.string().optional(), // mBot, Arduino, Micro:bit
  sensors: z.array(z.string()).optional(), // Ultrasonic, Light, Temperature
  actuators: z.array(z.string()).optional(), // Motors, LEDs, Speakers
  programmingLanguage: z.string().optional(), // Scratch, Python, C++
  complexity: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});

export const equipmentDetailsSchema = z.object({
  computers: z.object({
    quantity: z.number().optional(),
    specifications: z.string().optional(),
    software: z.array(z.string()).optional(),
  }).optional(),
  robotKits: z.object({
    quantity: z.number().optional(),
    type: z.string().optional(),
    components: z.array(z.string()).optional(),
  }).optional(),
  tools: z.array(z.object({
    name: z.string(),
    quantity: z.number(),
    description: z.string().optional(),
  })).optional(),
  consumables: z.array(z.object({
    name: z.string(),
    quantity: z.number(),
    unit: z.string(),
  })).optional(),
});

export const weeklyPlanSchema = z.object({
  weeks: z.array(z.object({
    weekNumber: z.number(),
    topic: z.string(),
    objectives: z.array(z.string()),
    activities: z.array(z.object({
      name: z.string(),
      duration: z.number(), // minutes
      type: z.string(), // theory, practice, discussion, etc.
      description: z.string(),
      materials: z.array(z.string()),
      roboticsComponents: z.array(z.string()).optional(),
    })),
    assessment: z.string().optional(),
    homework: z.string().optional(),
  })),
});

export const timeAllocationSchema = z.object({
  preparation: z.number().optional(), // minutes
  introduction: z.number().optional(),
  mainActivity: z.number().optional(),
  practice: z.number().optional(),
  reflection: z.number().optional(),
  cleanup: z.number().optional(),
});

// Data source configuration schema
export const dataSourceConfigSchema = z.object({
  useExpertData: z.boolean().default(false), // Use approved expert reference materials
  useAIKnowledge: z.boolean().default(false), // Use AI's built-in knowledge
  useInternetSearch: z.boolean().default(false), // Use internet search (future feature)
  selectedMaterialIds: z.array(z.string()).default([]), // Specific materials to use
}).refine(
  (data) => data.useExpertData || data.useAIKnowledge || data.useInternetSearch,
  {
    message: "Vui lòng chọn ít nhất một nguồn dữ liệu cho AI",
  }
);

export const insertLessonPlanSchema = createInsertSchema(lessonPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  // Make optional fields truly optional for Odoo integration
  roboticsInfo: z.any().optional().nullable(),
  equipmentDetails: z.any().optional().nullable(),
  weeklyPlan: z.any().optional().nullable(),
  timeAllocation: z.any().optional().nullable(),
  materialsList: z.any().optional().nullable(),
  generatedContent: z.any().optional().nullable(),
  worksheets: z.any().optional().nullable(),
  slides: z.any().optional().nullable(),
  speakerNotes: z.any().optional().nullable(),
  avatarScript: z.string().optional().nullable(),
  folderId: z.string().optional().nullable(),
  dataSourceConfig: z.any().optional().nullable(),
  userId: z.string().optional().nullable(),
  status: z.string().optional().nullable(),
});

export const lessonPlanFormSchema = z.object({
  title: z.string().min(1, "Tiêu đề không được để trống"),
  subject: z.string().min(1, "Môn học không được để trống"),
  duration: durationSchema,
  studentInfo: studentInfoSchema,
  teacherExperience: z.enum(["full", "partial", "minimal"]),
  steamTopic: z.string().min(1, "Chủ đề STEAM không được để trống"),
  learningSpace: learningSpaceSchema,
  teachingMethod: z.enum(["project_based", "inquiry_based", "experiential", "experimental"]),
  learningActivities: learningActivitiesSchema,
  assessmentActivities: assessmentActivitiesSchema,
  // New optional detailed fields
  roboticsInfo: roboticsInfoSchema.optional(),
  equipmentDetails: equipmentDetailsSchema.optional(),
  weeklyPlan: weeklyPlanSchema.optional(),
  timeAllocation: timeAllocationSchema.optional(),
  // Data source configuration for AI generation
  dataSourceConfig: dataSourceConfigSchema.optional(),
});

export type LessonPlan = typeof lessonPlans.$inferSelect;
export type InsertLessonPlan = z.infer<typeof insertLessonPlanSchema>;
export type LessonPlanForm = z.infer<typeof lessonPlanFormSchema>;
export type Duration = z.infer<typeof durationSchema>;
export type StudentInfo = z.infer<typeof studentInfoSchema>;
export type LearningSpace = z.infer<typeof learningSpaceSchema>;
export type LearningActivities = z.infer<typeof learningActivitiesSchema>;
export type AssessmentActivities = z.infer<typeof assessmentActivitiesSchema>;
export type RoboticsInfo = z.infer<typeof roboticsInfoSchema>;
export type EquipmentDetails = z.infer<typeof equipmentDetailsSchema>;
export type WeeklyPlan = z.infer<typeof weeklyPlanSchema>;
export type TimeAllocation = z.infer<typeof timeAllocationSchema>;
export type UpsertUser = typeof users.$inferInsert;

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const registerSchema = z.object({
  username: z.string().min(3, "Tên đăng nhập phải có ít nhất 3 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export const loginSchema = z.object({
  username: z.string().min(1, "Vui lòng nhập tên đăng nhập"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

// Website configuration schemas
export const websiteConfigSchema = z.object({
  configKey: z.string().min(1),
  configValue: z.any(),
  configType: z.enum(["text", "json", "boolean"]),
  description: z.string().optional(),
});

export const insertWebsiteConfigSchema = createInsertSchema(websiteConfig).omit({
  id: true,
  updatedAt: true,
}).extend({
  description: z.string().optional().nullable(),
  updatedBy: z.string().optional().nullable(),
});

export type WebsiteConfig = typeof websiteConfig.$inferSelect;
export type InsertWebsiteConfig = z.infer<typeof insertWebsiteConfigSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
export type LoginData = z.infer<typeof loginSchema>;

// STEAM Programs table
export const programs = pgTable("programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  ownerId: varchar("owner_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Folders table (can be nested)
export const folders = pgTable("folders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  programId: varchar("program_id").references(() => programs.id, { onDelete: "cascade" }).notNull(),
  parentFolderId: varchar("parent_folder_id").references((): any => folders.id, { onDelete: "cascade" }), // Self-reference for nested folders
  ownerId: varchar("owner_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents table
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // lesson_plan, slide, worksheet, ta, other
  folderId: varchar("folder_id").references(() => folders.id, { onDelete: "cascade" }).notNull(),
  ownerId: varchar("owner_id").references(() => users.id).notNull(),
  status: text("status").default("draft"), // draft, in_review, approved
  content: jsonb("content"), // Rich text content or structured data
  externalLink: text("external_link"), // Link to external resources
  metadata: jsonb("metadata"), // Additional metadata
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Permissions system for sharing folders and documents
export const permissions = pgTable("permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceType: text("resource_type").notNull(), // 'program', 'folder', 'document'
  resourceId: varchar("resource_id").notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  permissionLevel: text("permission_level").notNull(), // 'viewer', 'editor', 'admin'
  grantedBy: varchar("granted_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shared links for public/private sharing
export const sharedLinks = pgTable("shared_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: varchar("token").notNull().unique(),
  resourceType: text("resource_type").notNull(), // 'program', 'folder', 'document'
  resourceId: varchar("resource_id").notNull(),
  permissionLevel: text("permission_level").notNull(), // 'viewer', 'editor'
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertProgramSchema = createInsertSchema(programs).omit({
  id: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFolderSchema = createInsertSchema(folders).omit({
  id: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type Program = typeof programs.$inferSelect;
export type InsertProgram = z.infer<typeof insertProgramSchema>;

export type Folder = typeof folders.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;

export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

// Permission schemas
export const insertPermissionSchema = createInsertSchema(permissions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSharedLinkSchema = createInsertSchema(sharedLinks).omit({
  id: true,
  createdAt: true,
});

export type Permission = typeof permissions.$inferSelect;
export type InsertPermission = z.infer<typeof insertPermissionSchema>;

export type SharedLink = typeof sharedLinks.$inferSelect;
export type InsertSharedLink = z.infer<typeof insertSharedLinkSchema>;

// Permission validation schemas
export const grantPermissionSchema = z.object({
  resourceType: z.enum(["program", "folder", "document"]),
  resourceId: z.string().min(1),
  userId: z.string().min(1),
  permissionLevel: z.enum(["viewer", "editor", "admin"]),
});

export const createSharedLinkSchema = z.object({
  resourceType: z.enum(["program", "folder", "document"]),
  resourceId: z.string().min(1),
  permissionLevel: z.enum(["viewer", "editor"]),
  expiresAt: z.string().optional(),
});

export type GrantPermissionData = z.infer<typeof grantPermissionSchema>;
export type CreateSharedLinkData = z.infer<typeof createSharedLinkSchema>;

// Reference Materials table for AI training data
export const referenceMaterials = pgTable("reference_materials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  fileType: text("file_type").notNull(), // 'pdf', 'doc', 'docx', 'txt', 'url'
  fileUrl: text("file_url"), // Object storage URL or external URL
  extractedContent: text("extracted_content"), // Text extracted from file
  category: text("category").notNull(), // 'expert', 'user_submitted'
  status: text("status").default("pending"), // 'pending', 'approved', 'rejected'
  tags: text("tags").array().default(sql`ARRAY[]::text[]`), // Tags for categorization
  ownerId: varchar("owner_id").references(() => users.id).notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
  approvedBy: varchar("approved_by").references(() => users.id),
  rejectionReason: text("rejection_reason"),
  metadata: jsonb("metadata"), // Additional metadata (file size, page count, etc.)
});

export const insertReferenceMaterialSchema = createInsertSchema(referenceMaterials).omit({
  id: true,
  ownerId: true,
  uploadedAt: true,
  approvedAt: true,
  approvedBy: true,
});

export type ReferenceMaterial = typeof referenceMaterials.$inferSelect;
export type InsertReferenceMaterial = z.infer<typeof insertReferenceMaterialSchema>;
export type DataSourceConfig = z.infer<typeof dataSourceConfigSchema>;

// API Keys table for Odoo integration and external access
export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // Friendly name for the API key (e.g., "Odoo Production", "Odoo Testing")
  keyHash: text("key_hash").notNull(), // Hashed API key for security
  keyPrefix: text("key_prefix").notNull(), // First 8 characters for identification (e.g., "giaoai_abc...")
  userId: varchar("user_id").references(() => users.id), // Owner of the API key (optional, for user-level keys)
  isActive: boolean("is_active").default(true).notNull(),
  permissions: text("permissions").array().default(sql`ARRAY['read']::text[]`), // Permissions: 'read', 'write', 'admin'
  lastUsedAt: timestamp("last_used_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  metadata: jsonb("metadata"), // Additional metadata (IP restrictions, rate limits, etc.)
});

export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  createdAt: true,
  lastUsedAt: true,
}).extend({
  // Make optional fields truly optional
  userId: z.string().optional().nullable(),
  metadata: z.any().optional().nullable(),
  permissions: z.array(z.string()).optional().nullable(),
  createdBy: z.string().optional().nullable(),
  expiresAt: z.date().optional().nullable(),
  isActive: z.boolean().default(true),
});

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
