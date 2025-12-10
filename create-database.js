// Script to create a separate database for GiaoAnAI
import { Pool } from 'pg';
import './server/load-env.js';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL not set!');
  process.exit(1);
}

// Parse connection string to get base connection (without database name)
const url = new URL(DATABASE_URL.replace('postgresql://', 'http://'));
const baseUrl = `postgresql://${url.username}:${url.password}@${url.hostname}:${url.port || 5432}/postgres`;

console.log('📝 Connecting to PostgreSQL...');
const pool = new Pool({ 
  connectionString: baseUrl,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

try {
  const client = await pool.connect();
  const dbName = 'giaoanai'; // New database name
  
  // Check if database exists
  const checkDb = await client.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`,
    [dbName]
  );
  
  if (checkDb.rows.length === 0) {
    console.log(`📝 Creating database: ${dbName}...`);
    // Use template0 to avoid collation issues
    await client.query(`CREATE DATABASE ${dbName} WITH TEMPLATE template0 ENCODING 'UTF8'`);
    console.log(`✅ Database ${dbName} created successfully!`);
  } else {
    console.log(`✅ Database ${dbName} already exists.`);
  }
  
  client.release();
  await pool.end();
  
  console.log(`\n💡 Update your .env file:`);
  console.log(`DATABASE_URL=postgresql://${url.username}:${url.password}@${url.hostname}:${url.port || 5432}/${dbName}`);
  
  process.exit(0);
} catch (error) {
  console.error('❌ Error:', error.message);
  await pool.end();
  process.exit(1);
}

