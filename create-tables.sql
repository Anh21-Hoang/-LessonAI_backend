-- Create sessions table for session storage
CREATE TABLE IF NOT EXISTS sessions (
  sid VARCHAR PRIMARY KEY,
  sess JSONB NOT NULL,
  expire TIMESTAMP NOT NULL
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR UNIQUE NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  first_name VARCHAR,
  last_name VARCHAR,
  profile_image_url VARCHAR,
  is_admin BOOLEAN DEFAULT false NOT NULL,
  odoo_id INTEGER UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create lesson_plans table
CREATE TABLE IF NOT EXISTS lesson_plans (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR REFERENCES users(id),
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  age_group TEXT NOT NULL,
  duration JSONB NOT NULL,
  student_info JSONB NOT NULL,
  teacher_experience TEXT NOT NULL,
  steam_topic TEXT NOT NULL,
  learning_space JSONB NOT NULL,
  teaching_method TEXT NOT NULL,
  learning_activities JSONB NOT NULL,
  assessment_activities JSONB NOT NULL,
  robotics_info JSONB,
  equipment_details JSONB,
  weekly_plan JSONB,
  time_allocation JSONB,
  materials_list JSONB,
  generated_content JSONB,
  worksheets JSONB,
  slides JSONB,
  speaker_notes JSONB,
  avatar_script TEXT,
  folder_id VARCHAR REFERENCES folders(id) ON DELETE SET NULL,
  data_source_config JSONB,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create generated_content table
CREATE TABLE IF NOT EXISTS generated_content (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_plan_id VARCHAR REFERENCES lesson_plans(id),
  content_type TEXT NOT NULL,
  content JSONB NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create website_config table
CREATE TABLE IF NOT EXISTS website_config (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key VARCHAR UNIQUE NOT NULL,
  config_value JSONB NOT NULL,
  config_type TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMP DEFAULT NOW(),
  updated_by VARCHAR REFERENCES users(id)
);

-- Create programs table
CREATE TABLE IF NOT EXISTS programs (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  owner_id VARCHAR REFERENCES users(id) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create folders table (self-referencing for nested folders)
CREATE TABLE IF NOT EXISTS folders (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  program_id VARCHAR REFERENCES programs(id) ON DELETE CASCADE NOT NULL,
  parent_folder_id VARCHAR REFERENCES folders(id) ON DELETE CASCADE,
  owner_id VARCHAR REFERENCES users(id) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  folder_id VARCHAR REFERENCES folders(id) ON DELETE CASCADE NOT NULL,
  owner_id VARCHAR REFERENCES users(id) NOT NULL,
  status TEXT DEFAULT 'draft',
  content JSONB,
  external_link TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create permissions table
CREATE TABLE IF NOT EXISTS permissions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type TEXT NOT NULL,
  resource_id VARCHAR NOT NULL,
  user_id VARCHAR REFERENCES users(id) NOT NULL,
  permission_level TEXT NOT NULL,
  granted_by VARCHAR REFERENCES users(id) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create shared_links table
CREATE TABLE IF NOT EXISTS shared_links (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  token VARCHAR UNIQUE NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id VARCHAR NOT NULL,
  permission_level TEXT NOT NULL,
  created_by VARCHAR REFERENCES users(id) NOT NULL,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create reference_materials table
CREATE TABLE IF NOT EXISTS reference_materials (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  file_type TEXT NOT NULL,
  file_url TEXT,
  extracted_content TEXT,
  category TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  owner_id VARCHAR REFERENCES users(id) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT NOW(),
  approved_at TIMESTAMP,
  approved_by VARCHAR REFERENCES users(id),
  rejection_reason TEXT,
  metadata JSONB
);

-- Create api_keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  user_id VARCHAR REFERENCES users(id),
  is_active BOOLEAN DEFAULT true NOT NULL,
  permissions TEXT[] DEFAULT ARRAY['read']::TEXT[],
  last_used_at TIMESTAMP,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  created_by VARCHAR REFERENCES users(id),
  metadata JSONB
);

-- Create indexes
CREATE INDEX IF NOT EXISTS IDX_session_expire ON sessions(expire);

