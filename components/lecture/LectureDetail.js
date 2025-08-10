'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  FaStethoscope,
  FaPlay,
  FaCheck,
  FaClock,
  FaUserMd,
  FaGraduationCap,
  FaArrowLeft,
  FaHome,
  FaBookOpen,
  FaChevronRight,
  FaHeartbeat,
  FaBrain,
  FaAmbulance,
  FaBaby,
  FaFemale,
  FaChartLine,
  FaLightbulb,
  FaClipboardList,
  FaPills,
  FaUserCheck,
  FaStar
} from 'react-icons/fa';
import { supabase } from '../../lib/supabase';

export default function LectureDetail() {
  const params = useParams();
  const router = useRouter();
  const { topicId, lectureId } = params;

  const [lecture, setLecture] = useState(null);
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    if (topicId && lectureId) {
      fetchLectureAndTopic();
      checkCompletionStatus();
    }
  }, [topicId, lectureId]);

  const fetchLectureAndTopic = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch lecture details
      const { data: lectureData, error: lectureError } = await supabase
        .from('clinical_lectures')
        .select('*')
        .eq('id', lectureId)
        .single();

      if (lectureError) {
        console.error('Error fetching lecture:', lectureError);
        setLecture(getMockLecture(lectureId));
      } else {
        setLecture(lectureData);
      }

      // Fetch topic details
      const { data: topicData, error: topicError } = await supabase
        .from('medical_topics')
        .select('*')
        .eq('id', topicId)
        .single();

      if (topicError) {
        console.error('Error fetching topic:', topicError);
        setTopic(getMockTopic(topicId));
      } else {
        setTopic(topicData);
      }

    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load lecture and topic');
      setLecture(getMockLecture(lectureId));
      setTopic(getMockTopic(topicId));
    } finally {
      setLoading(false);
    }
  };

  const checkCompletionStatus = async () => {
    try {
      // Check if lecture is marked as completed in user_progress table
      const { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('*')
        .eq('lecture_id', lectureId)
        .eq('user_id', 'current_user') // Replace with actual user ID
        .single();

      if (!progressError && progressData) {
        setIsCompleted(progressData.completed);
        setProgress(progressData.progress_percentage || 0);
      }
    } catch (err) {
      console.error('Error checking completion status:', err);
    }
  };

  // Mock data fallbacks
  const getMockLecture = (id) => {
    const mockLectures = {
      '1': {
        id: 1,
        title: 'Cardiac Anatomy & Physiology',
        description: 'Comprehensive overview of cardiac structure and function',
        duration: '45 min',
        difficulty: 'Beginner',
        lecture_order: 1,
        topic_id: '550e8400-e29b-41d4-a716-446655440001',
        content: {
          overview: 'This lecture provides a fundamental understanding of cardiac anatomy and physiology, essential for any healthcare professional working with cardiovascular patients.',
          key_points: [
            'Heart chambers and valves structure',
            'Blood flow through the heart',
            'Cardiac cycle phases',
            'Coronary circulation',
            'Cardiac conduction system'
          ],
          differential_diagnosis: [
            'Chest pain evaluation',
            'Shortness of breath assessment',
            'Fatigue and weakness',
            'Edema and fluid retention',
            'Irregular heart rhythms'
          ],
          treatment_approach: [
            'Lifestyle modifications',
            'Medication management',
            'Interventional procedures',
            'Surgical options',
            'Rehabilitation programs'
          ],
          clinical_pearls: [
            'Always auscultate in a quiet environment',
            'Check for peripheral edema in heart failure',
            'Monitor vital signs during cardiac assessment',
            'Consider family history in young patients',
            'Document findings systematically'
          ],
          case_study: {
            title: 'Case Study: 65-year-old with chest pain',
            scenario: 'A 65-year-old male presents to the emergency department with chest pain that started 2 hours ago. The pain is described as pressure-like, radiating to the left arm and jaw.',
            findings: 'ECG shows ST-segment elevation in leads II, III, and aVF. Troponin levels are elevated.',
            diagnosis: 'Acute inferior wall myocardial infarction',
            management: 'Immediate cardiac catheterization and percutaneous coronary intervention (PCI)',
            learning_points: [
              'Time is muscle in STEMI',
              'Recognize typical vs atypical presentations',
              'Understand ECG interpretation basics',
              'Know when to activate cardiac catheterization team'
            ]
          }
        }
      },
      '2': {
        id: 2,
        title: 'ECG Interpretation Basics',
        description: 'Reading and interpreting electrocardiograms',
        duration: '60 min',
        difficulty: 'Intermediate',
        lecture_order: 2,
        topic_id: '550e8400-e29b-41d4-a716-446655440001',
        content: {
          overview: 'Learn the fundamentals of electrocardiogram interpretation, including normal patterns and common abnormalities.',
          key_points: [
            'ECG lead placement and orientation',
            'Normal sinus rhythm recognition',
            'P wave, QRS complex, and T wave analysis',
            'Heart rate calculation methods',
            'Axis determination'
          ],
          differential_diagnosis: [
            'Atrial fibrillation vs atrial flutter',
            'Ventricular tachycardia vs supraventricular tachycardia',
            'Bundle branch blocks',
            'ST-segment changes',
            'T wave abnormalities'
          ],
          treatment_approach: [
            'Rate control strategies',
            'Rhythm control options',
            'Anticoagulation considerations',
            'Emergency interventions',
            'Long-term management'
          ],
          clinical_pearls: [
            'Always compare with previous ECGs',
            'Look for changes in serial tracings',
            'Consider clinical context',
            'Don\'t ignore subtle changes',
            'Document findings clearly'
          ],
          case_study: {
            title: 'Case Study: 45-year-old with palpitations',
            scenario: 'A 45-year-old female presents with intermittent palpitations for the past week. She describes a racing heart that comes and goes.',
            findings: 'ECG shows narrow QRS complex tachycardia with irregular R-R intervals. No visible P waves.',
            diagnosis: 'Atrial fibrillation with rapid ventricular response',
            management: 'Rate control with beta-blockers, anticoagulation assessment, and cardiology referral',
            learning_points: [
              'Recognize atrial fibrillation patterns',
              'Understand rate vs rhythm control',
              'Assess stroke risk with CHA2DS2-VASc',
              'Know when to refer to cardiology'
            ]
          }
        }
      }
    };
    return mockLectures[id] || mockLectures['1'];
  };

  const getMockTopic = (id) => {
    const mockTopics = {
      '1': {
        id: 1,
        name: 'Cardiology',
        specialty: 'Internal Medicine',
        icon: 'heartbeat',
        color: 'from-red-500 to-red-600'
      },
      '2': {
        id: 2,
        name: 'Neurology',
        specialty: 'Neurology',
        icon: 'brain',
        color: 'from-blue-500 to-blue-600'
      }
    };
    return mockTopics[id] || mockTopics['1'];
  };

  const getIconComponent = (iconName) => {
    const iconMap = {
      heartbeat: FaHeartbeat,
      brain: FaBrain,
      ambulance: FaAmbulance,
      baby: FaBaby,
      female: FaFemale
    };
    return iconMap[iconName] || FaStethoscope;
  };

  const getDifficultyColor = (level) => {
    const colors = {
      'Beginner': 'bg-green-100 text-green-800 border-green-200',
      'Intermediate': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Advanced': 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[level] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const handleMarkComplete = async () => {
    try {
      // Update completion status in user_progress table
      const { error: updateError } = await supabase
        .from('user_progress')
        .upsert({
          user_id: 'current_user', // Replace with actual user ID
          lecture_id: lectureId,
          topic_id: topicId,
          completed: true,
          progress_percentage: 100,
          completed_at: new Date().toISOString()
        });

      if (updateError) {
        console.error('Error updating progress:', updateError);
      } else {
        setIsCompleted(true);
        setProgress(100);
      }
    } catch (err) {
      console.error('Error marking lecture complete:', err);
    }
  };

  const handleSectionClick = (section) => {
    setActiveSection(section);
  };

  const handleBackToTopic = () => {
    router.push(`/topics/${topicId}`);
  };

  const handleBackToTopics = () => {
    router.push('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-emerald-700 text-lg">Loading lecture...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !lecture || !topic) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <FaStethoscope className="text-4xl text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-800 mb-4">Lecture Not Found</h2>
            <p className="text-red-600 mb-6">{error || 'The requested lecture could not be found.'}</p>
            <button
              onClick={handleBackToTopics}
              className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              Back to Topics
            </button>
          </div>
        </div>
      </div>
    );
  }

  const IconComponent = getIconComponent(topic.icon);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
      {/* Header */}
      <header className="bg-white shadow-sm py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FaStethoscope className="text-emerald-600 text-2xl" />
              <span className="text-xl font-bold text-gray-900">Medical Education</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackToTopic}
                className="flex items-center space-x-2 text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
              >
                <FaArrowLeft className="text-sm" />
                <span>Back to Topic</span>
              </button>
              <button
                onClick={handleBackToTopics}
                className="flex items-center space-x-2 text-gray-600 hover:text-emerald-600 font-medium transition-colors"
              >
                <FaBookOpen className="text-sm" />
                <span>All Topics</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb Navigation */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <button
            onClick={() => router.push('/')}
            className="flex items-center hover:text-emerald-600 transition-colors"
          >
            <FaHome className="mr-1" />
            Home
          </button>
          <FaChevronRight className="text-gray-400" />
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center hover:text-emerald-600 transition-colors"
          >
            <FaBookOpen className="mr-1" />
            Topics
          </button>
          <FaChevronRight className="text-gray-400" />
          <button
            onClick={handleBackToTopic}
            className="flex items-center hover:text-emerald-600 transition-colors"
          >
            <IconComponent className="mr-1" />
            {topic.name}
          </button>
          <FaChevronRight className="text-gray-400" />
          <span className="text-emerald-600 font-medium">{lecture.title}</span>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Lecture Header */}
        <section className="mb-8">
          <div className={`bg-gradient-to-r ${topic.color} rounded-2xl p-8 text-white`}>
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
                  <IconComponent className="text-4xl" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold mb-2">{lecture.title}</h1>
                  <p className="text-xl text-white/90">{topic.name} • {topic.specialty}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm mb-2`}>
                  {lecture.difficulty}
                </span>
                <div className="text-white/90">
                  <p className="text-sm">Duration</p>
                  <p className="text-2xl font-bold">{lecture.duration}</p>
                </div>
              </div>
            </div>

            <p className="text-lg text-white/90 leading-relaxed max-w-4xl">
              {lecture.description}
            </p>

            {/* Progress and Completion */}
            <div className="mt-8 flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                    <FaGraduationCap className="text-2xl mx-auto mb-2" />
                    <p className="text-2xl font-bold">{lecture.lecture_order}</p>
                    <p className="text-sm text-white/80">Lecture</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                    <FaChartLine className="text-2xl mx-auto mb-2" />
                    <p className="text-2xl font-bold">{progress}%</p>
                    <p className="text-sm text-white/80">Progress</p>
                  </div>
                </div>
              </div>
              
              {!isCompleted ? (
                <button
                  onClick={handleMarkComplete}
                  className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-50 transition-colors shadow-lg flex items-center space-x-2"
                >
                  <FaCheck className="text-sm" />
                  <span>Mark Complete</span>
                </button>
              ) : (
                <div className="bg-emerald-500 text-white px-8 py-4 rounded-xl font-semibold text-lg flex items-center space-x-2">
                  <FaCheck className="text-sm" />
                  <span>Completed!</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <section className="mb-8">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: 'overview', label: 'Clinical Overview', icon: FaStethoscope },
                  { id: 'key_points', label: 'Key Points', icon: FaClipboardList },
                  { id: 'differential_diagnosis', label: 'Differential Diagnosis', icon: FaUserMd },
                  { id: 'treatment_approach', label: 'Treatment Approach', icon: FaPills },
                  { id: 'clinical_pearls', label: 'Clinical Pearls', icon: FaLightbulb },
                  { id: 'case_study', label: 'Case Study', icon: FaUserCheck }
                ].map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleSectionClick(tab.id)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                        activeSection === tab.id
                          ? 'border-emerald-500 text-emerald-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <IconComponent className="text-sm" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Content Sections */}
            <div className="p-8">
              {/* Clinical Overview */}
              {activeSection === 'overview' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-emerald-100 rounded-full p-3">
                      <FaStethoscope className="text-emerald-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Clinical Overview</h2>
                  </div>
                  <p className="text-lg text-gray-700 leading-relaxed">
                    {lecture.content.overview}
                  </p>
                  <div className="bg-emerald-50 rounded-lg p-6 border border-emerald-200">
                    <h3 className="font-semibold text-emerald-800 mb-3">Learning Objectives</h3>
                    <ul className="space-y-2 text-emerald-700">
                      <li className="flex items-start space-x-2">
                        <FaStar className="text-emerald-500 mt-1 flex-shrink-0" />
                        <span>Understand fundamental concepts and principles</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <FaStar className="text-emerald-500 mt-1 flex-shrink-0" />
                        <span>Apply knowledge to clinical scenarios</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <FaStar className="text-emerald-500 mt-1 flex-shrink-0" />
                        <span>Develop critical thinking skills</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Key Points */}
              {activeSection === 'key_points' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-emerald-100 rounded-full p-3">
                      <FaClipboardList className="text-emerald-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Key Points</h2>
                  </div>
                  <div className="grid gap-4">
                    {lecture.content.key_points.map((point, index) => (
                      <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-emerald-300 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="bg-emerald-100 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
                            <span className="text-emerald-600 font-bold text-sm">{index + 1}</span>
                          </div>
                          <p className="text-gray-700 font-medium">{point}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Differential Diagnosis */}
              {activeSection === 'differential_diagnosis' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-emerald-100 rounded-full p-3">
                      <FaUserMd className="text-emerald-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Differential Diagnosis</h2>
                  </div>
                  <div className="grid gap-4">
                    {lecture.content.differential_diagnosis.map((diagnosis, index) => (
                      <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-emerald-300 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="bg-red-100 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
                            <span className="text-red-600 font-bold text-sm">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-gray-700 font-medium">{diagnosis}</p>
                            <p className="text-sm text-gray-500 mt-1">Consider in your assessment</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Treatment Approach */}
              {activeSection === 'treatment_approach' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-emerald-100 rounded-full p-3">
                      <FaPills className="text-emerald-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Treatment Approach</h2>
                  </div>
                  <div className="grid gap-4">
                    {lecture.content.treatment_approach.map((treatment, index) => (
                      <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-emerald-300 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 font-bold text-sm">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-gray-700 font-medium">{treatment}</p>
                            <p className="text-sm text-gray-500 mt-1">Evidence-based intervention</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clinical Pearls */}
              {activeSection === 'clinical_pearls' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-emerald-100 rounded-full p-3">
                      <FaLightbulb className="text-emerald-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Clinical Pearls</h2>
                  </div>
                  <div className="grid gap-4">
                    {lecture.content.clinical_pearls.map((pearl, index) => (
                      <div key={index} className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg p-4 border border-yellow-200">
                        <div className="flex items-start space-x-3">
                          <div className="bg-yellow-100 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
                            <FaLightbulb className="text-yellow-600 text-sm" />
                          </div>
                          <div>
                            <p className="text-gray-700 font-medium">{pearl}</p>
                            <p className="text-sm text-yellow-700 mt-1">Pro tip from experienced clinicians</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Case Study */}
              {activeSection === 'case_study' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-emerald-100 rounded-full p-3">
                      <FaUserCheck className="text-emerald-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Case Study</h2>
                  </div>
                  
                  <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    {/* Case Study Header */}
                    <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 p-6 text-white">
                      <h3 className="text-2xl font-bold mb-2">{lecture.content.case_study.title}</h3>
                      <p className="text-emerald-100">Real-world clinical scenario for practical learning</p>
                    </div>

                    {/* Case Study Content */}
                    <div className="p-6 space-y-6">
                      {/* Scenario */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <FaPlay className="text-emerald-500 mr-2" />
                          Clinical Scenario
                        </h4>
                        <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-emerald-500">
                          <p className="text-gray-700">{lecture.content.case_study.scenario}</p>
                        </div>
                      </div>

                      {/* Findings */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <FaClipboardList className="text-emerald-500 mr-2" />
                          Clinical Findings
                        </h4>
                        <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                          <p className="text-gray-700">{lecture.content.case_study.findings}</p>
                        </div>
                      </div>

                      {/* Diagnosis */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <FaUserMd className="text-emerald-500 mr-2" />
                          Diagnosis
                        </h4>
                        <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                          <p className="text-gray-700 font-medium">{lecture.content.case_study.diagnosis}</p>
                        </div>
                      </div>

                      {/* Management */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <FaPills className="text-emerald-500 mr-2" />
                          Management
                        </h4>
                        <div className="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-500">
                          <p className="text-gray-700">{lecture.content.case_study.management}</p>
                        </div>
                      </div>

                      {/* Learning Points */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <FaGraduationCap className="text-emerald-500 mr-2" />
                          Key Learning Points
                        </h4>
                        <div className="grid gap-3">
                          {lecture.content.case_study.learning_points.map((point, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <div className="bg-emerald-100 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
                                <span className="text-emerald-600 font-bold text-xs">{index + 1}</span>
                              </div>
                              <p className="text-gray-700">{point}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="mt-16">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-8 text-center text-white">
            <h3 className="text-2xl font-bold mb-4">Ready to Apply Your Knowledge?</h3>
            <p className="text-emerald-100 mb-6">
              Complete this lecture and move on to the next one to continue building your expertise.
            </p>
            <div className="flex items-center justify-center space-x-4">
              {!isCompleted ? (
                <button
                  onClick={handleMarkComplete}
                  className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-50 transition-colors shadow-lg flex items-center space-x-2"
                >
                  <FaCheck className="text-sm" />
                  <span>Mark Complete</span>
                </button>
              ) : (
                <div className="bg-emerald-500 text-white px-8 py-4 rounded-xl font-semibold text-lg flex items-center space-x-2">
                  <FaCheck className="text-sm" />
                  <span>Lecture Completed!</span>
                </div>
              )}
              <button
                onClick={handleBackToTopic}
                className="bg-emerald-500 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-400 transition-colors shadow-lg flex items-center space-x-2"
              >
                <FaBookOpen className="text-sm" />
                <span>View More Lectures</span>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
