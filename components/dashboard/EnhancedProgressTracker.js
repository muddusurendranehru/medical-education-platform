'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  FaChartLine, 
  FaTrophy, 
  FaClock, 
  FaBookOpen, 
  FaUserMd, 
  FaStar,
  FaTrendingUp,
  FaCalendarAlt,
  FaTarget,
  FaAward,
  FaLightbulb,
  FaCheckCircle,
  FaPlay,
  FaPause,
  FaStop
} from 'react-icons/fa';

const EnhancedProgressTracker = ({ userPhone }) => {
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('week');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');

  useEffect(() => {
    if (userPhone) {
      fetchProgressData();
    }
  }, [userPhone, selectedTimeframe, selectedSpecialty]);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      
      // Fetch user progress data
      let query = supabase
        .from('user_progress')
        .select(`
          *,
          clinical_lectures (
            title,
            topic_id,
            duration_minutes,
            difficulty_level
          ),
          medical_topics (
            name,
            specialty,
            description
          )
        `)
        .eq('user_phone', userPhone);

      if (selectedSpecialty !== 'all') {
        query = query.eq('specialty', selectedSpecialty);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      // Process and organize the data
      const processedData = processProgressData(data || []);
      setProgressData(processedData);
    } catch (error) {
      console.error('Error fetching progress data:', error);
      setError('Failed to load progress data');
    } finally {
      setLoading(false);
    }
  };

  const processProgressData = (rawData) => {
    const now = new Date();
    const timeframes = {
      week: 7,
      month: 30,
      quarter: 90,
      year: 365
    };

    const daysBack = timeframes[selectedTimeframe];
    const cutoffDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));

    // Filter data by timeframe
    const timeframeData = rawData.filter(item => 
      new Date(item.updated_at) >= cutoffDate
    );

    // Calculate statistics
    const totalLectures = rawData.length;
    const completedLectures = rawData.filter(item => item.completed).length;
    const totalTimeSpent = rawData.reduce((sum, item) => sum + (item.time_spent_minutes || 0), 0);
    const averageProgress = totalLectures > 0 ? Math.round((completedLectures / totalLectures) * 100) : 0;

    // Group by specialty
    const specialtyStats = {};
    rawData.forEach(item => {
      const specialty = item.specialty;
      if (!specialtyStats[specialty]) {
        specialtyStats[specialty] = {
          total: 0,
          completed: 0,
          timeSpent: 0,
          progress: 0
        };
      }
      specialtyStats[specialty].total++;
      if (item.completed) specialtyStats[specialty].completed++;
      specialtyStats[specialty].timeSpent += item.time_spent_minutes || 0;
    });

    // Calculate progress percentages for each specialty
    Object.keys(specialtyStats).forEach(specialty => {
      const stats = specialtyStats[specialty];
      stats.progress = Math.round((stats.completed / stats.total) * 100);
    });

    // Recent activity
    const recentActivity = rawData
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 5);

    // Learning streaks
    const learningStreaks = calculateLearningStreaks(rawData);

    // Time-based analytics
    const timeAnalytics = analyzeTimeSpent(rawData, timeframeData);

    return {
      overview: {
        totalLectures,
        completedLectures,
        totalTimeSpent,
        averageProgress,
        remainingLectures: totalLectures - completedLectures
      },
      specialtyStats,
      recentActivity,
      learningStreaks,
      timeAnalytics,
      timeframeData
    };
  };

  const calculateLearningStreaks = (data) => {
    if (!data.length) return { current: 0, longest: 0, average: 0 };

    const sortedData = data
      .filter(item => item.completed)
      .sort((a, b) => new Date(a.completed_at) - new Date(b.completed_at));

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let lastDate = null;

    sortedData.forEach(item => {
      const itemDate = new Date(item.completed_at);
      const itemDateStr = itemDate.toDateString();

      if (!lastDate || itemDateStr === lastDate) {
        tempStreak++;
      } else {
        // Check if it's consecutive days
        const dayDiff = Math.floor((itemDate - new Date(lastDate)) / (1000 * 60 * 60 * 24));
        if (dayDiff === 1) {
          tempStreak++;
        } else {
          tempStreak = 1;
        }
      }

      longestStreak = Math.max(longestStreak, tempStreak);
      lastDate = itemDateStr;
    });

    currentStreak = tempStreak;

    return {
      current: currentStreak,
      longest: longestStreak,
      average: Math.round(longestStreak / 2)
    };
  };

  const analyzeTimeSpent = (allData, timeframeData) => {
    const totalTime = allData.reduce((sum, item) => sum + (item.time_spent_minutes || 0), 0);
    const timeframeTime = timeframeData.reduce((sum, item) => sum + (item.time_spent_minutes || 0), 0);
    
    const averagePerLecture = allData.length > 0 ? Math.round(totalTime / allData.length) : 0;
    const averagePerDay = timeframeData.length > 0 ? Math.round(timeframeTime / 7) : 0; // Assuming week timeframe

    return {
      totalTime,
      timeframeTime,
      averagePerLecture,
      averagePerDay,
      projectedWeekly: averagePerDay * 7
    };
  };

  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600 bg-green-100';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-100';
    if (percentage >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getSpecialtyIcon = (specialty) => {
    const icons = {
      'Cardiology': FaHeart,
      'Neurology': FaBrain,
      'Surgery': FaUserMd,
      'Emergency Medicine': FaUserMd,
      'Pediatrics': FaUserMd,
      'Orthopedics': FaUserMd,
      'Ophthalmology': FaUserMd,
      'Dentistry': FaUserMd,
      'Pulmonology': FaUserMd,
      'Oncology': FaUserMd,
      'Immunology': FaUserMd,
      'Internal Medicine': FaUserMd,
      'Pharmacology': FaUserMd,
      'Anesthesiology': FaUserMd
    };
    return icons[specialty] || FaUserMd;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center text-red-600">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!progressData) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center text-gray-500">
          <p>No progress data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <FaChartLine className="mr-3 text-emerald-600" />
            Learning Progress Dashboard
          </h2>
          <div className="flex items-center space-x-4">
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="all">All Specialties</option>
              {Object.keys(progressData.specialtyStats).map(specialty => (
                <option key={specialty} value={specialty}>{specialty}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm">Total Progress</p>
                <p className="text-3xl font-bold">{progressData.overview.averageProgress}%</p>
              </div>
              <FaChartLine className="text-4xl text-emerald-200" />
            </div>
            <div className="mt-4">
              <div className="w-full bg-emerald-400 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressData.overview.averageProgress}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Completed</p>
                <p className="text-3xl font-bold">{progressData.overview.completedLectures}</p>
                <p className="text-blue-200 text-sm">of {progressData.overview.totalLectures}</p>
              </div>
              <FaCheckCircle className="text-4xl text-blue-200" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Time Spent</p>
                <p className="text-3xl font-bold">{formatDuration(progressData.overview.totalTimeSpent)}</p>
                <p className="text-purple-200 text-sm">Total Learning</p>
              </div>
              <FaClock className="text-4xl text-purple-200" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Learning Streak</p>
                <p className="text-3xl font-bold">{progressData.learningStreaks.current}</p>
                <p className="text-orange-200 text-sm">days</p>
              </div>
              <FaTrophy className="text-4xl text-orange-200" />
            </div>
          </div>
        </div>
      </div>

      {/* Specialty Progress */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <FaUserMd className="mr-2 text-emerald-600" />
          Progress by Specialty
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(progressData.specialtyStats).map(([specialty, stats]) => {
            const IconComponent = getSpecialtyIcon(specialty);
            return (
              <div key={specialty} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <IconComponent className="text-emerald-600" />
                    <span className="font-medium text-gray-800">{specialty}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getProgressColor(stats.progress)}`}>
                    {stats.progress}%
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Completed:</span>
                    <span className="font-medium">{stats.completed}/{stats.total}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Time:</span>
                    <span className="font-medium">{formatDuration(stats.timeSpent)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${stats.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <FaClock className="mr-2 text-emerald-600" />
          Recent Learning Activity
        </h3>
        <div className="space-y-4">
          {progressData.recentActivity.map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  activity.completed ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {activity.completed ? <FaCheckCircle /> : <FaPlay />}
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    {activity.clinical_lectures?.title || `Lecture on ${activity.topic_id}`}
                  </p>
                  <p className="text-sm text-gray-600">{activity.medical_topics?.specialty}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">
                  {new Date(activity.updated_at).toLocaleDateString()}
                </p>
                {activity.completed && (
                  <p className="text-sm text-green-600 font-medium">Completed</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Insights */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
          <FaLightbulb className="mr-2 text-emerald-600" />
          Learning Insights & Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <h4 className="font-semibold text-emerald-800 mb-2">🎯 Learning Goals</h4>
            <ul className="text-emerald-700 space-y-1 text-sm">
              <li>• Complete {progressData.overview.remainingLectures} more lectures</li>
              <li>• Maintain {progressData.learningStreaks.current}-day learning streak</li>
              <li>• Target {Math.round(progressData.timeAnalytics.projectedWeekly)} minutes/week</li>
            </ul>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">💡 Recommendations</h4>
            <ul className="text-blue-700 space-y-1 text-sm">
              <li>• Focus on specialties with lower completion rates</li>
              <li>• Set daily learning reminders</li>
              <li>• Review completed topics regularly</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedProgressTracker;
