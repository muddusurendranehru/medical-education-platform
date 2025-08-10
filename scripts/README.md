# Medical Content Generation Scripts

## generate-medical-content.js

This Node.js script automatically generates comprehensive clinical lecture content from medical topics stored in your Supabase database.

### Features

- **Clinical Overview**: Comprehensive disease overview with pathophysiology and clinical presentation
- **Key Points**: Essential learning objectives and critical concepts
- **Differential Diagnosis**: Systematic approach to ruling out similar conditions
- **Treatment Approach**: Evidence-based treatment strategies and monitoring
- **Clinical Pearls**: Practical tips and expert insights
- **Case Studies**: Real-world scenarios with learning points

### Prerequisites

1. **Environment Variables**: Ensure your `.env` file contains:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

2. **Database Tables**: The script expects these tables:
   - `medical_topics` - containing medical topic names
   - `clinical_lectures` - where generated content is stored

3. **Dependencies**: Install required packages:
   ```bash
   npm install dotenv
   ```

### Usage

#### Basic Usage
```bash
node scripts/generate-medical-content.js
```

#### Command Line Options
```bash
# Show help
node scripts/generate-medical-content.js --help

# Dry run (show what would be generated without saving)
node scripts/generate-medical-content.js --dry-run
```

### Database Schema

The script expects the `clinical_lectures` table to have this structure:

```sql
CREATE TABLE clinical_lectures (
  id SERIAL PRIMARY KEY,
  topic_name TEXT NOT NULL,
  clinical_overview TEXT,
  key_points TEXT,
  differential_diagnosis TEXT,
  treatment_approach TEXT,
  clinical_pearls TEXT,
  case_studies TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Output

The script will:
1. Fetch all topics from `medical_topics` table
2. Generate comprehensive content for each topic
3. Check for existing lectures to avoid duplicates
4. Save new lectures to `clinical_lectures` table
5. Provide a summary of operations performed

### Safety Features

- **Duplicate Prevention**: Skips topics that already have lectures
- **Error Handling**: Continues processing even if individual topics fail
- **Rate Limiting**: Small delays between database operations
- **Comprehensive Logging**: Detailed output for monitoring and debugging

### Customization

You can modify the `contentTemplates` object in the script to:
- Adjust the tone and style of generated content
- Add or remove content sections
- Customize the template structure for your specific needs

### Troubleshooting

**Missing Environment Variables**: Ensure your `.env` file is in the project root and contains the required Supabase credentials.

**Database Connection Issues**: Verify your Supabase URL and API key are correct.

**Permission Errors**: Ensure your Supabase service role has read/write access to the required tables.

**Content Quality**: The generated content is template-based and may require review and refinement for clinical accuracy.
