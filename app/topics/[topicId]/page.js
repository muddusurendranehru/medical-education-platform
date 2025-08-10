'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { 
  FaBookOpen, 
  FaClock, 
  FaUserMd, 
  FaStar, 
  FaPlay, 
  FaCheckCircle,
  FaChartLine,
  FaLightbulb,
  FaArrowLeft,
  FaSearch,
  FaFilter,
  FaSort,
  FaBookmark,
  FaShare,
  FaDownload,
  FaEye,
  FaEyeSlash,
  FaHeart,
  FaComment,
  FaBook,
  FaGraduationCap,
  FaAward,
  FaTarget,
  FaCalendarAlt,
  FaUserFriends,
  FaGlobe,
  FaTimes
} from 'react-icons/fa';

const TopicDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const [topic, setTopic] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userProgress, setUserProgress] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (params.topicId) {
      fetchTopicData();
    }
  }, [params.topicId]);

  const fetchTopicData = async () => {
    try {
      setLoading(true);
      
      // Fetch topic details
      const { data: topicData, error: topicError } = await supabase
        .from('medical_topics')
        .select('*')
        .eq('id', params.topicId)
        .single();

      if (topicError) {
        console.error('Error fetching topic:', topicError);
        throw new Error(`Failed to fetch topic: ${topicError.message}`);
      }
      
      if (!topicData) {
        throw new Error('Topic not found');
      }
      
      setTopic(topicData);

      // Fetch lectures for this topic
      const { data: lecturesData, error: lecturesError } = await supabase
        .from('clinical_lectures')
        .select('*')
        .eq('topic_id', topicData.id)
        .order('created_at', { ascending: false });

      if (lecturesError) {
        console.error('Error fetching lectures:', lecturesError);
        throw new Error(`Failed to fetch lectures: ${lecturesError.message}`);
      }
      
      setLectures(lecturesData || []);

      // Fetch user progress if user is logged in
      const userData = localStorage.getItem('medicalUser');
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          const userPhone = parsedUser.phoneNumber;
          
          if (userPhone) {
            const { data: progressData, error: progressError } = await supabase
              .from('user_progress')
              .select('*')
              .eq('user_phone', userPhone)
              .eq('topic_id', topicData.id);

            if (progressError) {
              console.error('Error fetching user progress:', progressError);
              // Don't throw error for progress - it's not critical
            } else if (progressData) {
              const progressMap = {};
              progressData.forEach(item => {
                progressMap[item.lecture_id] = item;
              });
              setUserProgress(progressMap);
            }
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }

    } catch (error) {
      console.error('Error fetching topic data:', error);
      setError('Failed to load topic data');
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedLectures = lectures
    .filter(lecture => {
      const matchesSearch = lecture.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           lecture.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDifficulty = filterDifficulty === 'all' || lecture.difficulty_level === filterDifficulty;
      return matchesSearch && matchesDifficulty;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'duration':
          comparison = a.duration_minutes - b.duration_minutes;
          break;
        case 'difficulty':
          comparison = a.difficulty_level.localeCompare(b.difficulty_level);
          break;
        case 'created':
          comparison = new Date(a.created_at) - new Date(b.created_at);
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressPercentage = (lectureId) => {
    const progress = userProgress[lectureId];
    if (!progress) return 0;
    return progress.completed ? 100 : Math.min((progress.time_spent_minutes / 30) * 100, 99);
  };

  const handleLectureClick = (lecture) => {
    setSelectedLecture(lecture);
    setShowPreview(true);
  };

  const handleStartLearning = (lecture) => {
    router.push(`/lectures/${lecture.id}`);
  };

  const handleBookmark = (lectureId) => {
    // Implement bookmark functionality
    console.log('Bookmarking lecture:', lectureId);
  };

  const handleShare = (lecture) => {
    // Implement share functionality
    if (navigator.share) {
      navigator.share({
        title: lecture.title,
        text: `Check out this medical lecture: ${lecture.title}`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Topic Not Found</h1>
            <p className="text-gray-600 mb-6">{error || 'The requested topic could not be found.'}</p>
            <button
              onClick={() => router.back()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700"
            >
              <FaArrowLeft className="mr-2" />
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FaArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{topic.name}</h1>
                <p className="text-gray-600 mt-1">{topic.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(topic.difficulty_level || 'Intermediate')}`}>
                {topic.difficulty_level || 'Intermediate'}
              </span>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
                {lectures.length} Lectures
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Topic Overview */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <FaBookOpen className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Total Lectures</h3>
              <p className="text-2xl font-bold text-emerald-600">{lectures.length}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <FaClock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Total Duration</h3>
              <p className="text-2xl font-bold text-blue-600">
                {Math.round(lectures.reduce((sum, l) => sum + (l.duration_minutes || 0), 0) / 60)}h
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <FaUserMd className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Specialty</h3>
              <p className="text-2xl font-bold text-purple-600">{topic.specialty}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <FaStar className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Difficulty</h3>
              <p className="text-2xl font-bold text-orange-600">{topic.difficulty_level || 'Intermediate'}</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search lectures..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="all">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="title">Sort by Title</option>
                <option value="duration">Sort by Duration</option>
                <option value="difficulty">Sort by Difficulty</option>
                <option value="created">Sort by Date</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FaSort className={`w-5 h-5 transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Lectures Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedLectures.map((lecture) => {
            const progress = getProgressPercentage(lecture.id);
            const isCompleted = userProgress[lecture.id]?.completed;
            
            return (
              <div key={lecture.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                {/* Progress Bar */}
                {progress > 0 && (
                  <div className="w-full bg-gray-200 h-1">
                    <div 
                      className={`h-1 transition-all duration-300 ${
                        isCompleted ? 'bg-green-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                )}

                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                        {lecture.title}
                      </h3>
                      <div className="flex items-center space-x-2 mb-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(lecture.difficulty_level)}`}>
                          {lecture.difficulty_level}
                        </span>
                        <span className="flex items-center text-sm text-gray-500">
                          <FaClock className="w-4 h-4 mr-1" />
                          {lecture.duration_minutes} min
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleBookmark(lecture.id)}
                        className="p-2 text-gray-400 hover:text-emerald-600 transition-colors"
                      >
                        <FaBookmark className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleShare(lecture)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        <FaShare className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Content Preview */}
                  <div className="mb-4">
                    <p className="text-gray-600 text-sm line-clamp-3">
                      {lecture.content.substring(0, 150)}...
                    </p>
                  </div>

                  {/* Progress Status */}
                  {progress > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium text-gray-900">{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            isCompleted ? 'bg-green-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => handleLectureClick(lecture)}
                      className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                      <FaEye className="w-4 h-4 mr-2 inline" />
                      Preview
                    </button>
                    <button
                      onClick={() => handleStartLearning(lecture)}
                      className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isCompleted
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <FaCheckCircle className="w-4 h-4 mr-2 inline" />
                          Completed
                        </>
                      ) : (
                        <>
                          <FaPlay className="w-4 h-4 mr-2 inline" />
                          {progress > 0 ? 'Continue' : 'Start'}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* No Results */}
        {filteredAndSortedLectures.length === 0 && (
          <div className="text-center py-12">
            <FaBookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No lectures found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>

      {/* Lecture Preview Modal */}
      {showPreview && selectedLecture && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">{selectedLecture.title}</h2>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="prose prose-lg max-w-none">
                <div dangerouslySetInnerHTML={{ __html: selectedLecture.content.replace(/\n/g, '<br>') }} />
              </div>
            </div>
            <div className="p-6 border-t bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className="flex items-center">
                    <FaClock className="w-4 h-4 mr-1" />
                    {selectedLecture.duration_minutes} minutes
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(selectedLecture.difficulty_level)}`}>
                    {selectedLecture.difficulty_level}
                  </span>
                </div>
                <button
                  onClick={() => handleStartLearning(selectedLecture)}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                >
                  Start Learning
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TopicDetailPage;
