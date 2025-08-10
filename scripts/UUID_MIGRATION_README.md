# UUID Migration for Medical Topics Table

## Overview

This migration fixes the UUID error by converting the `medical_topics` table from using `SERIAL PRIMARY KEY` (auto-incrementing integers) to `UUID PRIMARY KEY` (universally unique identifiers).

## Problem

The original database schema used integer IDs for topics, but the application expected UUIDs. This caused errors when:
- Hardcoded `topic_id: 1` values didn't match actual database records
- Foreign key relationships expected UUIDs but received integers
- The EnhancedProgressTracker component couldn't properly join with medical_topics

## Solution

Convert the database schema to use UUIDs for all topic references:

1. **medical_topics.id**: Change from `SERIAL` to `UUID`
2. **user_progress.topic_id**: Change from `INTEGER` to `UUID`
3. **Update hardcoded values**: Replace `topic_id: 1` with proper UUIDs

## Files Modified

### Database Schema Files
- `scripts/create-medical-topics-table.sql` - Updated to use UUID
- `scripts/create-user-progress-table.sql` - Updated topic_id to UUID

### Application Files
- `components/lecture/LectureDetail.js` - Fixed hardcoded topic_id values

### Migration Files
- `scripts/migrate-to-uuid.sql` - SQL migration script
- `scripts/migrate-to-uuid.ps1` - PowerShell automation script

## Migration Process

### Option 1: Automated Migration (Recommended)

1. Navigate to the scripts directory:
   ```powershell
   cd scripts
   ```

2. Run the PowerShell migration script:
   ```powershell
   .\migrate-to-uuid.ps1
   ```

3. Follow the prompts to provide database connection details

### Option 2: Manual Migration

1. Run the SQL migration script directly in your database:
   ```sql
   -- Run the contents of migrate-to-uuid.sql
   ```

2. Verify the migration was successful

## Pre-Migration Checklist

- [ ] Backup your database
- [ ] Stop your application
- [ ] Ensure no active database connections
- [ ] Verify you have PostgreSQL client tools installed

## Post-Migration Verification

1. Check that medical_topics table uses UUIDs:
   ```sql
   SELECT id, name, specialty FROM medical_topics LIMIT 5;
   ```

2. Verify user_progress table references UUIDs:
   ```sql
   SELECT id, topic_id, topic_name FROM user_progress LIMIT 5;
   ```

3. Test the EnhancedProgressTracker component

## Benefits of UUID Migration

- **Global Uniqueness**: UUIDs are globally unique, preventing conflicts
- **Security**: UUIDs are harder to guess than sequential integers
- **Scalability**: No risk of integer overflow in distributed systems
- **Consistency**: Matches modern database design patterns

## Troubleshooting

### Common Issues

1. **Migration fails with constraint errors**
   - Ensure no active foreign key references
   - Check for orphaned records in user_progress

2. **Application still shows errors**
   - Restart the application after migration
   - Clear browser cache and local storage

3. **UUID format issues**
   - Verify PostgreSQL has `uuid-ossp` extension enabled
   - Check that `gen_random_uuid()` function is available

### Rollback Plan

If migration fails, you can restore from your backup. The migration script is designed to be safe, but always have a backup before proceeding.

## Support

If you encounter issues during migration:

1. Check the migration logs for specific error messages
2. Verify your database connection and permissions
3. Ensure PostgreSQL version compatibility (12+ recommended)
4. Review the migration SQL script for any syntax issues

## Next Steps

After successful migration:

1. Update any remaining hardcoded topic_id references in your code
2. Test all components that reference medical topics
3. Update your application documentation
4. Consider implementing UUID generation for new topics
