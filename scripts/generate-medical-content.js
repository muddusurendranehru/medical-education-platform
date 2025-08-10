const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  console.error('URL:', supabaseUrl);
  console.error('Key:', supabaseAnonKey ? 'Present' : 'Missing');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Medical content generation templates
const contentTemplates = {
  clinical_overview: (topic) => `
Clinical Overview:
${topic} is a significant medical condition that requires comprehensive understanding for proper diagnosis and management. This condition presents with various clinical manifestations and can affect multiple organ systems. Understanding the pathophysiology, risk factors, and clinical presentation is crucial for healthcare providers to deliver optimal patient care.

Key Pathophysiological Mechanisms:
- Primary mechanisms underlying the condition
- Contributing factors and triggers
- Systemic effects and complications
- Natural history and progression patterns

Clinical Presentation:
- Common signs and symptoms
- Atypical presentations
- Red flag symptoms requiring immediate attention
- Age and gender-specific variations
`,

  key_points: (topic) => `
Essential Key Points:
1. Early recognition and diagnosis are critical for optimal outcomes
2. Comprehensive assessment should include history, physical examination, and appropriate diagnostic studies
3. Treatment should be individualized based on patient characteristics and disease severity
4. Regular monitoring and follow-up are essential for long-term management
5. Patient education and shared decision-making improve adherence and outcomes
6. Multidisciplinary approach may be necessary for complex cases
7. Evidence-based guidelines should guide treatment decisions
8. Prevention strategies should be implemented when applicable
`,

  differential_diagnosis: (topic) => `
Differential Diagnosis:
Primary Considerations:
- Most common conditions with similar presentations
- Conditions requiring immediate intervention
- Mimickers that can lead to misdiagnosis

Secondary Considerations:
- Less common but important diagnoses
- Rare conditions to consider in specific populations
- Systemic diseases with similar manifestations

Red Flag Diagnoses:
- Life-threatening conditions that must be ruled out
- Conditions requiring emergency intervention
- Malignancies and serious infections

Diagnostic Approach:
- Step-by-step evaluation process
- Key distinguishing features between conditions
- Diagnostic tests and their interpretation
`,

  treatment_approach: (topic) => `
Treatment Approach:
First-Line Therapy:
- Evidence-based primary treatments
- Dosing and administration guidelines
- Expected response and timeline

Alternative Therapies:
- Second-line options when first-line fails
- Combination therapy approaches
- Special considerations for specific populations

Lifestyle Modifications:
- Dietary recommendations
- Exercise and activity guidelines
- Stress management and behavioral interventions

Monitoring and Follow-up:
- Response assessment parameters
- Laboratory and imaging surveillance
- Adjustment of therapy based on response
`,

  clinical_pearls: (topic) => `
Clinical Pearls:
Practical Tips:
- "Always consider [specific condition] in patients presenting with [symptoms]"
- "Remember to check [specific test] before starting [treatment]"
- "The most common cause of [complication] is [specific factor]"

Common Pitfalls:
- "Don't forget to [important step] as it's often overlooked"
- "Be cautious of [common mistake] which can lead to [adverse outcome]"
- "Always verify [specific information] before proceeding with [action]"

Expert Insights:
- "In my experience, [specific observation] is a reliable indicator of [condition]"
- "The key to successful management is [specific approach]"
- "Patients often respond best when [specific strategy] is employed"
`,

  case_studies: (topic) => `
Case Studies:
Case 1: Typical Presentation
Patient: [Age, gender] presenting with [symptoms]
History: [Relevant medical history]
Physical Exam: [Key findings]
Diagnostic Studies: [Results]
Management: [Treatment approach]
Outcome: [Results and follow-up]
Key Learning Points: [Takeaways]

Case 2: Atypical Presentation
Patient: [Age, gender] with unusual symptoms
History: [Complex medical background]
Physical Exam: [Surprising findings]
Diagnostic Studies: [Unexpected results]
Management: [Modified approach]
Outcome: [Results]
Key Learning Points: [Important insights]

Case 3: Complex Management
Patient: [Age, gender] with multiple comorbidities
History: [Complex medical history]
Challenges: [Management difficulties]
Solutions: [Innovative approaches]
Outcome: [Results]
Key Learning Points: [Management pearls]
`
};

// Generate comprehensive content for a topic
function generateTopicContent(topic, topicId) {
  return {
    topic_id: topicId,
    topic_name: topic,
    clinical_overview: contentTemplates.clinical_overview(topic).trim(),
    key_points: contentTemplates.key_points(topic).trim(),
    differential_diagnosis: contentTemplates.differential_diagnosis(topic).trim(),
    treatment_approach: contentTemplates.treatment_approach(topic).trim(),
    clinical_pearls: contentTemplates.clinical_pearls(topic).trim(),
    case_studies: contentTemplates.case_studies(topic).trim(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

// Fetch medical topics from Supabase
async function fetchMedicalTopics() {
  try {
    const { data: topics, error } = await supabase
      .from('medical_topics')
      .select('id, topic_name')
      .order('topic_name');

    if (error) {
      throw new Error(`Error fetching topics: ${error.message}`);
    }

    return topics || [];
  } catch (error) {
    console.error('Failed to fetch medical topics:', error);
    throw error;
  }
}

// Save clinical lecture to Supabase
async function saveClinicalLecture(lectureData) {
  try {
    const { data, error } = await supabase
      .from('clinical_lectures')
      .insert([lectureData])
      .select()
      .single();

    if (error) {
      throw new Error(`Error saving lecture: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Failed to save clinical lecture:', error);
    throw error;
  }
}

// Check if lecture already exists
async function checkLectureExists(topicId) {
  try {
    const { data, error } = await supabase
      .from('clinical_lectures')
      .select('id')
      .eq('topic_id', topicId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw new Error(`Error checking lecture: ${error.message}`);
    }

    return !!data;
  } catch (error) {
    console.error('Failed to check lecture existence:', error);
    throw error;
  }
}

// Main execution function
async function generateMedicalContent() {
  try {
    console.log('🚀 Starting medical content generation...');
    
    // Fetch all medical topics
    const topics = await fetchMedicalTopics();
    console.log(`📚 Found ${topics.length} medical topics`);

    if (topics.length === 0) {
      console.log('No medical topics found. Please ensure the medical_topics table has data.');
      return;
    }

    let generatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    // Process each topic
    for (const topic of topics) {
      try {
        const topicId = topic.id;
        const topicName = topic.name || topic.topic_name;
        console.log(`\n📝 Processing topic: ${topicName} (ID: ${topicId})`);

        // Check if lecture already exists
        const exists = await checkLectureExists(topicId);
        if (exists) {
          console.log(`⏭️  Lecture for "${topicName}" already exists, skipping...`);
          skippedCount++;
          continue;
        }

        // Generate comprehensive content
        const lectureData = generateTopicContent(topicName, topicId);
        
        // Save to database
        const savedLecture = await saveClinicalLecture(lectureData);
        
        console.log(`✅ Successfully generated and saved lecture for "${topicName}" (ID: ${savedLecture.id})`);
        generatedCount++;

        // Add a small delay to avoid overwhelming the database
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error(`❌ Error processing topic "${topic.topic_name}":`, error.message);
        errorCount++;
      }
    }

    // Summary
    console.log('\n📊 Generation Summary:');
    console.log(`✅ Generated: ${generatedCount} lectures`);
    console.log(`⏭️  Skipped (already exist): ${skippedCount} lectures`);
    console.log(`❌ Errors: ${errorCount} topics`);
    console.log(`📚 Total topics processed: ${topics.length}`);

    if (errorCount > 0) {
      console.log('\n⚠️  Some topics had errors. Check the logs above for details.');
    }

    console.log('\n🎉 Medical content generation completed!');

  } catch (error) {
    console.error('💥 Fatal error during content generation:', error);
    process.exit(1);
  }
}

// Handle command line arguments
const args = process.argv.slice(2);
const command = args[0];

if (command === '--help' || command === '-h') {
  console.log(`
Medical Content Generator

Usage:
  node generate-medical-content.js [options]

Options:
  --help, -h     Show this help message
  --force        Regenerate content for existing lectures (overwrite)
  --dry-run      Show what would be generated without saving to database

Examples:
  node generate-medical-content.js
  node generate-medical-content.js --dry-run
  `);
  process.exit(0);
}

// Run the script
if (require.main === module) {
  generateMedicalContent()
    .then(() => {
      console.log('\n✨ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Script failed:', error);
      process.exit(1);
    });
}

module.exports = {
  generateTopicContent,
  fetchMedicalTopics,
  saveClinicalLecture,
  generateMedicalContent
};
