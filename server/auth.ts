import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User } from "@shared/schema";
import { pool } from "./db";

declare global {
  namespace Express {
    interface User extends User {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  // Session configuration using PostgreSQL (connect-pg-simple) to persist sessions
  const PgSession = connectPgSimple(session);
  const sessionStore = new PgSession({
    pool,
    tableName: "sessions",
    createTableIfMissing: false,
    pruneSessionInterval: 60 * 60, // seconds; prune every hour
  });

  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "your-secret-key-here",
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false, { message: "Tên đăng nhập hoặc mật khẩu không đúng" });
        }
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });

  // Register endpoint
  app.post("/api/register", async (req, res, next) => {
    try {
      const { username, email, password, firstName, lastName } = req.body;

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Tên đăng nhập đã tồn tại" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email đã được sử dụng" });
      }

      // Create new user
      const user = await storage.createUser({
        username,
        email,
        password: await hashPassword(password),
        firstName: firstName || "",
        lastName: lastName || "",
      });

      // Log the user in after registration
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isAdmin: user.isAdmin,
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error("Registration error details:", errorMessage);
      console.error("Registration error stack:", errorStack);
      res.status(500).json({ 
        message: "Lỗi server khi đăng ký",
        error: process.env.NODE_ENV === "development" ? errorMessage : undefined,
        details: process.env.NODE_ENV === "development" ? (errorStack?.split('\n').slice(0, 3).join('\n')) : undefined
      });
    }
  });

  // Login endpoint
  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        console.error("Login error:", err);
        return next(err);
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Đăng nhập thất bại" });
      }
      req.login(user, (err) => {
        if (err) {
          console.error("Session login error:", err);
          return next(err);
        }
        res.status(200).json({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isAdmin: user.isAdmin,
        });
      });
    })(req, res, next);
  });

  // Logout endpoint
  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  // Get current user endpoint - supports both session and JWT auth
  app.get("/api/user", (req, res) => {
    // Try JWT first
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      try {
        const ssoSecret = process.env.SSO_SECRET_KEY || process.env.SESSION_SECRET || "your-secret-key-here";
        const decoded = jwt.verify(token, ssoSecret);
        
        // Return user info from JWT
        return res.json({
          id: (decoded as any).userId,
          email: (decoded as any).email,
          firstName: (decoded as any).firstName,
          lastName: (decoded as any).lastName,
          isAdmin: (decoded as any).isAdmin,
          odooId: (decoded as any).odooId,
        });
      } catch (error) {
        // Invalid JWT, fall through to session check
      }
    }
    
    // Fall back to session authentication
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const user = req.user as User;
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isAdmin: user.isAdmin,
    });
  });
}

// Middleware to verify JWT token from Authorization header (for iFrame/Cross-Origin requests)
export function verifyJWT(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '');
  
  if (!token) {
    // No token, try session auth
    if (req.isAuthenticated()) {
      return next();
    }
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const ssoSecret = process.env.SSO_SECRET_KEY || process.env.SESSION_SECRET || "your-secret-key-here";
    const decoded = jwt.verify(token, ssoSecret);
    
    // Attach decoded token to request
    req.jwtUser = decoded;
    req.isJWTAuth = true;
    // Also create a user-like object for compatibility with routes that expect req.user
    req.user = {
      id: (decoded as any).userId,
      odooId: (decoded as any).odooId,
      email: (decoded as any).email,
      firstName: (decoded as any).firstName,
      lastName: (decoded as any).lastName,
      isAdmin: (decoded as any).isAdmin,
    };
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized - Invalid token" });
  }
}

// Middleware to check if user is authenticated
export function isAuthenticated(req: any, res: any, next: any) {
  // First try JWT from Authorization header (for iFrame/cross-origin)
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '');
    try {
      const ssoSecret = process.env.SSO_SECRET_KEY || process.env.SESSION_SECRET || "your-secret-key-here";
      const decoded = jwt.verify(token, ssoSecret);
      
      req.jwtUser = decoded;
      req.user = {
        id: (decoded as any).userId,
        odooId: (decoded as any).odooId,
        email: (decoded as any).email,
        firstName: (decoded as any).firstName,
        lastName: (decoded as any).lastName,
        isAdmin: (decoded as any).isAdmin,
      };
      return next();
    } catch (error) {
      // Invalid token, fall through to session check
    }
  }
  
  // Fall back to session authentication
  if (req.isAuthenticated()) {
    return next();
  }
  
  res.status(401).json({ message: "Unauthorized" });
}

export { hashPassword, comparePasswords };