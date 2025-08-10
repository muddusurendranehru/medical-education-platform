-- Migration script to convert medical_topics table from SERIAL to UUID
-- Run this script if you have existing data in your medical_topics table

-- Step 1: Add a new UUID column to medical_topics
ALTER TABLE medical_topics ADD COLUMN new_id UUID DEFAULT gen_random_uuid();

-- Step 2: Update the new_id column with unique UUIDs for existing records
UPDATE medical_topics SET new_id = gen_random_uuid() WHERE new_id IS NULL;

-- Step 3: Drop the old primary key constraint
ALTER TABLE medical_topics DROP CONSTRAINT medical_topics_pkey;

-- Step 4: Drop the old id column
ALTER TABLE medical_topics DROP COLUMN id;

-- Step 5: Rename the new_id column to id
ALTER TABLE medical_topics RENAME COLUMN new_id TO id;

-- Step 6: Add primary key constraint to the new UUID column
ALTER TABLE medical_topics ADD PRIMARY KEY (id);

-- Step 7: Update user_progress table to use UUID for topic_id
-- First, add a new UUID column
ALTER TABLE user_progress ADD COLUMN new_topic_id UUID;

-- Step 8: Update the new_topic_id column with the corresponding UUIDs from medical_topics
UPDATE user_progress 
SET new_topic_id = medical_topics.id 
FROM medical_topics 
WHERE user_progress.topic_id::text = medical_topics.id::text;

-- Step 9: Drop the old topic_id column and rename the new one
ALTER TABLE user_progress DROP COLUMN topic_id;
ALTER TABLE user_progress RENAME COLUMN new_topic_id TO topic_id;

-- Step 10: Add foreign key constraint back to user_progress
ALTER TABLE user_progress ADD CONSTRAINT fk_topic FOREIGN KEY (topic_id) REFERENCES medical_topics(id) ON DELETE CASCADE;

-- Step 11: Check if clinical_lectures table has topic_id field and update it too
DO $$
BEGIN
    -- Check if clinical_lectures table has topic_id column
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'clinical_lectures' 
        AND column_name = 'topic_id'
    ) THEN
        -- Add new UUID column
        EXECUTE 'ALTER TABLE clinical_lectures ADD COLUMN new_topic_id UUID';
        
        -- Update with corresponding UUIDs
        EXECUTE 'UPDATE clinical_lectures 
                SET new_topic_id = medical_topics.id 
                FROM medical_topics 
                WHERE clinical_lectures.topic_id::text = medical_topics.id::text';
        
        -- Drop old column and rename new one
        EXECUTE 'ALTER TABLE clinical_lectures DROP COLUMN topic_id';
        EXECUTE 'ALTER TABLE clinical_lectures RENAME COLUMN new_topic_id TO topic_id';
        
        -- Add foreign key constraint
        EXECUTE 'ALTER TABLE clinical_lectures ADD CONSTRAINT fk_clinical_lectures_topic 
                FOREIGN KEY (topic_id) REFERENCES medical_topics(id) ON DELETE CASCADE';
        
        RAISE NOTICE 'Updated clinical_lectures.topic_id to UUID';
    ELSE
        RAISE NOTICE 'clinical_lectures table does not have topic_id column, skipping';
    END IF;
END $$;

-- Step 12: Recreate indexes for better performance
CREATE INDEX IF NOT EXISTS idx_medical_topics_name ON medical_topics(name);
CREATE INDEX IF NOT EXISTS idx_medical_topics_specialty ON medical_topics(specialty);
CREATE INDEX IF NOT EXISTS idx_user_progress_topic ON user_progress(topic_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_phone ON user_progress(user_phone);

-- Step 13: Verify the migration
SELECT 
    'medical_topics' as table_name,
    COUNT(*) as record_count,
    'UUID' as id_type
FROM medical_topics
UNION ALL
SELECT 
    'user_progress' as table_name,
    COUNT(*) as record_count,
    'UUID' as id_type
FROM user_progress;

-- Migration complete! All topic_id references now use UUIDs
