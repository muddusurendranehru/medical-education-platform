-- Create user_progress table for tracking learning progress
-- This table tracks completed lectures and progress for Indian medical professionals

CREATE TABLE IF NOT EXISTS user_progress (
  id SERIAL PRIMARY KEY,
  user_phone VARCHAR(15) NOT NULL, -- Phone number as identifier (supports +91 format)
  lecture_id INTEGER NOT NULL,
  topic_id UUID NOT NULL,
  topic_name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  time_spent_minutes INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Foreign key constraints
  CONSTRAINT fk_lecture FOREIGN KEY (lecture_id) REFERENCES clinical_lectures(id) ON DELETE CASCADE,
  CONSTRAINT fk_topic FOREIGN KEY (topic_id) REFERENCES medical_topics(id) ON DELETE CASCADE,
  
  -- Unique constraint to prevent duplicate progress entries
  CONSTRAINT unique_user_lecture UNIQUE (user_phone, lecture_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_progress_phone ON user_progress(user_phone);
CREATE INDEX IF NOT EXISTS idx_user_progress_specialty ON user_progress(specialty);
CREATE INDEX IF NOT EXISTS idx_user_progress_completed ON user_progress(completed);
CREATE INDEX IF NOT EXISTS idx_user_progress_topic ON user_progress(topic_id);

-- Create a view for user progress summary by specialty (optional - for performance)
CREATE OR REPLACE VIEW user_progress_summary AS
SELECT 
  user_phone,
  specialty,
  COUNT(*) as total_lectures,
  COUNT(CASE WHEN completed = true THEN 1 END) as completed_lectures,
  ROUND(
    (COUNT(CASE WHEN completed = true THEN 1 END)::DECIMAL / COUNT(*)::DECIMAL) * 100, 2
  ) as completion_percentage,
  SUM(time_spent_minutes) as total_time_minutes,
  MAX(updated_at) as last_activity
FROM user_progress
GROUP BY user_phone, specialty;

-- Create a view for overall user progress (optional - for performance)
CREATE OR REPLACE VIEW user_overall_progress AS
SELECT 
  user_phone,
  COUNT(DISTINCT specialty) as total_specialties,
  COUNT(*) as total_lectures,
  COUNT(CASE WHEN completed = true THEN 1 END) as completed_lectures,
  ROUND(
    (COUNT(CASE WHEN completed = true THEN 1 END)::DECIMAL / COUNT(*)::DECIMAL) * 100, 2
  ) as overall_completion_percentage,
  SUM(time_spent_minutes) as total_time_minutes,
  MAX(updated_at) as last_activity
FROM user_progress
GROUP BY user_phone;

-- Insert sample data for testing (optional)
-- INSERT INTO user_progress (user_phone, lecture_id, topic_id, topic_name, specialty, completed, progress_percentage, time_spent_minutes) VALUES
-- ('+919876543210', 1, 'uuid-here', 'Acute Myocardial Infarction', 'Cardiology', true, 100, 45),
-- ('+919876543210', 2, 'uuid-here', 'Acute Ischemic Stroke', 'Neurology', false, 75, 30);

-- Grant permissions (adjust based on your Supabase setup)
-- GRANT ALL ON user_progress TO authenticated;
-- GRANT ALL ON user_progress_summary TO authenticated;
-- GRANT ALL ON user_overall_progress TO authenticated;
