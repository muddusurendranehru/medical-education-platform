'use client';

import { useState, useEffect } from 'react';
import { 
  FaChartLine, 
  FaTrophy, 
  FaFire, 
  FaClock, 
  FaGraduationCap,
  FaCheckCircle,
  FaPlay,
  FaBookOpen,
  FaStar
} from 'react-icons/fa';
import { UserProgressManager, formatTimeSpent, getProgressColor, getProgressBarColor } from '../../lib/userProgress';

const ProgressTracker = ({ userPhone, className = '' }) => {
  const [progressData, setProgressData] = useState(null);
  const [specialtyProgress, setSpecialtyProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (userPhone) {
      fetchProgressData();
    }
  }, [userPhone]);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      const progressManager = new UserProgressManager(userPhone);
      
      // Fetch overall progress and specialty progress in parallel
      const [overallProgress, specialtyProgressData] = await Promise.all([
        progressManager.getOverallProgress(),
        progressManager.getProgressBySpecialty()
      ]);

      setProgressData(overallProgress);
      setSpecialtyProgress(specialtyProgressData);
    } catch (error) {
      console.error('Error fetching progress data:', error);
      setError('Failed to load progress data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-md p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl shadow-md p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <FaChartLine className="text-4xl mx-auto mb-2 text-gray-300" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!progressData || progressData.total_lectures === 0) {
    return (
      <div className={`bg-white rounded-xl shadow-md p-6 ${className}`}>
        <div className="text-center">
          <FaGraduationCap className="text-4xl mx-auto mb-4 text-emerald-500" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Start Your Learning Journey</h3>
          <p className="text-gray-600 mb-4">Complete your first lecture to see your progress here</p>
          <div className="bg-emerald-50 rounded-lg p-4">
            <p className="text-sm text-emerald-700">
              <FaStar className="inline mr-2" />
              Track your progress across different medical specialties
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl shadow-md p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <FaChartLine className="mr-2 text-emerald-600" />
          Learning Progress
        </h3>
        <div className="flex items-center space-x-2">
          <FaTrophy className="text-yellow-500" />
          <span className="text-sm font-medium text-gray-600">
            {progressData.overall_completion_percentage}% Complete
          </span>
        </div>
      </div>

      {/* Overall Progress Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-3 bg-emerald-50 rounded-lg">
          <div className="text-2xl font-bold text-emerald-600">{progressData.total_specialties}</div>
          <div className="text-xs text-emerald-700">Specialties</div>
        </div>
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{progressData.total_lectures}</div>
          <div className="text-xs text-blue-700">Total Lectures</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{progressData.completed_lectures}</div>
          <div className="text-xs text-green-700">Completed</div>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">
            {formatTimeSpent(progressData.total_time_minutes)}
          </div>
          <div className="text-xs text-purple-700">Time Spent</div>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm text-gray-600">{progressData.overall_completion_percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className={`h-3 rounded-full transition-all duration-500 ${getProgressBarColor(progressData.overall_completion_percentage)}`}
            style={{ width: `${progressData.overall_completion_percentage}%` }}
          ></div>
        </div>
      </div>

      {/* Specialty Progress */}
      <div className="space-y-4">
        <h4 className="text-md font-medium text-gray-700 flex items-center">
          <FaBookOpen className="mr-2 text-emerald-500" />
          Progress by Specialty
        </h4>
        
        {specialtyProgress.map((specialty) => (
          <div key={specialty.specialty} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${getProgressBarColor(specialty.completion_percentage)}`}></div>
                <span className="font-medium text-gray-800">{specialty.specialty}</span>
                {specialty.completion_percentage === 100 && (
                  <FaCheckCircle className="text-green-500 text-sm" />
                )}
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-800">
                  {specialty.completed_lectures}/{specialty.total_lectures}
                </div>
                <div className="text-xs text-gray-500">
                  {formatTimeSpent(specialty.total_time_minutes)}
                </div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressBarColor(specialty.completion_percentage)}`}
                style={{ width: `${specialty.completion_percentage}%` }}
              ></div>
            </div>
            
            {/* Progress Details */}
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>{specialty.completion_percentage}% Complete</span>
              <span>
                {specialty.completion_percentage === 100 ? 'All lectures completed!' : 
                 `${specialty.total_lectures - specialty.completed_lectures} lectures remaining`}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Learning Streak */}
      <div className="mt-6 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FaFire className="text-orange-500 text-xl" />
            <div>
              <div className="text-sm font-medium text-orange-800">Learning Streak</div>
              <div className="text-xs text-orange-600">Keep the momentum going!</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-orange-600">
              {/* This would be calculated from the progress data */}
              {Math.min(progressData.completed_lectures, 7)}
            </div>
            <div className="text-xs text-orange-600">days</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <button 
            onClick={fetchProgressData}
            className="flex items-center text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            <FaChartLine className="mr-2" />
            Refresh Progress
          </button>
          <div className="text-xs text-gray-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracker;
