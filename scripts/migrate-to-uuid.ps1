# PowerShell script to migrate medical_topics table from SERIAL to UUID
# This script helps fix the UUID error by converting integer IDs to UUIDs

Write-Host "🔧 Starting UUID migration for medical_topics table..." -ForegroundColor Green

# Check if we're in the right directory
if (-not (Test-Path "migrate-to-uuid.sql")) {
    Write-Host "❌ Error: migrate-to-uuid.sql not found in current directory" -ForegroundColor Red
    Write-Host "Please run this script from the scripts/ directory" -ForegroundColor Yellow
    exit 1
}

Write-Host "📋 Migration steps:" -ForegroundColor Cyan
Write-Host "1. ✅ Convert medical_topics.id from SERIAL to UUID" -ForegroundColor White
Write-Host "2. ✅ Update user_progress.topic_id to use UUIDs" -ForegroundColor White
Write-Host "3. ✅ Update clinical_lectures.topic_id if it exists" -ForegroundColor White
Write-Host "4. ✅ Recreate foreign key constraints" -ForegroundColor White
Write-Host "5. ✅ Rebuild indexes for performance" -ForegroundColor White

Write-Host "`n⚠️  IMPORTANT: This migration will permanently change your database schema!" -ForegroundColor Yellow
Write-Host "   - Backup your database before proceeding" -ForegroundColor Yellow
Write-Host "   - Ensure no applications are actively using the database" -ForegroundColor Yellow
Write-Host "   - Test in a development environment first" -ForegroundColor Yellow

$confirm = Read-Host "`nDo you want to proceed with the UUID migration? (yes/no)"

if ($confirm -ne "yes") {
    Write-Host "❌ Migration cancelled by user" -ForegroundColor Red
    exit 0
}

Write-Host "`n🚀 Starting migration..." -ForegroundColor Green

# Check if psql is available
try {
    $psqlVersion = psql --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL client (psql) found" -ForegroundColor Green
    } else {
        throw "psql not found"
    }
} catch {
    Write-Host "❌ Error: PostgreSQL client (psql) not found" -ForegroundColor Red
    Write-Host "Please install PostgreSQL client tools or use pgAdmin" -ForegroundColor Yellow
    Write-Host "`nAlternative: Run the SQL script manually in your database tool" -ForegroundColor Cyan
    Write-Host "File: migrate-to-uuid.sql" -ForegroundColor White
    exit 1
}

# Get database connection details
Write-Host "`n📡 Database Connection Setup:" -ForegroundColor Cyan
Write-Host "You'll need your Supabase database connection details:" -ForegroundColor White
Write-Host "- Host: Your Supabase project URL (without https://)" -ForegroundColor White
Write-Host "- Database: postgres" -ForegroundColor White
Write-Host "- Username: postgres" -ForegroundColor White
Write-Host "- Password: Your database password" -ForegroundColor White
Write-Host "- Port: 5432 (default)" -ForegroundColor White

$dbHost = Read-Host "Enter your Supabase host (e.g., db.abcdefghijklmnop.supabase.co)"
$username = Read-Host "Enter username (usually 'postgres')"
$database = Read-Host "Enter database name (usually 'postgres')"
$port = Read-Host "Enter port (default: 5432)" -DefaultValue "5432"

Write-Host "`n🔐 Password will be prompted securely..." -ForegroundColor Yellow

# Build the psql command
$psqlCommand = "psql -h `"$dbHost`" -U `"$username`" -d `"$database`" -p `"$port`" -f migrate-to-uuid.sql"

Write-Host "`n📝 Command to run:" -ForegroundColor Cyan
Write-Host $psqlCommand -ForegroundColor White

Write-Host "`n⚠️  WARNING: This will modify your database structure!" -ForegroundColor Red
$finalConfirm = Read-Host "Are you absolutely sure you want to proceed? (yes/no)"

if ($finalConfirm -ne "yes") {
    Write-Host "❌ Migration cancelled by user" -ForegroundColor Red
    exit 0
}

Write-Host "`n🚀 Executing migration..." -ForegroundColor Green

try {
    # Execute the migration
    Invoke-Expression $psqlCommand
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Migration completed successfully!" -ForegroundColor Green
        Write-Host "`n📊 Next steps:" -ForegroundColor Cyan
        Write-Host "1. Restart your application" -ForegroundColor White
        Write-Host "2. Test the EnhancedProgressTracker component" -ForegroundColor White
        Write-Host "3. Verify that topic_id references now use UUIDs" -ForegroundColor White
        Write-Host "4. Check that all foreign key relationships work correctly" -ForegroundColor White
    } else {
        Write-Host "❌ Migration failed with exit code: $LASTEXITCODE" -ForegroundColor Red
        Write-Host "Check the error messages above for details" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error executing migration: $_" -ForegroundColor Red
    Write-Host "`n🔧 Troubleshooting:" -ForegroundColor Cyan
    Write-Host "1. Verify your database connection details" -ForegroundColor White
    Write-Host "2. Ensure you have sufficient permissions" -ForegroundColor White
    Write-Host "3. Check that the migrate-to-uuid.sql file exists" -ForegroundColor White
    Write-Host "4. Try running the SQL manually in pgAdmin or your preferred tool" -ForegroundColor White
}

Write-Host "`n📚 For more information, see: UUID_MIGRATION_README.md" -ForegroundColor Cyan
