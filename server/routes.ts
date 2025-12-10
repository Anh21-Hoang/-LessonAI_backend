import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openaiService } from "./services/openai";
import { pdfGeneratorService } from "./services/pdfGenerator";
import { 
  lessonPlanFormSchema, websiteConfigSchema, InsertWebsiteConfig,
  insertProgramSchema, insertFolderSchema, insertDocumentSchema,
  grantPermissionSchema, createSharedLinkSchema
} from "@shared/schema";
import { setupAuth, isAuthenticated, verifyJWT } from "./auth";
import { z } from "zod";
import multer from "multer";
import { uploadFileToGoogleDrive } from "./services/googleDrive";
import crypto from "crypto";
import jwt from "jsonwebtoken";

// Middleware to check if user is admin
const isAdmin = async (req: any, res: any, next: any) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  // Check if user is admin using isAdmin field
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: "Admin access required" });
  }
  
  next();
};

// Middleware to authenticate API key for Odoo integration
const apiKeyAuth = async (req: any, res: any, next: any) => {
  try {
    const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
    
    if (!apiKey) {
      return res.status(401).json({ 
        error: "API key required",
        message: "Please provide an API key in X-API-Key header or Authorization: Bearer header"
      });
    }

    // Hash the API key to compare with stored hash
    const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    
    // Verify API key from database
    const validKey = await storage.verifyApiKey(keyHash);
    
    if (!validKey) {
      return res.status(401).json({ 
        error: "Invalid API key",
        message: "The provided API key is invalid or has been revoked"
      });
    }

    // Update last used timestamp
    await storage.updateApiKeyLastUsed(validKey.id);
    
    // Attach API key info to request
    req.apiKey = validKey;
    
    next();
  } catch (error) {
    console.error("API key authentication error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
};

// Helper function to check API key permissions
const requirePermission = (permission: string) => {
  return (req: any, res: any, next: any) => {
    if (!req.apiKey?.permissions?.includes(permission) && !req.apiKey?.permissions?.includes('admin')) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        message: `This operation requires '${permission}' permission`
      });
    }
    next();
  };
};

// Helper function to escape HTML entities (prevent XSS)
function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes FIRST (includes /api/login)
  console.log("[ROUTES] Setting up authentication...");
  setupAuth(app);
  console.log("[ROUTES] Authentication setup complete");
  
  console.log("[ROUTES] Registering SSO routes");
  
  // SSO redirect page - receives token and auto-POSTs it
  app.get("/sso-redirect", (req, res) => {
    const token = req.query.token as string;
    if (!token) {
      return res.status(400).send("Missing token");
    }
    console.log("[SSO-REDIRECT] Received SSO token from Odoo, redirecting to login...");
    const encodedToken = Buffer.from(token).toString('base64');
    res.send(`
      <!DOCTYPE html>
      <html>
      <head><title>Redirecting...</title></head>
      <body style="font-family: Arial; padding: 20px;">
        <p id="status">Authenticating...</p>
        <script>
          console.log('SSO Redirect: Starting authentication process');
          try {
            const token = atob('${encodedToken}');
            console.log('SSO Redirect: Token decoded successfully');
            
            fetch('/api/sso/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token: token })
            })
            .then(async res => {
              console.log('SSO Redirect: Server response status:', res.status);
              const text = await res.text();
              if (!res.ok) {
                throw new Error(\`Server error: \${res.status} - \${text}\`);
              }
              return text;
            })
            .then(data => {
              console.log('SSO Redirect: Authentication successful, storing token...');
              localStorage.setItem('auth_token', '${encodedToken}'.startsWith('ey') ? '${encodedToken}' : atob('${encodedToken}'));
              const storedToken = localStorage.getItem('auth_token');
              console.log('SSO Redirect: Token stored, length:', storedToken?.length);
              document.getElementById('status').textContent = 'Authentication successful! Redirecting...';
              setTimeout(() => {
                window.location.href = '/';
              }, 500);
            })
            .catch(err => {
              console.error('SSO Redirect: Authentication failed:', err);
              document.getElementById('status').textContent = 'Authentication failed: ' + err.message;
              document.getElementById('status').style.color = 'red';
            });
          } catch (e) {
            console.error('SSO Redirect: Token decode error:', e);
            document.getElementById('status').textContent = 'Token error: ' + e.message;
            document.getElementById('status').style.color = 'red';
          }
        </script>
      </body>
      </html>
    `);
  });
  
  // SSO Login alias - backward compatibility for older Odoo modules
  app.get("/sso/login", (req, res) => {
    const token = req.query.token as string;
    if (!token) {
      return res.status(400).send("Missing token");
    }
    console.log("[SSO/LOGIN] Received SSO token from Odoo, redirecting to login...");
    const encodedToken = Buffer.from(token).toString('base64');
    res.send(`
      <!DOCTYPE html>
      <html>
      <head><title>Redirecting...</title></head>
      <body>
        <p>Authenticating...</p>
        <script>
          const token = atob('${encodedToken}');
          fetch('/api/sso/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: token })
          }).then(res => res.text()).then(() => {
            window.location.href = '/';
          }).catch(err => {
            console.error('SSO login failed:', err);
            window.location.href = '/auth';
          });
        </script>
      </body>
      </html>
    `);
  });
  
  // Debug page to check localStorage and auth status
  app.get("/debug-auth", (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head><title>Auth Debug Page</title>
      <style>
        body { font-family: Arial; padding: 20px; background: #f5f5f5; }
        .box { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; }
        .success { color: green; font-weight: bold; }
        .error { color: red; font-weight: bold; }
        code { background: #eee; padding: 2px 5px; }
      </style>
      </head>
      <body>
        <h1>🔐 Authentication Debug Page</h1>
        
        <div class="box">
          <h2>LocalStorage Status</h2>
          <p>auth_token: <span id="token-status"></span></p>
          <p>Token value: <code id="token-value"></code></p>
        </div>
        
        <div class="box">
          <h2>API User Endpoint</h2>
          <p id="user-status">Checking...</p>
          <code id="user-data"></code>
        </div>
        
        <div class="box">
          <h2>Authorization Header</h2>
          <p id="auth-header"></p>
        </div>
        
        <script>
          console.clear();
          
          // Check localStorage
          const token = localStorage.getItem('auth_token');
          if (token) {
            document.getElementById('token-status').innerHTML = '<span class="success">✓ FOUND</span>';
            document.getElementById('token-value').textContent = token.substring(0, 50) + '...';
          } else {
            document.getElementById('token-status').innerHTML = '<span class="error">✗ NOT FOUND</span>';
          }
          
          // Check /api/user
          const headers = {};
          if (token) {
            headers['Authorization'] = \`Bearer \${token}\`;
          }
          
          document.getElementById('auth-header').textContent = 
            token ? \`Bearer \${token.substring(0, 50)}...\` : 'No token';
          
          fetch('/api/user', { headers })
            .then(res => {
              if (res.ok) {
                document.getElementById('user-status').innerHTML = '<span class="success">✓ API CALL SUCCESS</span>';
                return res.json();
              } else {
                document.getElementById('user-status').innerHTML = \`<span class="error">✗ API ERROR: \${res.status}</span>\`;
                return null;
              }
            })
            .then(data => {
              if (data) {
                document.getElementById('user-data').textContent = JSON.stringify(data, null, 2);
              }
            })
            .catch(err => {
              document.getElementById('user-status').innerHTML = \`<span class="error">✗ FETCH ERROR: \${err.message}</span>\`;
            });
        </script>
      </body>
      </html>
    `);
  });
  
  // SSO Debug endpoint - ONLY available in development
  app.get("/api/sso/debug", (req, res) => {
    // Security: Only allow debug endpoint in development
    if (process.env.NODE_ENV === "production") {
      return res.status(404).json({ error: "Not found" });
    }
    
    const token = req.query.token as string;
    const ssoSecret = process.env.SSO_SECRET_KEY;
    
    if (!token) {
      return res.json({
        error: "Missing token parameter",
        usage: "Add ?token=YOUR_JWT_TOKEN to URL",
        secretConfigured: !!ssoSecret
      });
    }
    
    if (!ssoSecret) {
      return res.json({
        error: "SSO_SECRET_KEY not configured in Replit",
        secretConfigured: false
      });
    }
    
    try {
      const decoded = jwt.verify(token, ssoSecret);
      
      res.json({
        success: true,
        message: "Token verified successfully!",
        payload: decoded,
        validation: {
          hasUserId: !!(decoded as any).user_id,
          hasEmail: !!(decoded as any).email,
          hasFirstName: !!(decoded as any).first_name,
          hasLastName: !!(decoded as any).last_name,
        }
      });
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return res.json({
          success: false,
          error: "Invalid token - Secret key mismatch or malformed token",
          errorType: "JsonWebTokenError",
          errorMessage: error.message,
          hint: "Check that SSO_SECRET_KEY in Replit matches giaoai.sso_secret_key in Odoo"
        });
      }
      if (error instanceof jwt.TokenExpiredError) {
        return res.json({
          success: false,
          error: "Token expired",
          errorType: "TokenExpiredError",
          errorMessage: error.message
        });
      }
      
      res.json({
        success: false,
        error: "Unknown error",
        errorMessage: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // SSO Login endpoint for Odoo integration - Using POST to avoid caching
  app.post("/api/sso/login", async (req: any, res) => {
    console.log("[SSO] ===== SSO ROUTE HIT (POST)! =====");
    try {
      const token = req.body.token || req.query.token as string;
      
      if (!token) {
        console.warn("[SSO] Missing token parameter");
        return res.status(400).send("Missing token parameter");
      }

      const ssoSecret = process.env.SSO_SECRET_KEY;
      if (!ssoSecret) {
        console.error("[SSO] SSO_SECRET_KEY not configured");
        return res.status(500).send("SSO not configured");
      }

      // Verify and decode JWT token
      const decoded = jwt.verify(token, ssoSecret);
      
      // Debug: Log decoded payload (development only)
      if (process.env.NODE_ENV === "development") {
        console.log("[SSO] Decoded token payload:", JSON.stringify(decoded, null, 2));
      }

      // Validate JWT payload structure using Zod
      // Support both old and new Odoo module formats for backward compatibility
      const ssoPayloadSchema = z.union([
        // New format: first_name + last_name
        z.object({
          user_id: z.number().int().positive(),
          email: z.string().email().min(1),
          first_name: z.string().min(1),
          last_name: z.string(),
          is_active: z.boolean().optional().default(true),
          iat: z.number().optional(),
          exp: z.number().optional(),
        }),
        // Old format: name field (for backward compatibility)
        z.object({
          user_id: z.number().int().positive(),
          email: z.string().email().min(1),
          name: z.string().min(1),
          username: z.string().optional(),
          is_admin: z.boolean().optional(),
          iat: z.number().optional(),
          exp: z.number().optional(),
        })
      ]);

      const validatedPayload = ssoPayloadSchema.parse(decoded);

      // Parse name into first_name and last_name for old format
      let normalizedEmail: string;
      let normalizedFirstName: string;
      let normalizedLastName: string;
      
      if ('name' in validatedPayload) {
        // Old format: split name into first_name and last_name
        const nameParts = validatedPayload.name.trim().split(/\s+/);
        normalizedEmail = validatedPayload.email.toLowerCase().trim();
        normalizedFirstName = nameParts[0] || 'User';
        normalizedLastName = nameParts.slice(1).join(' ') || '';
      } else {
        // New format: use first_name and last_name directly
        normalizedEmail = validatedPayload.email.toLowerCase().trim();
        normalizedFirstName = validatedPayload.first_name.trim();
        normalizedLastName = validatedPayload.last_name.trim();
      }

      // Check if user is active in Odoo (support both formats)
      const isActive = 'is_active' in validatedPayload 
        ? validatedPayload.is_active 
        : ('is_admin' in validatedPayload ? true : true);
        
      if (isActive === false) {
        console.warn(`[SSO] Blocked inactive user ${validatedPayload.user_id} (${normalizedEmail})`);
        return res.status(403).send("User account is inactive");
      }

      console.log(`[SSO] Login request from Odoo user ${validatedPayload.user_id} (${normalizedEmail})`);

      // Create or update user in our system
      const user = await storage.createOrUpdateSSOUser(
        validatedPayload.user_id,
        normalizedEmail,
        normalizedFirstName,
        normalizedLastName
      );

      // Generate JWT token for iFrame access (valid for 7 days)
      const appToken = jwt.sign(
        {
          userId: user.id,
          odooId: user.odooId,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isAdmin: user.isAdmin,
        },
        ssoSecret,
        { expiresIn: "7d" }
      );

      console.log(`[SSO] Generated JWT token for user ${user.username} (ID: ${user.id})`);

      // Login user via passport session (for direct access)
      req.login(user, (err) => {
        if (err) {
          console.error("[SSO] Session establishment failed:", err);
          // Even if session fails, we can still use JWT token for iFrame
        }

        console.log(`[SSO] Successfully logged in user ${user.username} (ID: ${user.id}, Odoo ID: ${user.odooId})`);
        
        // Encode token safely for HTML
        const encodedToken = Buffer.from(appToken).toString('base64');
        
        // Return HTML that stores JWT token in localStorage and redirects to home
        res.send(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Logging in...</title>
          </head>
          <body>
            <script>
              try {
                const token = atob('${encodedToken}');
                localStorage.setItem('auth_token', token);
                console.log('Token stored in localStorage');
              } catch (e) {
                console.error('Failed to store token:', e);
              }
              window.location.href = '/';
            </script>
            <p>Logging in...</p>
          </body>
          </html>
        `);
      });
    } catch (error) {
      console.error("[SSO] Authentication failed:", error);
      
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).send("Invalid token");
      }
      if (error instanceof jwt.TokenExpiredError) {
        return res.status(401).send("Token expired");
      }
      if (error instanceof z.ZodError) {
        console.error("[SSO] Invalid token payload:", error.errors);
        return res.status(400).send("Invalid token payload");
      }
      
      res.status(500).send("Authentication failed");
    }
  });

  // Create lesson plan - protected route
  app.post("/api/lesson-plans", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = lessonPlanFormSchema.parse(req.body);
      
      // Security: Reject internet search until implemented
      if (validatedData.dataSourceConfig?.useInternetSearch) {
        return res.status(400).json({ 
          error: "Internet search is not yet implemented. Please disable this option." 
        });
      }
      
      // Create initial lesson plan record with user ID
      const userId = req.user.id;
      const lessonPlan = await storage.createLessonPlan({
        ...validatedData,
        userId,
        ageGroup: validatedData.studentInfo.ageGroup,
        status: "generating",
        dataSourceConfig: validatedData.dataSourceConfig || null
      });

      // Start background generation
      generateLessonPlanContent(lessonPlan.id, validatedData, validatedData.dataSourceConfig);

      res.json({ id: lessonPlan.id, status: "generating" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error creating lesson plan:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // AI Chat endpoint - protected route
  app.post("/api/chat", isAuthenticated, async (req: any, res) => {
    try {
      const chatSchema = z.object({
        message: z.string().min(1),
        context: z.any().optional()
      });
      
      const { message, context } = chatSchema.parse(req.body);
      console.log(`[express] /api/chat start model=gpt-4o-mini promptLen=${message.length}`);
      
      const response = await openaiService.chatCompletion(message, context);
      console.log(`[express] /api/chat done responseLen=${response.length}`);
      
      res.json({ response });
    } catch (error) {
      console.error("[express] Chat error:", error);
      res.status(500).json({ error: "Xin lỗi, AI chat không thể trả lời lúc này. Vui lòng thử lại." });
    }
  });

  // Get lesson plan status and content
  app.get("/api/lesson-plans/:id", isAuthenticated, async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      if (!lessonPlan) {
        return res.status(404).json({ error: "Lesson plan not found" });
      }
      // Check ownership
      if (lessonPlan.userId !== req.user.id) {
        return res.status(403).json({ error: "Forbidden: You don't have permission to access this lesson plan" });
      }
      res.json(lessonPlan);
    } catch (error) {
      console.error("Error fetching lesson plan:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get all lesson plans
  app.get("/api/lesson-plans", isAuthenticated, async (req: any, res) => {
    try {
      // Only show lesson plans created by the current user
      const lessonPlans = await storage.getLessonPlansByUser(req.user.id);
      res.json(lessonPlans);
    } catch (error) {
      console.error("Error fetching lesson plans:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Download lesson plan PDF
  app.get("/api/lesson-plans/:id/pdf", isAuthenticated, async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      if (!lessonPlan || !lessonPlan.generatedContent) {
        return res.status(404).json({ error: "Lesson plan not found or not generated" });
      }
      // Check ownership
      if (lessonPlan.userId !== req.user.id) {
        return res.status(403).json({ error: "Forbidden: You don't have permission to access this lesson plan" });
      }

      const pdfBuffer = pdfGeneratorService.generateLessonPlanPDF(
        lessonPlan.generatedContent as any,
        {
          title: lessonPlan.title,
          subject: lessonPlan.subject,
          ageGroup: lessonPlan.ageGroup
        }
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="giao-an-${lessonPlan.title}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Download worksheets PDF
  app.get("/api/lesson-plans/:id/worksheets-pdf", isAuthenticated, async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      if (!lessonPlan || !lessonPlan.worksheets) {
        return res.status(404).json({ error: "Worksheets not found" });
      }
      // Check ownership
      if (lessonPlan.userId !== req.user.id) {
        return res.status(403).json({ error: "Forbidden: You don't have permission to access this lesson plan" });
      }

      const pdfBuffer = pdfGeneratorService.generateWorksheetPDF(
        lessonPlan.worksheets as any,
        {
          title: lessonPlan.title,
          subject: lessonPlan.subject,
          ageGroup: lessonPlan.ageGroup
        }
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="phieu-hoc-tap-${lessonPlan.title}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating worksheets PDF:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Download preparation guide PDF
  app.get("/api/lesson-plans/:id/preparation-pdf", isAuthenticated, async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      if (!lessonPlan || !lessonPlan.generatedContent) {
        return res.status(404).json({ error: "Lesson plan not found or not generated" });
      }
      // Check ownership
      if (lessonPlan.userId !== req.user.id) {
        return res.status(403).json({ error: "Forbidden: You don't have permission to access this lesson plan" });
      }

      const pdfBuffer = pdfGeneratorService.generatePreparationGuidePDF(
        lessonPlan.generatedContent as any,
        {
          title: lessonPlan.title,
          subject: lessonPlan.subject,
          ageGroup: lessonPlan.ageGroup
        }
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="huong-dan-chuan-bi-${lessonPlan.title}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating preparation guide PDF:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update lesson plan
  app.put("/api/lesson-plans/:id", isAuthenticated, async (req: any, res) => {
    try {
      // Check ownership before update
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      if (!lessonPlan) {
        return res.status(404).json({ error: "Lesson plan not found" });
      }
      if (lessonPlan.userId !== req.user.id) {
        return res.status(403).json({ error: "Forbidden: You don't have permission to modify this lesson plan" });
      }

      const validatedData = lessonPlanFormSchema.partial().parse(req.body);
      const updatedPlan = await storage.updateLessonPlan(req.params.id, validatedData);
      res.json(updatedPlan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error updating lesson plan:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update a specific week in lesson plan
  app.put("/api/lesson-plans/:id/weeks/:weekIndex", isAuthenticated, async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      if (!lessonPlan) {
        return res.status(404).json({ error: "Lesson plan not found" });
      }
      if (lessonPlan.userId !== req.user.id) {
        return res.status(403).json({ error: "Forbidden: You don't have permission to modify this lesson plan" });
      }

      const weekIndex = parseInt(req.params.weekIndex);
      const weekData = req.body;

      // Validate week data structure
      const weekSchema = z.object({
        week: z.number().optional(),
        topic: z.string().min(1),
        objectives: z.array(z.string()).optional(),
        preparation: z.object({
          tools: z.array(z.string()).optional(),
          personnel: z.object({
            teachers: z.number().optional(),
            assistants: z.number().optional(),
            notes: z.string().optional(),
          }).optional(),
        }).optional(),
        lessonSteps: z.array(z.object({
          phase: z.string(),
          title: z.string(),
          duration: z.number(),
          teacherActivities: z.array(z.string()).optional(),
          studentActivities: z.array(z.string()).optional(),
          expectedProducts: z.array(z.string()).optional(),
          materials: z.array(z.string()).optional(),
        })).optional(),
        expectedOutcomes: z.array(z.string()).optional(),
        activities: z.array(z.any()).optional(),
      });

      const validatedWeekData = weekSchema.parse(weekData);

      // Get current generated content
      const generatedContent = lessonPlan.generatedContent as any;
      if (!generatedContent || !generatedContent.weeklyBreakdown) {
        return res.status(400).json({ error: "Lesson plan has no weekly breakdown to update" });
      }

      // Update the specific week
      if (weekIndex < 0 || weekIndex >= generatedContent.weeklyBreakdown.length) {
        return res.status(400).json({ error: "Invalid week index" });
      }

      generatedContent.weeklyBreakdown[weekIndex] = {
        ...generatedContent.weeklyBreakdown[weekIndex],
        ...validatedWeekData
      };

      // Update lesson plan with modified content
      const updatedPlan = await storage.updateLessonPlan(req.params.id, {
        generatedContent
      });

      res.json(updatedPlan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error updating week:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete lesson plan
  app.delete("/api/lesson-plans/:id", isAuthenticated, async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      if (!lessonPlan) {
        return res.status(404).json({ error: "Lesson plan not found" });
      }

      const isOwner = lessonPlan.userId === req.user.id;
      const isUserAdmin = req.user.isAdmin;

      // Admin can delete all lesson plans
      if (isUserAdmin) {
        const success = await storage.deleteLessonPlan(req.params.id);
        return res.json({ success: true });
      }

      // Regular users can only delete their own drafts
      if (!isOwner) {
        return res.status(403).json({ error: "Forbidden: You don't have permission to delete this lesson plan" });
      }

      if (lessonPlan.status !== 'draft') {
        return res.status(403).json({ error: "Forbidden: Only draft lesson plans can be deleted" });
      }

      const success = await storage.deleteLessonPlan(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting lesson plan:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Move lesson plan to folder (or set to null for standalone)
  app.post("/api/lesson-plans/:id/move", isAuthenticated, async (req: any, res) => {
    try {
      const moveSchema = z.object({
        folderId: z.string().nullable(),
      });

      const { folderId } = moveSchema.parse(req.body);
      const lessonPlanId = req.params.id;
      const userId = req.user.id;

      // Check if lesson plan exists and belongs to user
      const lessonPlan = await storage.getLessonPlan(lessonPlanId);
      if (!lessonPlan) {
        return res.status(404).json({ error: "Lesson plan not found" });
      }
      if (lessonPlan.userId !== userId) {
        return res.status(403).json({ error: "You don't have permission to move this lesson plan" });
      }

      // If moving to a folder, validate folder ownership
      if (folderId) {
        const folder = await storage.getFolder(folderId);
        if (!folder) {
          return res.status(404).json({ error: "Folder not found" });
        }
        if (folder.ownerId !== userId) {
          return res.status(403).json({ error: "You don't have permission to access this folder" });
        }
      }

      // Move lesson plan
      const updatedLessonPlan = await storage.moveLessonPlanToFolder(lessonPlanId, folderId);
      if (!updatedLessonPlan) {
        return res.status(500).json({ error: "Failed to move lesson plan" });
      }

      console.log(`[express] Moved lesson plan ${lessonPlanId} to folder ${folderId || 'standalone'}`);
      res.json(updatedLessonPlan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error moving lesson plan:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== WEBSITE CONFIGURATION API ENDPOINTS ====================
  
  // Get all website configurations (public)
  app.get("/api/website-config", async (req, res) => {
    try {
      const configs = await storage.getAllWebsiteConfigs();
      
      // Transform into a more usable format for frontend
      const configObject: Record<string, any> = {};
      configs.forEach(config => {
        configObject[config.configKey] = config.configValue;
      });
      
      res.json(configObject);
    } catch (error) {
      console.error("Error fetching website config:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get single website configuration by key (public)
  app.get("/api/website-config/:key", async (req, res) => {
    try {
      const config = await storage.getWebsiteConfig(req.params.key);
      if (!config) {
        return res.status(404).json({ error: "Configuration not found" });
      }
      res.json(config);
    } catch (error) {
      console.error("Error fetching website config:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get all website configurations for admin management (admin only)
  app.get("/api/admin/website-config", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const configs = await storage.getAllWebsiteConfigs();
      res.json(configs);
    } catch (error) {
      console.error("Error fetching website config for admin:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update website configuration (admin only)
  app.put("/api/admin/website-config/:key", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { configValue } = req.body;
      
      if (configValue === undefined) {
        return res.status(400).json({ error: "configValue is required" });
      }

      const updatedConfig = await storage.updateWebsiteConfig(
        req.params.key,
        {
          configValue,
          updatedBy: req.user.id
        }
      );

      if (!updatedConfig) {
        return res.status(404).json({ error: "Configuration not found" });
      }

      res.json(updatedConfig);
    } catch (error) {
      console.error("Error updating website config:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create new website configuration (admin only)
  app.post("/api/admin/website-config", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const validatedData = websiteConfigSchema.parse(req.body);
      
      const newConfig = await storage.createWebsiteConfig({
        ...validatedData,
        updatedBy: req.user.id
      });

      res.status(201).json(newConfig);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error creating website config:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete website configuration (admin only)
  app.delete("/api/admin/website-config/:key", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const success = await storage.deleteWebsiteConfig(req.params.key);
      if (!success) {
        return res.status(404).json({ error: "Configuration not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting website config:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== AI PROMPTS MANAGEMENT API ENDPOINTS ====================
  
  // Get all AI prompts (admin only)
  app.get("/api/admin/ai-prompts", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const allConfigs = await storage.getAllWebsiteConfigs();
      
      // Filter only AI prompts (keys starting with "ai_prompt_")
      const aiPrompts = allConfigs.filter(config => 
        config.configKey.startsWith("ai_prompt_")
      );
      
      res.json(aiPrompts);
    } catch (error) {
      console.error("Error fetching AI prompts:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get single AI prompt by key (admin only)
  app.get("/api/admin/ai-prompts/:key", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const fullKey = req.params.key.startsWith("ai_prompt_") 
        ? req.params.key 
        : `ai_prompt_${req.params.key}`;
      
      const config = await storage.getWebsiteConfig(fullKey);
      if (!config) {
        return res.status(404).json({ error: "AI prompt not found" });
      }
      res.json(config);
    } catch (error) {
      console.error("Error fetching AI prompt:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update AI prompt (admin only)
  app.put("/api/admin/ai-prompts/:key", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const fullKey = req.params.key.startsWith("ai_prompt_") 
        ? req.params.key 
        : `ai_prompt_${req.params.key}`;
      
      const { configValue } = req.body;
      
      if (configValue === undefined) {
        return res.status(400).json({ error: "configValue is required" });
      }

      const updatedConfig = await storage.updateWebsiteConfig(
        fullKey,
        {
          configValue,
          updatedBy: req.user.id
        }
      );

      if (!updatedConfig) {
        return res.status(404).json({ error: "AI prompt not found" });
      }

      res.json(updatedConfig);
    } catch (error) {
      console.error("Error updating AI prompt:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Seed default AI prompts (admin only)
  app.post("/api/admin/seed-ai-prompts", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const defaultPrompts = [
        {
          configKey: "ai_prompt_chat",
          configValue: "Bạn là một AI Assistant chuyên về giáo dục STEAM tại Việt Nam. Bạn giúp giáo viên thiết kế giáo án, đưa ra gợi ý sáng tạo và giải đáp thắc mắc về phương pháp giáo dục hiện đại. Hãy trả lời ngắn gọn, hữu ích và thực tế.",
          configType: "text" as const,
          description: "System prompt cho AI chat assistant" as string | null
        },
        {
          configKey: "ai_prompt_lesson_plan",
          configValue: `Tạo giáo án STEAM chi tiết cho:

CHƯƠNG TRÌNH: {{title}}
MÔN HỌC: {{subject}}
ĐỘ TUỔI: {{ageGroup}}
CHỦ ĐỀ: {{steamTopic}}

THỜI GIAN: {{hoursPerSession}} giờ/buổi, {{sessionsPerWeek}} buổi/tuần, {{totalWeeks}} tuần
PHƯƠNG PHÁP: {{teachingMethod}}

Trả về JSON với cấu trúc:
{
  "overview": "Tổng quan chương trình 200 từ",
  "objectives": ["Mục tiêu 1", "Mục tiêu 2", "..."],
  "weeklyBreakdown": [
    {
      "week": 1,
      "topic": "Chủ đề tuần",
      "objectives": ["Mục tiêu tuần"],
      "activities": [{"name": "Tên HĐ", "duration": 60, "description": "Mô tả", "type": "thực hành", "materials": ["Vật liệu"]}],
      "assessments": ["Đánh giá"],
      "materials": ["Vật liệu tuần"]
    }
  ],
  "materials": ["Danh sách vật liệu tổng"],
  "preparationSteps": ["Bước chuẩn bị 1", "..."],
  "assessmentRubric": {"Tiêu chí 1": {"1": "Mô tả", "2": "Mô tả", "3": "Mô tả", "4": "Mô tả"}}
}

Tạo {{totalWeeks}} tuần học với nội dung phù hợp độ tuổi, thực tế và ứng dụng.`,
          configType: "text",
          description: "Template prompt để tạo giáo án STEAM"
        },
        {
          configKey: "ai_prompt_lesson_plan_system",
          configValue: "Bạn là một chuyên gia giáo dục STEAM hàng đầu tại Việt Nam với 15+ năm kinh nghiệm thiết kế giáo án cho trẻ em. Bạn hiểu rõ tâm lý lứa tuổi, phương pháp giáo dục tiên tiến và bối cảnh giáo dục Việt Nam. Hãy tạo nội dung giáo dục chất lượng cao, thực tế và có thể triển khai ngay.",
          configType: "text",
          description: "System prompt cho việc tạo giáo án"
        },
        {
          configKey: "ai_prompt_worksheet",
          configValue: `Dựa trên giáo án STEAM chi tiết sau, tạo phiếu học tập cho học sinh độ tuổi {{ageGroup}}:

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

Trả về mảng JSON với cấu trúc Worksheet đã định nghĩa.`,
          configType: "text",
          description: "Template prompt để tạo phiếu học tập"
        },
        {
          configKey: "ai_prompt_worksheet_system",
          configValue: "Bạn là chuyên gia thiết kế hoạt động học tập cho trẻ em, có kinh nghiệm tạo phiếu bài tập hấp dẫn và hiệu quả. Đảm bảo nội dung vừa thú vị vừa có giá trị giáo dục cao.",
          configType: "text",
          description: "System prompt cho việc tạo phiếu học tập"
        }
      ];

      const results = [];
      for (const prompt of defaultPrompts) {
        try {
          // Check if prompt already exists
          const existing = await storage.getWebsiteConfig(prompt.configKey);
          if (existing) {
            results.push({ key: prompt.configKey, status: "already_exists" });
            continue;
          }

          // Create new prompt
          await storage.createWebsiteConfig({
            ...prompt,
            updatedBy: req.user.id
          });
          results.push({ key: prompt.configKey, status: "created" });
        } catch (error) {
          console.error(`Error seeding prompt ${prompt.configKey}:`, error);
          results.push({ key: prompt.configKey, status: "error", error: error instanceof Error ? error.message : "Unknown error" });
        }
      }

      res.json({
        message: "AI prompts seeding completed",
        results
      });
    } catch (error) {
      console.error("Error seeding AI prompts:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== PROGRAMS MANAGEMENT API ENDPOINTS ====================
  
  // Get all programs (authenticated users)
  app.get("/api/programs", isAuthenticated, async (req: any, res) => {
    try {
      // Only show programs owned by the current user
      const programs = await storage.getProgramsByOwner(req.user.id);
      
      // Enhance programs with counts
      const programsWithCounts = await Promise.all(
        programs.map(async (program) => {
          // Count total documents in this program
          const folders = await storage.getFoldersByProgram(program.id);
          let documentCount = 0;
          for (const folder of folders) {
            const docs = await storage.getDocumentsByFolder(folder.id);
            documentCount += docs.length;
          }
          
          // Count shared users (excluding owner)
          const permissions = await storage.getPermissionsByResource('program', program.id);
          const sharedUserCount = permissions.length;
          
          return {
            ...program,
            documentCount,
            sharedUserCount: sharedUserCount + 1 // +1 for owner
          };
        })
      );
      
      res.json(programsWithCounts);
    } catch (error) {
      console.error("[express] Error fetching programs:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get programs by owner (authenticated users)
  app.get("/api/programs/my", isAuthenticated, async (req: any, res) => {
    try {
      const programs = await storage.getProgramsByOwner(req.user.id);
      res.json(programs);
    } catch (error) {
      console.error("[express] Error fetching user programs:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get single program
  app.get("/api/programs/:id", isAuthenticated, async (req, res) => {
    try {
      const program = await storage.getProgram(req.params.id);
      if (!program) {
        return res.status(404).json({ error: "Program not found" });
      }
      res.json(program);
    } catch (error) {
      console.error("[express] Error fetching program:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create program (authenticated users)
  app.post("/api/programs", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertProgramSchema.parse(req.body);
      const program = await storage.createProgram({
        ...validatedData,
        ownerId: req.user.id
      });
      console.log(`[express] Created program: ${program.name}`);
      res.status(201).json(program);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("[express] Error creating program:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update program
  app.put("/api/programs/:id", isAuthenticated, async (req: any, res) => {
    try {
      const program = await storage.getProgram(req.params.id);
      if (!program) {
        return res.status(404).json({ error: "Program not found" });
      }
      
      // Check ownership
      if (program.ownerId !== req.user.id && req.user.username !== "admin") {
        return res.status(403).json({ error: "Access denied" });
      }

      const updated = await storage.updateProgram(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("[express] Error updating program:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete program
  app.delete("/api/programs/:id", isAuthenticated, async (req: any, res) => {
    try {
      const program = await storage.getProgram(req.params.id);
      if (!program) {
        return res.status(404).json({ error: "Program not found" });
      }
      
      // Check ownership
      if (program.ownerId !== req.user.id && req.user.username !== "admin") {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteProgram(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("[express] Error deleting program:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== FOLDERS MANAGEMENT API ENDPOINTS ====================
  
  // Get folders by program
  app.get("/api/programs/:programId/folders", isAuthenticated, async (req, res) => {
    try {
      const folders = await storage.getFoldersByProgram(req.params.programId);
      res.json(folders);
    } catch (error) {
      console.error("[express] Error fetching folders:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get folders by parent
  app.get("/api/folders/:parentId/subfolders", isAuthenticated, async (req, res) => {
    try {
      const folders = await storage.getFoldersByParent(req.params.parentId);
      res.json(folders);
    } catch (error) {
      console.error("[express] Error fetching subfolders:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create folder
  app.post("/api/folders", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertFolderSchema.parse(req.body);
      const folder = await storage.createFolder({
        ...validatedData,
        ownerId: req.user.id
      });
      console.log(`[express] Created folder: ${folder.name}`);
      res.status(201).json(folder);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("[express] Error creating folder:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update folder
  app.put("/api/folders/:id", isAuthenticated, async (req: any, res) => {
    try {
      const folder = await storage.getFolder(req.params.id);
      if (!folder) {
        return res.status(404).json({ error: "Folder not found" });
      }
      
      // Check ownership
      if (folder.ownerId !== req.user.id && req.user.username !== "admin") {
        return res.status(403).json({ error: "Access denied" });
      }

      const updated = await storage.updateFolder(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("[express] Error updating folder:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete folder
  app.delete("/api/folders/:id", isAuthenticated, async (req: any, res) => {
    try {
      const folder = await storage.getFolder(req.params.id);
      if (!folder) {
        return res.status(404).json({ error: "Folder not found" });
      }
      
      // Check ownership
      if (folder.ownerId !== req.user.id && req.user.username !== "admin") {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteFolder(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("[express] Error deleting folder:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== DOCUMENTS MANAGEMENT API ENDPOINTS ====================
  
  // Get documents by folder
  app.get("/api/folders/:folderId/documents", isAuthenticated, async (req, res) => {
    try {
      const documents = await storage.getDocumentsByFolder(req.params.folderId);
      res.json(documents);
    } catch (error) {
      console.error("[express] Error fetching documents:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get single document
  app.get("/api/documents/:id", isAuthenticated, async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      console.error("[express] Error fetching document:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create document with auto-generated Google file
  app.post("/api/documents/create-google-file", isAuthenticated, async (req: any, res) => {
    try {
      const { name, folderId, documentType } = req.body;
      
      if (!name || !folderId || !documentType) {
        return res.status(400).json({ error: "Missing required fields: name, folderId, documentType" });
      }

      // Import the Google Drive service
      const { createGoogleFile } = await import('./services/googleDrive.js');
      
      // Create the Google file
      const googleFile = await createGoogleFile(name, documentType);
      
      // Create document in database with the Google file link
      const validatedData = insertDocumentSchema.parse({
        name,
        folderId,
        type: documentType, // Map documentType to type field
        externalLink: googleFile.url,
        status: 'draft'
      });
      
      const document = await storage.createDocument({
        ...validatedData,
        ownerId: req.user.id
      });
      
      console.log(`[express] Created Google ${documentType} and document: ${document.name}`);
      res.status(201).json(document);
    } catch (error) {
      console.error("[express] Error creating Google file:", error);
      if (error instanceof Error && error.message.includes('Google Drive not connected')) {
        return res.status(503).json({ error: "Google Drive not connected. Please connect your Google account first." });
      }
      res.status(500).json({ error: "Failed to create Google file" });
    }
  });

  // Create document (with manual link)
  app.post("/api/documents", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertDocumentSchema.parse(req.body);
      const document = await storage.createDocument({
        ...validatedData,
        ownerId: req.user.id
      });
      console.log(`[express] Created document: ${document.name}`);
      res.status(201).json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("[express] Error creating document:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update document
  app.put("/api/documents/:id", isAuthenticated, async (req: any, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      
      // Check ownership
      if (document.ownerId !== req.user.id && req.user.username !== "admin") {
        return res.status(403).json({ error: "Access denied" });
      }

      const updated = await storage.updateDocument(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("[express] Error updating document:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", isAuthenticated, async (req: any, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      
      // Check ownership
      if (document.ownerId !== req.user.id && req.user.username !== "admin") {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteDocument(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("[express] Error deleting document:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Add permission routes
  await addPermissionRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}

// Background function to generate lesson plan content
async function generateLessonPlanContent(lessonPlanId: string, formData: any, dataSourceConfig?: any) {
  try {
    console.log(`Starting generation for lesson plan ${lessonPlanId}`);
    
    // Generate lesson plan with data source configuration
    const generatedLessonPlan = await openaiService.generateLessonPlan({
      title: formData.title,
      subject: formData.subject,
      ageGroup: formData.studentInfo.ageGroup,
      duration: formData.duration,
      studentInfo: formData.studentInfo,
      teacherExperience: formData.teacherExperience,
      steamTopic: formData.steamTopic,
      learningSpace: formData.learningSpace,
      teachingMethod: formData.teachingMethod,
      learningActivities: formData.learningActivities,
      assessmentActivities: formData.assessmentActivities,
      roboticsInfo: formData.roboticsInfo ?? null,
      equipmentDetails: formData.equipmentDetails ?? null,
      timeAllocation: formData.timeAllocation ?? null,
      materialsList: formData.materialsList ?? null,
      weeklyPlan: formData.weeklyPlan ?? null,
    }, dataSourceConfig);

    // Generate worksheets
    const worksheets = await openaiService.generateWorksheets(
      generatedLessonPlan,
      formData.studentInfo.ageGroup
    );

    // Generate slides
    const slides = await openaiService.generateSlides(
      generatedLessonPlan,
      formData.studentInfo.ageGroup
    );

    // Generate speaker notes
    const speakerNotes = await openaiService.generateSpeakerNotes(slides);

    // Generate avatar script
    const avatarScript = await openaiService.generateAvatarScript(
      generatedLessonPlan,
      speakerNotes
    );

    // Update lesson plan with generated content
    await storage.updateLessonPlan(lessonPlanId, {
      generatedContent: generatedLessonPlan,
      worksheets,
      slides,
      speakerNotes,
      avatarScript,
      status: "completed"
    });

    console.log(`Completed generation for lesson plan ${lessonPlanId}`);
  } catch (error) {
    console.error(`Error generating content for lesson plan ${lessonPlanId}:`, error);
    await storage.updateLessonPlan(lessonPlanId, {
      status: "error"
    });
  }
}

export async function addPermissionRoutes(app: Express): Promise<void> {
  // ===== Permission Management Routes =====
  
  // Grant permission to a user for a resource
  app.post("/api/permissions", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = grantPermissionSchema.parse(req.body);
      const granterId = req.user.id;
      
      // Check if granter has admin permission on the resource
      const hasPermission = await storage.checkPermission(
        granterId,
        validatedData.resourceType,
        validatedData.resourceId,
        'admin'
      );
      
      if (!hasPermission) {
        return res.status(403).json({ error: "You don't have permission to share this resource" });
      }
      
      // Check if permission already exists
      const existing = await storage.getUserPermission(
        validatedData.userId,
        validatedData.resourceType,
        validatedData.resourceId
      );
      
      if (existing) {
        return res.status(400).json({ error: "Permission already exists for this user" });
      }
      
      const permission = await storage.grantPermission({
        ...validatedData,
        grantedBy: granterId
      });
      
      res.json(permission);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error granting permission:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Get permissions for a resource
  app.get("/api/permissions/:resourceType/:resourceId", isAuthenticated, async (req: any, res) => {
    try {
      const { resourceType, resourceId } = req.params;
      const userId = req.user.id;
      
      // Check if user has access to view permissions
      const hasPermission = await storage.checkPermission(userId, resourceType, resourceId, 'viewer');
      
      if (!hasPermission) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const permissions = await storage.getPermissionsByResource(resourceType, resourceId);
      res.json(permissions);
    } catch (error) {
      console.error("Error getting permissions:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Revoke permission
  app.delete("/api/permissions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const permissionId = req.params.id;
      const userId = req.user.id;
      
      // TODO: Check if user has admin permission on the resource
      // For now, allow deletion
      
      const success = await storage.revokePermission(permissionId);
      
      if (!success) {
        return res.status(404).json({ error: "Permission not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error revoking permission:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Create shared link
  app.post("/api/shared-links", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = createSharedLinkSchema.parse(req.body);
      const userId = req.user.id;
      
      // Check if user has admin permission
      const hasPermission = await storage.checkPermission(
        userId,
        validatedData.resourceType,
        validatedData.resourceId,
        'admin'
      );
      
      if (!hasPermission) {
        return res.status(403).json({ error: "You don't have permission to create shared links for this resource" });
      }
      
      // Generate random token
      const { randomBytes } = await import("crypto");
      const token = randomBytes(32).toString("hex");
      
      const sharedLink = await storage.createSharedLink({
        ...validatedData,
        token,
        createdBy: userId,
        expiresAt: validatedData.expiresAt ? new Date(validatedData.expiresAt) : null
      });
      
      res.json(sharedLink);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error creating shared link:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Get shared links for a resource
  app.get("/api/shared-links/:resourceType/:resourceId", isAuthenticated, async (req: any, res) => {
    try {
      const { resourceType, resourceId } = req.params;
      const userId = req.user.id;
      
      // Check if user has admin permission
      const hasPermission = await storage.checkPermission(userId, resourceType, resourceId, 'admin');
      
      if (!hasPermission) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const links = await storage.getSharedLinksByResource(resourceType, resourceId);
      res.json(links);
    } catch (error) {
      console.error("Error getting shared links:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Delete shared link
  app.delete("/api/shared-links/:id", isAuthenticated, async (req: any, res) => {
    try {
      const linkId = req.params.id;
      
      const success = await storage.deleteSharedLink(linkId);
      
      if (!success) {
        return res.status(404).json({ error: "Shared link not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting shared link:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Get all users (for sharing autocomplete)
  app.get("/api/users/search", isAuthenticated, async (req: any, res) => {
    try {
      const query = req.query.q as string || '';
      
      // Search for user by email or username
      if (!query.trim()) {
        return res.json([]);
      }
      
      // Try to find user by email
      const userByEmail = await storage.getUserByEmail(query);
      if (userByEmail) {
        return res.json([{
          id: userByEmail.id,
          email: userByEmail.email,
          username: userByEmail.username,
          firstName: userByEmail.firstName,
          lastName: userByEmail.lastName
        }]);
      }
      
      // Try to find user by username
      const userByUsername = await storage.getUserByUsername(query);
      if (userByUsername) {
        return res.json([{
          id: userByUsername.id,
          email: userByUsername.email,
          username: userByUsername.username,
          firstName: userByUsername.firstName,
          lastName: userByUsername.lastName
        }]);
      }
      
      res.json([]);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== REFERENCE MATERIALS API ENDPOINTS ====================

  // Get all reference materials (with optional filtering)
  app.get("/api/reference-materials", isAuthenticated, async (req: any, res) => {
    try {
      const { status, category, owner } = req.query;
      let materials;

      if (owner === 'me') {
        // User's own materials (all statuses)
        materials = await storage.getReferenceMaterialsByOwner(req.user.id);
      } else if (req.user.isAdmin && status) {
        // Admin can filter by any status
        materials = await storage.getReferenceMaterialsByStatus(status);
      } else if (req.user.isAdmin) {
        // Admin can see all materials
        materials = await storage.getAllReferenceMaterials();
      } else {
        // Non-admin users can only see approved materials
        materials = await storage.getReferenceMaterialsByStatus('approved');
      }

      // Filter by category if specified
      if (category && materials) {
        materials = materials.filter(m => m.category === category);
      }

      res.json(materials);
    } catch (error) {
      console.error("Error fetching reference materials:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get approved expert materials (public)
  app.get("/api/reference-materials/approved/expert", isAuthenticated, async (req, res) => {
    try {
      const materials = await storage.getApprovedExpertMaterials();
      res.json(materials);
    } catch (error) {
      console.error("Error fetching approved expert materials:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get single reference material
  app.get("/api/reference-materials/:id", isAuthenticated, async (req, res) => {
    try {
      const material = await storage.getReferenceMaterial(req.params.id);
      if (!material) {
        return res.status(404).json({ error: "Reference material not found" });
      }
      res.json(material);
    } catch (error) {
      console.error("Error fetching reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create new reference material
  app.post("/api/reference-materials", isAuthenticated, async (req: any, res) => {
    try {
      const { title, description, fileType, fileUrl, extractedContent, category, tags, metadata } = req.body;

      // Validate required fields
      if (!title || !fileType || !category) {
        return res.status(400).json({ error: "Missing required fields: title, fileType, category" });
      }

      const material = await storage.createReferenceMaterial({
        title,
        description: description || null,
        fileType,
        fileUrl: fileUrl || null,
        extractedContent: extractedContent || null,
        category,
        status: "pending",
        tags: tags || [],
        metadata: metadata || null,
        rejectionReason: null
      });

      res.status(201).json(material);
    } catch (error) {
      console.error("Error creating reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update reference material
  app.put("/api/reference-materials/:id", isAuthenticated, async (req: any, res) => {
    try {
      const material = await storage.getReferenceMaterial(req.params.id);
      
      if (!material) {
        return res.status(404).json({ error: "Reference material not found" });
      }

      // Only owner can update
      if (material.ownerId !== req.user.id) {
        return res.status(403).json({ error: "You don't have permission to update this material" });
      }

      const { title, description, tags, metadata } = req.body;
      
      const updated = await storage.updateReferenceMaterial(req.params.id, {
        title,
        description,
        tags,
        metadata
      });

      res.json(updated);
    } catch (error) {
      console.error("Error updating reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete reference material
  app.delete("/api/reference-materials/:id", isAuthenticated, async (req: any, res) => {
    try {
      const material = await storage.getReferenceMaterial(req.params.id);
      
      if (!material) {
        return res.status(404).json({ error: "Reference material not found" });
      }

      // Only owner can delete
      if (material.ownerId !== req.user.id) {
        return res.status(403).json({ error: "You don't have permission to delete this material" });
      }

      const success = await storage.deleteReferenceMaterial(req.params.id);
      
      if (!success) {
        return res.status(404).json({ error: "Failed to delete reference material" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Search reference materials
  app.get("/api/reference-materials/search", isAuthenticated, async (req, res) => {
    try {
      const query = req.query.q as string || '';
      const tags = req.query.tags ? (req.query.tags as string).split(',') : undefined;
      
      const materials = await storage.searchReferenceMaterials(query, tags);
      res.json(materials);
    } catch (error) {
      console.error("Error searching reference materials:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin: Approve reference material
  app.post("/api/reference-materials/:id/approve", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const material = await storage.getReferenceMaterial(req.params.id);
      
      if (!material) {
        return res.status(404).json({ error: "Reference material not found" });
      }

      const approved = await storage.approveReferenceMaterial(req.params.id, req.user.id);
      res.json(approved);
    } catch (error) {
      console.error("Error approving reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin: Reject reference material
  app.post("/api/reference-materials/:id/reject", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const material = await storage.getReferenceMaterial(req.params.id);
      
      if (!material) {
        return res.status(404).json({ error: "Reference material not found" });
      }

      const { reason } = req.body;
      if (!reason) {
        return res.status(400).json({ error: "Rejection reason is required" });
      }

      const rejected = await storage.rejectReferenceMaterial(req.params.id, reason);
      res.json(rejected);
    } catch (error) {
      console.error("Error rejecting reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin: Get all reference materials (all statuses)
  app.get("/api/admin/reference-materials", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const materials = await storage.getAllReferenceMaterials();
      res.json(materials);
    } catch (error) {
      console.error("Error fetching all reference materials:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin: Get all pending materials for review
  app.get("/api/admin/reference-materials/pending", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const materials = await storage.getReferenceMaterialsByStatus("pending");
      res.json(materials);
    } catch (error) {
      console.error("Error fetching pending reference materials:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin: Approve reference material (admin route)
  app.post("/api/admin/reference-materials/:id/approve", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const material = await storage.getReferenceMaterial(req.params.id);
      
      if (!material) {
        return res.status(404).json({ error: "Reference material not found" });
      }

      const approved = await storage.approveReferenceMaterial(req.params.id, req.user.id);
      res.json(approved);
    } catch (error) {
      console.error("Error approving reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Admin: Reject reference material (admin route)
  app.post("/api/admin/reference-materials/:id/reject", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const material = await storage.getReferenceMaterial(req.params.id);
      
      if (!material) {
        return res.status(404).json({ error: "Reference material not found" });
      }

      const { reason } = req.body;
      if (!reason) {
        return res.status(400).json({ error: "Rejection reason is required" });
      }

      const rejected = await storage.rejectReferenceMaterial(req.params.id, reason);
      res.json(rejected);
    } catch (error) {
      console.error("Error rejecting reference material:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== FILE UPLOAD API ENDPOINT ====================
  
  // Configure multer for file uploads
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
      // Allow common document types
      const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/gif'
      ];
      
      if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Allowed: PDF, Word, PowerPoint, Text, Images'));
      }
    }
  });

  // Upload file to Google Drive
  app.post("/api/upload", isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const file = req.file;
      
      // Upload to Google Drive
      const result = await uploadFileToGoogleDrive(
        file.originalname,
        file.mimetype,
        file.buffer
      );
      
      res.json({
        url: result.url,
        fileName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        driveId: result.id
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to upload file";
      res.status(500).json({ error: errorMessage });
    }
  });

  // Upload logo to Object Storage (admin only)
  const logoUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB limit for logo
    },
    fileFilter: (req, file, cb) => {
      // Only allow image files
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml', 'image/webp'];
      
      if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Allowed: JPEG, PNG, GIF, SVG, WebP'));
      }
    }
  });

  app.post("/api/admin/upload-logo", isAuthenticated, isAdmin, logoUpload.single('logo'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No logo file uploaded" });
      }

      const file = req.file;

      // Generate unique filename
      const timestamp = Date.now();
      const ext = file.originalname.split('.').pop();
      const filename = `logo-${timestamp}.${ext}`;
      
      // Save to client/public/uploads directory
      const path = await import('path');
      const fs = await import('fs/promises');
      const uploadsDir = path.join(process.cwd(), 'client', 'public', 'uploads');
      
      // Ensure directory exists
      await fs.mkdir(uploadsDir, { recursive: true });
      
      const filePath = path.join(uploadsDir, filename);
      await fs.writeFile(filePath, file.buffer);

      // Return public URL (served by Vite)
      const publicUrl = `/uploads/${filename}`;
      
      res.json({
        url: publicUrl,
        fileName: filename,
        size: file.size,
        mimeType: file.mimetype
      });
    } catch (error) {
      console.error("Error uploading logo:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to upload logo";
      res.status(500).json({ error: errorMessage });
    }
  });

  // ============================================
  // ODOO INTEGRATION API ENDPOINTS
  // ============================================

  // Health check endpoint (public)
  app.get("/api/odoo/health", async (req, res) => {
    res.json({ 
      status: "ok", 
      service: "GiaoAnAI",
      version: "1.0.0",
      timestamp: new Date().toISOString()
    });
  });

  // Verify API key
  app.post("/api/odoo/auth/verify", apiKeyAuth, async (req: any, res) => {
    res.json({
      valid: true,
      keyName: req.apiKey.name,
      permissions: req.apiKey.permissions,
      expiresAt: req.apiKey.expiresAt
    });
  });

  // Create lesson plan (Odoo → GiaoAnAI)
  app.post("/api/odoo/lesson-plans", apiKeyAuth, requirePermission('write'), async (req: any, res) => {
    try {
      // Validate input using existing schema
      const odooLessonPlanSchema = z.object({
        title: z.string().min(1),
        subject: z.string().min(1),
        studentInfo: z.object({
          ageGroup: z.string().min(1),
          interests: z.array(z.string()).default([]),
          priorKnowledge: z.string().default(""),
          learningStyle: z.array(z.string()).default([]),
        }),
        duration: z.object({
          hoursPerSession: z.number().min(0.5).default(1.5),
          sessionsPerWeek: z.number().min(1).default(2),
          totalWeeks: z.number().min(1).default(8),
        }),
        teacherExperience: z.string().default("intermediate"),
        steamTopic: z.string().default("AI & Robotics"),
        learningSpace: z.object({
          facilityLevel: z.enum(["basic", "intermediate", "advanced"]).default("intermediate"),
          equipment: z.array(z.string()).default([]),
          hasMultipleSpaces: z.boolean().default(false),
        }),
        teachingMethod: z.string().default("Project-based learning"),
        learningActivities: z.object({
          groupWork: z.boolean().default(true),
          individualWork: z.boolean().default(true),
          interactiveTools: z.array(z.string()).default([]),
          handsOnActivities: z.boolean().default(true),
          digitalTools: z.array(z.string()).default([]),
        }),
        assessmentActivities: z.object({
          formativeAssessment: z.array(z.string()).default([]),
          summativeAssessment: z.array(z.string()).default([]),
          selfAssessment: z.boolean().default(false),
        }),
        externalRef: z.string().optional(), // Odoo record ID for reference
      });

      const validatedData = odooLessonPlanSchema.parse(req.body);
      
      // Create lesson plan with API key owner as user
      const userId = req.apiKey.userId || null;
      
      const lessonPlan = await storage.createLessonPlan({
        ...validatedData,
        userId,
        ageGroup: validatedData.studentInfo.ageGroup,
        status: "generating",
        dataSourceConfig: null,
        roboticsInfo: null,
        equipmentDetails: null,
        weeklyPlan: null,
        timeAllocation: null,
        materialsList: null,
      });

      // Start background generation
      generateLessonPlanContent(lessonPlan.id, validatedData, null);

      res.status(201).json({ 
        id: lessonPlan.id, 
        status: "generating",
        message: "Lesson plan is being generated. Use GET /api/odoo/lesson-plans/:id to check status."
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      console.error("Error creating lesson plan via Odoo API:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get lesson plan by ID (Odoo → GiaoAnAI)
  app.get("/api/odoo/lesson-plans/:id", apiKeyAuth, requirePermission('read'), async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      
      if (!lessonPlan) {
        return res.status(404).json({ error: "Lesson plan not found" });
      }

      // Return lesson plan data
      res.json({
        id: lessonPlan.id,
        title: lessonPlan.title,
        subject: lessonPlan.subject,
        ageGroup: lessonPlan.ageGroup,
        status: lessonPlan.status,
        generatedContent: lessonPlan.generatedContent,
        worksheets: lessonPlan.worksheets,
        slides: lessonPlan.slides,
        avatarScript: lessonPlan.avatarScript,
        createdAt: lessonPlan.createdAt,
        updatedAt: lessonPlan.updatedAt,
      });
    } catch (error) {
      console.error("Error fetching lesson plan via Odoo API:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // List all lesson plans (Odoo → GiaoAnAI)
  app.get("/api/odoo/lesson-plans", apiKeyAuth, requirePermission('read'), async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const status = req.query.status as string;

      // Get lesson plans (optionally filtered by user if API key has userId)
      let lessonPlans;
      
      if (req.apiKey.userId) {
        lessonPlans = await storage.getLessonPlansByUser(req.apiKey.userId);
      } else {
        // Admin API key - get all lesson plans
        lessonPlans = await storage.getAllLessonPlans();
      }

      // Filter by status if provided
      if (status) {
        lessonPlans = lessonPlans.filter((lp: any) => lp.status === status);
      }

      // Apply pagination
      const total = lessonPlans.length;
      const paginatedPlans = lessonPlans.slice(offset, offset + limit);

      res.json({
        data: paginatedPlans.map((lp: any) => ({
          id: lp.id,
          title: lp.title,
          subject: lp.subject,
          ageGroup: lp.ageGroup,
          status: lp.status,
          createdAt: lp.createdAt,
          updatedAt: lp.updatedAt,
        })),
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        }
      });
    } catch (error) {
      console.error("Error listing lesson plans via Odoo API:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Generate PDF for lesson plan (Odoo → GiaoAnAI)
  app.get("/api/odoo/lesson-plans/:id/pdf", apiKeyAuth, requirePermission('read'), async (req: any, res) => {
    try {
      const lessonPlan = await storage.getLessonPlan(req.params.id);
      
      if (!lessonPlan || !lessonPlan.generatedContent) {
        return res.status(404).json({ error: "Lesson plan not found or not generated" });
      }

      const pdfBuffer = await pdfGeneratorService.generateLessonPlanPDF(
        lessonPlan.generatedContent as any,
        {
          title: lessonPlan.title,
          subject: lessonPlan.subject,
          ageGroup: lessonPlan.ageGroup,
        }
      );
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="lesson-plan-${lessonPlan.id}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF via Odoo API:", error);
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  });

  // Admin: Create API key (protected)
  app.post("/api/admin/api-keys", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const apiKeySchema = z.object({
        name: z.string().min(1),
        permissions: z.array(z.enum(['read', 'write', 'admin'])).default(['read']),
        expiresAt: z.string().optional(),
      });

      const { name, permissions, expiresAt } = apiKeySchema.parse(req.body);

      // Generate random API key
      const apiKey = `giaoai_${crypto.randomBytes(32).toString('hex')}`;
      const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
      const keyPrefix = apiKey.substring(0, 15); // "giaoai_" + first 8 chars

      const newApiKey = await storage.createApiKey({
        name,
        keyHash,
        keyPrefix,
        permissions,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdBy: req.user.id,
        isActive: true,
        userId: null,
        metadata: null,
      });

      res.status(201).json({
        id: newApiKey.id,
        name: newApiKey.name,
        apiKey: apiKey, // Only shown once!
        keyPrefix: newApiKey.keyPrefix,
        permissions: newApiKey.permissions,
        expiresAt: newApiKey.expiresAt,
        message: "IMPORTANT: Save this API key securely. It will not be shown again!"
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Error creating API key:", error);
      res.status(500).json({ error: "Failed to create API key" });
    }
  });

  // Admin: List API keys (protected)
  app.get("/api/admin/api-keys", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const apiKeys = await storage.getAllApiKeys();
      
      res.json({
        data: apiKeys.map(key => ({
          id: key.id,
          name: key.name,
          keyPrefix: key.keyPrefix,
          permissions: key.permissions,
          isActive: key.isActive,
          lastUsedAt: key.lastUsedAt,
          expiresAt: key.expiresAt,
          createdAt: key.createdAt,
        }))
      });
    } catch (error) {
      console.error("Error listing API keys:", error);
      res.status(500).json({ error: "Failed to list API keys" });
    }
  });

  // Admin: Revoke API key (protected)
  app.delete("/api/admin/api-keys/:id", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      await storage.revokeApiKey(req.params.id);
      res.json({ message: "API key revoked successfully" });
    } catch (error) {
      console.error("Error revoking API key:", error);
      res.status(500).json({ error: "Failed to revoke API key" });
    }
  });
}
