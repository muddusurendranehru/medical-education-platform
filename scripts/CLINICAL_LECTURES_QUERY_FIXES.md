# Clinical Lectures Query Fixes

## Issue Identified

The application was experiencing database query errors because it was using `topic_name` (text) in queries to the `clinical_lectures` table, but the table structure uses `topic_id` (number) instead.

## Root Cause

The `clinical_lectures` table has a foreign key relationship with the `medical_topics` table using `topic_id` (numeric), not `topic_name` (text). This mismatch was causing query failures and incorrect data relationships.

## Changes Made

### 1. Updated Topics Page (`app/topics/[topicId]/page.js`)

**Before:**
```javascript
// Fetch lectures for this topic
const { data: lecturesData, error: lecturesError } = await supabase
  .from('clinical_lectures')
  .select('*')
  .eq('topic_name', topicData.name)  // ❌ Wrong column
  .order('created_at', { ascending: false });

// Fetch user progress
.eq('topic_name', topicData.name)  // ❌ Wrong column
```

**After:**
```javascript
// Fetch lectures for this topic
const { data: lecturesData, error: lecturesError } = await supabase
  .from('clinical_lectures')
  .select('*')
  .eq('topic_id', topicData.id)  // ✅ Correct column
  .order('created_at', { ascending: false });

// Fetch user progress
.eq('topic_id', topicData.id)  // ✅ Correct column
```

### 2. Updated Lectures Page (`app/lectures/[lectureId]/page.js`)

**Before:**
```javascript
// Fetch topic details
if (lectureData.topic_name) {  // ❌ Wrong column
  const { data: topicData, error: topicError } = await supabase
    .from('medical_topics')
    .select('*')
    .eq('name', lectureData.topic_name)  // ❌ Wrong approach
    .single();
}

// Fetch all lectures for the same topic
if (lectureData.topic_name) {  // ❌ Wrong column
  const { data: allLecturesData, error: allLecturesError } = await supabase
    .from('clinical_lectures')
    .select('*')
    .eq('topic_name', lectureData.topic_name)  // ❌ Wrong column
    .order('created_at', { ascending: true });
}
```

**After:**
```javascript
// Fetch topic details
if (lectureData.topic_id) {  // ✅ Correct column
  const { data: topicData, error: topicError } = await supabase
    .from('medical_topics')
    .select('*')
    .eq('id', lectureData.topic_id)  // ✅ Correct approach
    .single();
}

// Fetch all lectures for the same topic
if (lectureData.topic_id) {  // ✅ Correct column
  const { data: allLecturesData, error: allLecturesError } = await supabase
    .from('clinical_lectures')
    .select('*')
    .eq('topic_id', lectureData.topic_id)  // ✅ Correct column
    .order('created_at', { ascending: true });
}
```

**Display Updates:**
- Changed `lecture.topic_name` references to `topic?.name` with fallbacks
- Added proper null checking for topic data
- Improved user experience with fallback text

### 3. Updated User Progress Manager (`lib/userProgress.js`)

**Before:**
```javascript
async markLectureComplete(lectureId, topicId, topicName, specialty, timeSpentMinutes = 0) {
  // ... stored topic_name in database
  topic_name: topicName,  // ❌ Unnecessary column
}

async updateLectureProgress(lectureId, topicId, topicName, specialty, progressPercentage, timeSpentMinutes = 0) {
  // ... stored topic_name in database
  topic_name: topicName,  // ❌ Unnecessary column
}
```

**After:**
```javascript
async markLectureComplete(lectureId, topicId, specialty, timeSpentMinutes = 0) {
  // ... removed topic_name storage (not needed)
}

async updateLectureProgress(lectureId, topicId, specialty, progressPercentage, timeSpentMinutes = 0) {
  // ... removed topic_name storage (not needed)
}
```

### 4. Updated Test Script (`scripts/test-topics-database.js`)

**Before:**
```javascript
// Test topic_name filtering
const firstTopicName = lectures[0].topic_name;
.eq('topic_name', firstTopicName)
```

**After:**
```javascript
// Test topic_id filtering
const firstTopicId = lectures[0].topic_id;
.eq('topic_id', firstTopicId)
```

## Database Schema Requirements

The `clinical_lectures` table should have:
- `id` - Primary key
- `topic_id` - Foreign key to `medical_topics.id` (NOT `topic_name`)
- Other lecture-specific columns

The `user_progress` table should have:
- `user_phone` - User identifier
- `lecture_id` - Foreign key to `clinical_lectures.id`
- `topic_id` - Foreign key to `medical_topics.id` (NOT `topic_name`)
- Other progress tracking columns

## Benefits of These Changes

1. **Proper Foreign Key Relationships**: Uses numeric IDs instead of text names for better performance and data integrity
2. **Eliminates Query Errors**: Fixes the 400 status errors caused by column mismatches
3. **Better Performance**: Numeric comparisons are faster than text comparisons
4. **Data Consistency**: Ensures referential integrity between tables
5. **Scalability**: More efficient for larger datasets

## Testing

After implementing these changes:

1. **Verify Database Structure**: Ensure `clinical_lectures` table uses `topic_id` (number)
2. **Test Topic Pages**: Navigate to `/topics/[topicId]` and verify lectures load
3. **Test Lecture Pages**: Navigate to individual lecture pages and verify topic information displays
4. **Test Progress Tracking**: Verify user progress is properly associated with topics
5. **Run Test Script**: Execute `node scripts/test-topics-database.js` to verify database connectivity

## Migration Notes

If you have existing data in the `clinical_lectures` table that uses `topic_name`:

1. **Backup your data** before making schema changes
2. **Create a migration script** to convert `topic_name` values to `topic_id` values
3. **Update the table schema** to use `topic_id` instead of `topic_name`
4. **Verify all foreign key relationships** are properly established

## Next Steps

1. **Update Database Schema**: Ensure `clinical_lectures` table uses `topic_id`
2. **Test All Functionality**: Verify topic and lecture pages work correctly
3. **Monitor Error Logs**: Check for any remaining database query issues
4. **Update Documentation**: Reflect the new schema in any API documentation
