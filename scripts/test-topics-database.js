// Test script for medical_topics table and queries
// This script tests the database connection and table structure

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testMedicalTopicsTable() {
  try {
    console.log('🔍 Testing medical_topics table...\n');

    // Test 1: Check if table exists and get structure
    console.log('1. Checking table structure...');
    const { data: tableInfo, error: tableError } = await supabase
      .from('medical_topics')
      .select('*')
      .limit(1);

    if (tableError) {
      console.error('❌ Error accessing medical_topics table:', tableError);
      console.log('   This suggests the table might not exist or has permission issues.');
      return;
    }

    console.log('✅ Table exists and is accessible');
    console.log('   Sample data structure:', Object.keys(tableInfo[0] || {}));

    // Test 2: Fetch all topics
    console.log('\n2. Fetching all topics...');
    const { data: allTopics, error: fetchError } = await supabase
      .from('medical_topics')
      .select('*')
      .order('name');

    if (fetchError) {
      console.error('❌ Error fetching topics:', fetchError);
      return;
    }

    console.log(`✅ Successfully fetched ${allTopics.length} topics`);
    
    if (allTopics.length > 0) {
      console.log('   First topic:', {
        id: allTopics[0].id,
        name: allTopics[0].name,
        specialty: allTopics[0].specialty,
        difficulty_level: allTopics[0].difficulty_level,
        description: allTopics[0].description?.substring(0, 50) + '...'
      });
    }

    // Test 3: Test specific topic fetch by ID
    if (allTopics.length > 0) {
      console.log('\n3. Testing specific topic fetch...');
      const firstTopicId = allTopics[0].id;
      
      const { data: singleTopic, error: singleError } = await supabase
        .from('medical_topics')
        .select('*')
        .eq('id', firstTopicId)
        .single();

      if (singleError) {
        console.error('❌ Error fetching single topic:', singleError);
      } else {
        console.log('✅ Successfully fetched single topic by ID');
        console.log('   Topic:', singleTopic.name);
      }
    }

    // Test 4: Test topic fetch with non-existent ID
    console.log('\n4. Testing non-existent topic fetch...');
    const { data: nonExistentTopic, error: nonExistentError } = await supabase
      .from('medical_topics')
      .select('*')
      .eq('id', 99999)
      .single();

    if (nonExistentError && nonExistentError.code === 'PGRST116') {
      console.log('✅ Correctly handled non-existent topic (PGRST116 error)');
    } else {
      console.log('⚠️  Unexpected behavior for non-existent topic:', nonExistentError);
    }

    // Test 5: Check required columns
    console.log('\n5. Checking required columns...');
    const requiredColumns = ['id', 'name', 'specialty', 'description'];
    const optionalColumns = ['difficulty_level', 'duration_minutes', 'icon', 'lecture_count', 'color'];
    
    if (allTopics.length > 0) {
      const firstTopic = allTopics[0];
      
      console.log('   Required columns:');
      requiredColumns.forEach(col => {
        const exists = firstTopic.hasOwnProperty(col);
        const value = firstTopic[col];
        console.log(`     ${col}: ${exists ? '✅' : '❌'} ${exists ? `(${value !== null ? 'present' : 'null'})` : 'missing'}`);
      });
      
      console.log('   Optional columns:');
      optionalColumns.forEach(col => {
        const exists = firstTopic.hasOwnProperty(col);
        const value = firstTopic[col];
        console.log(`     ${col}: ${exists ? '✅' : '⚠️'} ${exists ? `(${value !== null ? 'present' : 'null'})` : 'missing'}`);
      });
    }

    console.log('\n🎉 Database tests completed successfully!');

  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

async function testClinicalLecturesTable() {
  try {
    console.log('\n🔍 Testing clinical_lectures table...\n');

    // Test 1: Check if table exists
    console.log('1. Checking clinical_lectures table...');
    const { data: lectures, error: lecturesError } = await supabase
      .from('clinical_lectures')
      .select('*')
      .limit(1);

    if (lecturesError) {
      console.error('❌ Error accessing clinical_lectures table:', lecturesError);
      return;
    }

    console.log('✅ clinical_lectures table exists and is accessible');
    console.log('   Sample data structure:', Object.keys(lectures[0] || {}));

    // Test 2: Test topic_id filtering
    if (lectures.length > 0) {
      console.log('\n2. Testing topic_id filtering...');
      const firstTopicId = lectures[0].topic_id;
      
      const { data: filteredLectures, error: filterError } = await supabase
        .from('clinical_lectures')
        .select('*')
        .eq('topic_id', firstTopicId)
        .order('created_at', { ascending: false });

      if (filterError) {
        console.error('❌ Error filtering lectures by topic_id:', filterError);
      } else {
        console.log(`✅ Successfully filtered lectures by topic_id: ${firstTopicId}`);
        console.log(`   Found ${filteredLectures.length} lectures`);
      }
    }

  } catch (error) {
    console.error('❌ Clinical lectures test failed:', error);
  }
}

// Main execution
async function main() {
  console.log('🚀 Starting medical topics database tests...\n');
  
  await testMedicalTopicsTable();
  await testClinicalLecturesTable();
  
  console.log('\n✨ All tests completed!');
}

// Run tests
main().catch(console.error);
