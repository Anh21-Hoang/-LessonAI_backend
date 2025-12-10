// Load environment variables from .env file BEFORE any other imports
import { readFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try multiple possible .env locations
const possibleEnvPaths = [
  join(__dirname, "..", ".env"),
  join(process.cwd(), ".env"),
  resolve(process.cwd(), ".env"),
];

let envLoaded = false;
for (const envPath of possibleEnvPaths) {
  if (existsSync(envPath)) {
    try {
      const envFile = readFileSync(envPath, "utf-8");
      envFile.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith("#")) {
          const equalIndex = trimmed.indexOf("=");
          if (equalIndex > 0) {
            const key = trimmed.substring(0, equalIndex).trim();
            const value = trimmed.substring(equalIndex + 1).trim();
            // Remove quotes if present
            const cleanValue = value.replace(/^["']|["']$/g, "");
            if (key) {
              process.env[key] = cleanValue;
            }
          }
        }
      });
      console.log(`[ENV] Loaded .env from: ${envPath}`);
      envLoaded = true;
      break;
    } catch (error) {
      console.warn(`[ENV] Could not load .env from ${envPath}:`, error);
    }
  }
}

if (!envLoaded) {
  console.warn("[ENV] No .env file found. Make sure .env exists in project root.");
}

// Verify DATABASE_URL is loaded
if (!process.env.DATABASE_URL) {
  console.error("[ENV] ERROR: DATABASE_URL is not set after loading .env file!");
  console.error("[ENV] Please check your .env file contains: DATABASE_URL=...");
}




