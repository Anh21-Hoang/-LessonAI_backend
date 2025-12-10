// Quick script to test database connection
import { Pool } from 'pg';
import './server/load-env.js';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://anhhoang:anhhoang@localhost:5432/lydinc';

console.log('Testing database connection...');
console.log('DATABASE_URL:', DATABASE_URL.replace(/:[^:@]+@/, ':****@')); // Hide password

const pool = new Pool({ 
  connectionString: DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

try {
  const client = await pool.connect();
  const result = await client.query('SELECT NOW() as current_time, version() as pg_version');
  console.log('✅ Database connection successful!');
  console.log('Current time:', result.rows[0].current_time);
  console.log('PostgreSQL version:', result.rows[0].pg_version.split('\n')[0]);
  
  // Check if users table exists
  const tableCheck = await client.query(`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'users'
    );
  `);
  
  if (tableCheck.rows[0].exists) {
    console.log('✅ Users table exists');
    
    // Count users
    const userCount = await client.query('SELECT COUNT(*) as count FROM users');
    console.log(`📊 Total users in database: ${userCount.rows[0].count}`);
  } else {
    console.log('❌ Users table does NOT exist. Run: npm run db:push');
  }
  
  client.release();
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Database connection failed!');
  console.error('Error:', error.message);
  console.error('Details:', error);
  
  if (error.message.includes('ECONNREFUSED')) {
    console.error('\n💡 Possible issues:');
    console.error('1. PostgreSQL service is not running');
    console.error('2. Wrong host/port in DATABASE_URL');
    console.error('3. Firewall blocking connection');
  } else if (error.message.includes('password authentication failed')) {
    console.error('\n💡 Wrong username/password in DATABASE_URL');
  } else if (error.message.includes('database') && error.message.includes('does not exist')) {
    console.error('\n💡 Database "lydinc" does not exist. Create it first:');
    console.error('   CREATE DATABASE lydinc;');
  }
  
  if (pool) {
    try {
      await pool.end();
    } catch (e) {
      // Ignore
    }
  }
  process.exit(1);
}

