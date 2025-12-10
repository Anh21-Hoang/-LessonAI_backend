// Script to create database tables
import { readFileSync } from 'fs';
import { Pool } from 'pg';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env
import './server/load-env.js';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL not set!');
  process.exit(1);
}

const pool = new Pool({ 
  connectionString: DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

try {
  const sqlFile = join(__dirname, 'create-tables.sql');
  const sql = readFileSync(sqlFile, 'utf-8');
  
  console.log('📝 Creating database tables...');
  const client = await pool.connect();
  
  // Remove comments and split by semicolons, but preserve multi-line statements
  const cleanedSql = sql
    .split('\n')
    .filter(line => !line.trim().startsWith('--'))
    .join('\n');
  
  // Split by semicolons, but be careful with multi-line statements
  const statements = cleanedSql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);
  
  console.log(`📊 Found ${statements.length} SQL statements to execute\n`);
  
  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];
    if (statement) {
      try {
        await client.query(statement);
        const preview = statement.split('\n')[0].substring(0, 60).trim();
        console.log(`✅ [${i + 1}/${statements.length}] ${preview}...`);
      } catch (error) {
        // Ignore "already exists" and "duplicate" errors
        const errorMsg = error.message.toLowerCase();
        if (errorMsg.includes('already exists') || 
            errorMsg.includes('duplicate') ||
            (errorMsg.includes('relation') && errorMsg.includes('already exists'))) {
          const preview = statement.split('\n')[0].substring(0, 50).trim();
          console.log(`⚠️  [${i + 1}/${statements.length}] Skipped (already exists): ${preview}...`);
        } else {
          console.error(`❌ [${i + 1}/${statements.length}] Error:`, error.message);
          const preview = statement.split('\n').slice(0, 2).join(' ').substring(0, 100);
          console.error('   Statement:', preview);
        }
      }
    }
  }
  
  client.release();
  console.log('✅ Database tables created successfully!');
  
  // Verify tables
  const tablesCheck = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `);
  
  console.log('\n📊 Created tables:');
  tablesCheck.rows.forEach(row => {
    console.log(`  - ${row.table_name}`);
  });
  
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error creating tables:', error.message);
  console.error(error);
  await pool.end();
  process.exit(1);
}

