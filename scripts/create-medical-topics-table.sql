-- Create medical_topics table for medical education topics
-- This table stores topic information for the medical education app

CREATE TABLE IF NOT EXISTS medical_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  specialty TEXT NOT NULL,
  description TEXT,
  difficulty_level TEXT DEFAULT 'Intermediate' CHECK (difficulty_level IN ('Beginner', 'Intermediate', 'Advanced')),
  duration_minutes INTEGER DEFAULT 0,
  icon TEXT,
  lecture_count INTEGER DEFAULT 0,
  color TEXT DEFAULT 'from-emerald-500 to-emerald-600',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_medical_topics_name ON medical_topics(name);
CREATE INDEX IF NOT EXISTS idx_medical_topics_specialty ON medical_topics(specialty);
CREATE INDEX IF NOT EXISTS idx_medical_topics_difficulty ON medical_topics(difficulty_level);

-- Insert some sample medical topics
INSERT INTO medical_topics (name, specialty, description, difficulty_level, duration_minutes, icon, lecture_count, color) VALUES
('Cardiology', 'Internal Medicine', 'Comprehensive cardiac assessment and management', 'Intermediate', 240, 'heartbeat', 24, 'from-red-500 to-red-600'),
('Neurology', 'Neurology', 'Neurological examination and diagnostic approaches', 'Advanced', 360, 'brain', 18, 'from-blue-500 to-blue-600'),
('General Surgery', 'Surgery', 'Surgical principles and common procedures', 'Intermediate', 300, 'scalpel', 32, 'from-green-500 to-green-600'),
('Emergency Medicine', 'Emergency Medicine', 'Critical care and emergency procedures', 'Advanced', 180, 'ambulance', 28, 'from-orange-500 to-orange-600'),
('Pediatrics', 'Pediatrics', 'Child health assessment and management', 'Intermediate', 240, 'baby', 22, 'from-purple-500 to-purple-600'),
('Obstetrics & Gynecology', 'OB/GYN', 'Women\'s health and reproductive medicine', 'Intermediate', 300, 'female', 26, 'from-pink-500 to-pink-600')
ON CONFLICT (name) DO NOTHING;

-- Display the created data
SELECT 
  id,
  name,
  specialty,
  difficulty_level,
  duration_minutes,
  lecture_count,
  created_at
FROM medical_topics
ORDER BY specialty, name;
