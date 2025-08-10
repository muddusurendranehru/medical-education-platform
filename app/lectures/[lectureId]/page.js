'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { 
  FaStethoscope, 
  FaHeart, 
  FaBrain, 
  FaUserMd, 
  FaGraduationCap, 
  FaClock, 
  FaChartLine,
  FaLungs,
  FaBaby,
  FaBone,
  FaEye,
  FaTooth,
  FaMicroscope,
  FaShieldAlt,
  FaUserInjured,
  FaHospital,
  FaPills,
  FaSyringe,
  FaArrowLeft,
  FaArrowRight,
  FaPlay,
  FaBookOpen,
  FaUser,
  FaCalendarAlt,
  FaStar,
  FaCheckCircle,
  FaChevronRight,
  FaLightbulb,
  FaClipboardList,
  FaNotesMedical,
  FaUserFriends,
  FaExclamationTriangle,
  FaInfoCircle,
  FaBookmark,
  FaShare,
  FaPrint,
  FaDownload
} from 'react-icons/fa';

const LectureDetail = () => {
  const params = useParams();
  const router = useRouter();
  const [lecture, setLecture] = useState(null);
  const [topic, setTopic] = useState(null);
  const [allLectures, setAllLectures] = useState([]);
  const [currentLectureIndex, setCurrentLectureIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Specialty icons mapping
  const specialtyIcons = {
    'Cardiology': FaHeart,
    'Neurology': FaBrain,
    'Surgery': FaUserMd,
    'Emergency Medicine': FaUserInjured,
    'Pediatrics': FaBaby,
    'Orthopedics': FaBone,
    'Ophthalmology': FaEye,
    'Dentistry': FaTooth,
    'Pulmonology': FaLungs,
    'Oncology': FaMicroscope,
    'Immunology': FaShieldAlt,
    'Internal Medicine': FaHospital,
    'Pharmacology': FaPills,
    'Anesthesiology': FaSyringe,
    'Other': FaStethoscope
  };

  // Difficulty level colors
  const difficultyColors = {
    'Beginner': 'bg-green-100 text-green-800 border-green-200',
    'Intermediate': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Advanced': 'bg-red-100 text-red-800 border-red-200'
  };

  // Duration formatting
  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  useEffect(() => {
    fetchUserData();
    if (params.lectureId) {
      fetchLectureDetails();
    }
  }, [params.lectureId]);

  const fetchUserData = () => {
    try {
      const userData = localStorage.getItem('medicalUser');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchLectureDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch lecture details
      const { data: lectureData, error: lectureError } = await supabase
        .from('clinical_lectures')
        .select('*')
        .eq('id', params.lectureId)
        .single();

      if (lectureError) {
        throw lectureError;
      }

      setLecture(lectureData);

      // Fetch topic details
      if (lectureData.topic_id) {
        const { data: topicData, error: topicError } = await supabase
          .from('medical_topics')
          .select('*')
          .eq('id', lectureData.topic_id)
          .single();

        if (!topicError && topicData) {
          setTopic(topicData);
        }
      }

      // Fetch all lectures for the same topic
      if (lectureData.topic_id) {
        const { data: allLecturesData, error: allLecturesError } = await supabase
          .from('clinical_lectures')
          .select('*')
          .eq('topic_id', lectureData.topic_id)
          .order('created_at', { ascending: true });

        if (!allLecturesError && allLecturesData) {
          setAllLectures(allLecturesData);
          const currentIndex = allLecturesData.findIndex(l => l.id === params.lectureId);
          setCurrentLectureIndex(currentIndex >= 0 ? currentIndex : 0);
        }
      }

    } catch (error) {
      console.error('Error fetching lecture details:', error);
      setError('Failed to load lecture details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (direction) => {
    if (direction === 'prev' && currentLectureIndex > 0) {
      const prevLecture = allLectures[currentLectureIndex - 1];
      router.push(`/lectures/${prevLecture.id}`);
    } else if (direction === 'next' && currentLectureIndex < allLectures.length - 1) {
      const nextLecture = allLectures[currentLectureIndex + 1];
      router.push(`/lectures/${nextLecture.id}`);
    }
  };

  const handleSectionChange = (section) => {
    setActiveSection(section);
    // Update progress based on section
    const sections = ['overview', 'key-points', 'differential', 'treatment', 'pearls', 'cases'];
    const sectionIndex = sections.indexOf(section);
    const newProgress = Math.round(((sectionIndex + 1) / sections.length) * 100);
    setProgress(newProgress);
  };

  const handleBackToTopic = () => {
    if (topic) {
      router.push(`/topics/${topic.id}`);
    } else {
      router.push('/dashboard');
    }
  };

  const toggleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // Here you could save bookmark status to database
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-700 text-lg font-medium">Loading Lecture Content...</p>
        </div>
      </div>
    );
  }

  if (error || !lecture) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <div className="bg-red-100 rounded-full p-4 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
            <FaStethoscope className="text-red-600 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Lecture Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The requested lecture could not be found.'}</p>
          <button
            onClick={handleBackToTopic}
            className="bg-emerald-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
          >
            Back to Topic
          </button>
        </div>
      </div>
    );
  }

  const IconComponent = topic ? specialtyIcons[topic.specialty] || FaStethoscope : FaStethoscope;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
      {/* Breadcrumb Navigation */}
      <div className="bg-white shadow-sm border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
            >
              <FaArrowLeft className="mr-2" />
              Dashboard
            </button>
            <FaChevronRight className="text-gray-400" />
            {topic && (
              <>
                <button
                  onClick={handleBackToTopic}
                  className="text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
                >
                  {topic.name}
                </button>
                <FaChevronRight className="text-gray-400" />
              </>
            )}
            <span className="text-gray-900 font-medium">{lecture.title || 'Lecture'}</span>
          </nav>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Progress:</span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <span className="text-sm text-gray-600">{progress}%</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleBookmark}
                className={`p-2 rounded-lg transition-colors ${
                  isBookmarked ? 'text-emerald-600 bg-emerald-100' : 'text-gray-400 hover:text-emerald-600'
                }`}
              >
                <FaBookmark className="text-lg" />
              </button>
              <button className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg transition-colors">
                <FaShare className="text-lg" />
              </button>
              <button className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg transition-colors">
                <FaPrint className="text-lg" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Lecture Sections</h3>
              <nav className="space-y-2">
                {[
                  { id: 'overview', label: 'Clinical Overview', icon: FaInfoCircle },
                  { id: 'key-points', label: 'Key Points', icon: FaClipboardList },
                  { id: 'differential', label: 'Differential Diagnosis', icon: FaNotesMedical },
                  { id: 'treatment', label: 'Treatment Approach', icon: FaUserMd },
                  { id: 'pearls', label: 'Clinical Pearls', icon: FaLightbulb },
                  { id: 'cases', label: 'Case Studies', icon: FaUserFriends }
                ].map((section) => {
                  const IconComponent = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => handleSectionChange(section.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeSection === section.id
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                      }`}
                    >
                      <IconComponent className="text-lg" />
                      <span className="text-sm font-medium">{section.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Navigation between lectures */}
              {allLectures.length > 1 && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Lecture Navigation</h4>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleNavigation('prev')}
                      disabled={currentLectureIndex === 0}
                      className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentLectureIndex === 0
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      }`}
                    >
                      <FaArrowLeft className="mr-1" />
                      Previous
                    </button>
                    <button
                      onClick={() => handleNavigation('next')}
                      disabled={currentLectureIndex === allLectures.length - 1}
                      className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentLectureIndex === allLectures.length - 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      }`}
                    >
                      Next
                      <FaArrowRight className="ml-1" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    {currentLectureIndex + 1} of {allLectures.length}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* Lecture Header */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    {topic && (
                      <div className="bg-emerald-100 rounded-full p-3">
                        <IconComponent className="text-emerald-600 text-2xl" />
                      </div>
                    )}
                    <div>
                      <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        {lecture.title || `Lecture on ${topic?.name || 'Medical Topic'}`}
                      </h1>
                      {topic && (
                        <div className="flex items-center space-x-3">
                          <span className="text-emerald-600 font-semibold">{topic.specialty}</span>
                          {lecture.difficulty_level && (
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${difficultyColors[lecture.difficulty_level] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                              {lecture.difficulty_level}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Lecture Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-emerald-50 rounded-lg p-3">
                      <div className="flex items-center">
                        <FaClock className="text-emerald-600 mr-2" />
                        <div>
                          <p className="text-xs text-gray-600">Duration</p>
                          <p className="font-semibold text-gray-800">
                            {lecture.duration_minutes ? formatDuration(lecture.duration_minutes) : 'TBD'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-3">
                      <div className="flex items-center">
                        <FaBookOpen className="text-emerald-600 mr-2" />
                        <div>
                          <p className="text-xs text-gray-600">Topic</p>
                          <p className="font-semibold text-gray-800">{topic?.name || 'Unknown Topic'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-3">
                      <div className="flex items-center">
                        <FaUser className="text-emerald-600 mr-2" />
                        <div>
                          <p className="text-xs text-gray-600">Instructor</p>
                          <p className="font-semibold text-gray-800">Dr. Medical Expert</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Lecture Content Sections */}
            <div className="space-y-8">
              {/* Clinical Overview */}
              {activeSection === 'overview' && (
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-blue-100 rounded-full p-3">
                      <FaInfoCircle className="text-blue-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Clinical Overview</h2>
                  </div>
                  <div className="prose prose-lg max-w-none">
                    {lecture.clinical_overview ? (
                      <div dangerouslySetInnerHTML={{ __html: lecture.clinical_overview }} />
                    ) : (
                      <div className="text-gray-600">
                        <p className="mb-4">
                          This lecture provides a comprehensive overview of {topic?.name || 'this medical topic'}, covering essential concepts, 
                          clinical presentations, and fundamental principles that every medical professional should understand.
                        </p>
                        <p className="mb-4">
                          You'll learn about the pathophysiology, clinical manifestations, and initial assessment approaches 
                          for this important medical topic.
                        </p>
                        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                          <p className="text-blue-800 font-medium">
                            <strong>Learning Objective:</strong> By the end of this lecture, you will be able to identify 
                            key clinical features and understand the fundamental principles of {topic?.name || 'this medical topic'}.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Key Points */}
              {activeSection === 'key-points' && (
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-green-100 rounded-full p-3">
                      <FaClipboardList className="text-green-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Key Points</h2>
                  </div>
                  <div className="prose prose-lg max-w-none">
                    {lecture.key_points ? (
                      <div dangerouslySetInnerHTML={{ __html: lecture.key_points }} />
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                          <h4 className="font-semibold text-green-800 mb-2">Essential Concepts</h4>
                          <ul className="text-green-700 space-y-2">
                            <li>• Understanding of core pathophysiology</li>
                            <li>• Recognition of clinical presentations</li>
                            <li>• Initial diagnostic approach</li>
                            <li>• Basic management principles</li>
                          </ul>
                        </div>
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                          <h4 className="font-semibold text-yellow-800 mb-2">Important Reminders</h4>
                          <ul className="text-yellow-700 space-y-2">
                            <li>• Always consider patient safety first</li>
                            <li>• Document findings thoroughly</li>
                            <li>• Follow evidence-based guidelines</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Differential Diagnosis */}
              {activeSection === 'differential' && (
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-purple-100 rounded-full p-3">
                      <FaNotesMedical className="text-purple-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Differential Diagnosis</h2>
                  </div>
                  <div className="prose prose-lg max-w-none">
                    {lecture.differential_diagnosis ? (
                      <div dangerouslySetInnerHTML={{ __html: lecture.differential_diagnosis }} />
                    ) : (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                            <h4 className="font-semibold text-red-800 mb-3">Common Diagnoses</h4>
                            <ul className="text-red-700 space-y-2 text-sm">
                              <li>• Most likely diagnosis</li>
                              <li>• Frequently encountered conditions</li>
                              <li>• Typical presentations</li>
                            </ul>
                          </div>
                          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                            <h4 className="font-semibold text-orange-800 mb-3">Important to Consider</h4>
                            <ul className="text-orange-700 space-y-2 text-sm">
                              <li>• Serious conditions to rule out</li>
                              <li>• Life-threatening possibilities</li>
                              <li>• Conditions requiring immediate action</li>
                            </ul>
                          </div>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <h4 className="font-semibold text-blue-800 mb-3">Clinical Reasoning</h4>
                          <p className="text-blue-700 text-sm">
                            Use systematic approach: consider likelihood, severity, and treatability of each diagnosis.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Treatment Approach */}
              {activeSection === 'treatment' && (
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-emerald-100 rounded-full p-3">
                      <FaUserMd className="text-emerald-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Treatment Approach</h2>
                  </div>
                  <div className="prose prose-lg max-w-none">
                    {lecture.treatment_approach ? (
                      <div dangerouslySetInnerHTML={{ __html: lecture.treatment_approach }} />
                    ) : (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                            <h4 className="font-semibold text-emerald-800 mb-3">Immediate Actions</h4>
                            <ul className="text-emerald-700 space-y-2 text-sm">
                              <li>• Stabilize patient</li>
                              <li>• Address urgent needs</li>
                              <li>• Ensure safety</li>
                            </ul>
                          </div>
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="font-semibold text-blue-800 mb-3">Definitive Treatment</h4>
                            <ul className="text-blue-700 space-y-2 text-sm">
                              <li>• Evidence-based protocols</li>
                              <li>• Standard of care</li>
                              <li>• Best practices</li>
                            </ul>
                          </div>
                          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                            <h4 className="font-semibold text-purple-800 mb-3">Follow-up Care</h4>
                            <ul className="text-purple-700 space-y-2 text-sm">
                              <li>• Monitoring plans</li>
                              <li>• Rehabilitation</li>
                              <li>• Prevention strategies</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Clinical Pearls */}
              {activeSection === 'pearls' && (
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-yellow-100 rounded-full p-3">
                      <FaLightbulb className="text-yellow-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Clinical Pearls</h2>
                  </div>
                  <div className="prose prose-lg max-w-none">
                    {lecture.clinical_pearls ? (
                      <div dangerouslySetInnerHTML={{ __html: lecture.clinical_pearls }} />
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                          <h4 className="font-semibold text-yellow-800 mb-2">💡 Pro Tips</h4>
                          <ul className="text-yellow-700 space-y-2">
                            <li>• Always consider the patient's context and comorbidities</li>
                            <li>• Trust your clinical instincts but verify with evidence</li>
                            <li>• Communication is as important as technical skills</li>
                          </ul>
                        </div>
                        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                          <h4 className="font-semibold text-blue-800 mb-2">🔍 Clinical Insights</h4>
                          <ul className="text-blue-700 space-y-2">
                            <li>• Look for patterns in patient presentations</li>
                            <li>• Consider both common and rare diagnoses</li>
                            <li>• Document your clinical reasoning process</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Case Studies */}
              {activeSection === 'cases' && (
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-indigo-100 rounded-full p-3">
                      <FaUserFriends className="text-indigo-600 text-xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Case Studies</h2>
                  </div>
                  <div className="prose prose-lg max-w-none">
                    {lecture.case_studies ? (
                      <div dangerouslySetInnerHTML={{ __html: lecture.case_studies }} />
                    ) : (
                      <div className="space-y-6">
                        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                          <h4 className="font-semibold text-indigo-800 mb-3">Case 1: Typical Presentation</h4>
                          <div className="space-y-3 text-indigo-700">
                            <p><strong>Patient:</strong> 45-year-old male with chest pain</p>
                            <p><strong>Key Findings:</strong> Substernal pressure, radiating to left arm</p>
                            <p><strong>Clinical Decision:</strong> Immediate ECG and cardiac markers</p>
                            <p><strong>Learning Point:</strong> Classic presentation requires immediate action</p>
                          </div>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                          <h4 className="font-semibold text-green-800 mb-3">Case 2: Atypical Presentation</h4>
                          <div className="space-y-3 text-green-700">
                            <p><strong>Patient:</strong> 65-year-old female with fatigue</p>
                            <p><strong>Key Findings:</strong> Subtle symptoms, normal initial tests</p>
                            <p><strong>Clinical Decision:</strong> Comprehensive evaluation despite normal findings</p>
                            <p><strong>Learning Point:</strong> Atypical presentations require thorough investigation</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => handleNavigation('prev')}
                disabled={currentLectureIndex === 0}
                className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-colors ${
                  currentLectureIndex === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                <FaArrowLeft className="mr-2" />
                Previous Lecture
              </button>
              <button
                onClick={() => handleNavigation('next')}
                disabled={currentLectureIndex === allLectures.length - 1}
                className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-colors ${
                  currentLectureIndex === allLectures.length - 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                Next Lecture
                <FaArrowRight className="ml-2" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LectureDetail;
