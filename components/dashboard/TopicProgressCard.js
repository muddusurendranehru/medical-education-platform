'use client';

import { useState, useEffect } from 'react';
import { 
  FaCheckCircle, 
  FaPlay, 
  FaClock, 
  FaBookOpen, 
  FaStar,
  FaArrowRight,
  FaUserMd
} from 'react-icons/fa';
import { UserProgressManager, formatTimeSpent, getProgressBarColor } from '../../lib/userProgress';

const TopicProgressCard = ({ topic, userPhone, className = '' }) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userPhone && topic) {
      fetchTopicProgress();
    }
  }, [userPhone, topic]);

  const fetchTopicProgress = async () => {
    try {
      setLoading(true);
      const progressManager = new UserProgressManager(userPhone);
      const topicProgress = await progressManager.getTopicProgress(topic.id);
      
      if (topicProgress && topicProgress.length > 0) {
        const totalLectures = topicProgress.length;
        const completedLectures = topicProgress.filter(p => p.completed).length;
        const totalTimeSpent = topicProgress.reduce((sum, p) => sum + (p.time_spent_minutes || 0), 0);
        const completionPercentage = Math.round((completedLectures / totalLectures) * 100);
        
        setProgress({
          totalLectures,
          completedLectures,
          totalTimeSpent,
          completionPercentage,
          lastActivity: topicProgress[0]?.updated_at
        });
      } else {
        setProgress({
          totalLectures: 0,
          completedLectures: 0,
          totalTimeSpent: 0,
          completionPercentage: 0,
          lastActivity: null
        });
      }
    } catch (error) {
      console.error('Error fetching topic progress:', error);
      setProgress({
        totalLectures: 0,
        completedLectures: 0,
        totalTimeSpent: 0,
        completionPercentage: 0,
        lastActivity: null
      });
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800 border-green-200';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Advanced': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSpecialtyIcon = (specialty) => {
    // This would be imported from the main dashboard component
    // For now, using a generic icon
    return FaUserMd;
  };

  const IconComponent = getSpecialtyIcon(topic.specialty);

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-4 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
          <div className="h-2 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow duration-200 ${className}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3 flex-1">
          <div className="p-2 bg-emerald-100 rounded-lg">
            <IconComponent className="text-emerald-600 text-lg" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-800 truncate">{topic.name}</h3>
            <p className="text-sm text-gray-600">{topic.specialty}</p>
          </div>
        </div>
        
        {/* Completion Status */}
        {progress && progress.completionPercentage > 0 && (
          <div className="flex items-center space-x-2">
            {progress.completionPercentage === 100 ? (
              <FaCheckCircle className="text-green-500 text-lg" title="Completed" />
            ) : (
              <FaPlay className="text-blue-500 text-lg" title="In Progress" />
            )}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {progress && progress.totalLectures > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-600">Progress</span>
            <span className="text-xs font-medium text-gray-800">
              {progress.completedLectures}/{progress.totalLectures} lectures
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${getProgressBarColor(progress.completionPercentage)}`}
              style={{ width: `${progress.completionPercentage}%` }}
            ></div>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-gray-500">{progress.completionPercentage}% Complete</span>
            {progress.totalTimeSpent > 0 && (
              <span className="text-xs text-gray-500 flex items-center">
                <FaClock className="mr-1" />
                {formatTimeSpent(progress.totalTimeSpent)}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Topic Details */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getDifficultyColor(topic.difficulty_level)}`}>
            {topic.difficulty_level}
          </span>
          {topic.duration_minutes && (
            <span className="text-xs text-gray-500 flex items-center">
              <FaClock className="mr-1" />
              {topic.duration_minutes}m
            </span>
          )}
        </div>
        
        {/* Last Activity */}
        {progress && progress.lastActivity && (
          <span className="text-xs text-gray-400">
            {new Date(progress.lastActivity).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Description */}
      {topic.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {topic.description}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center space-x-2">
          {progress && progress.completionPercentage > 0 ? (
            <span className="text-xs text-emerald-600 font-medium">
              {progress.completionPercentage === 100 ? 'Completed' : 'Continue Learning'}
            </span>
          ) : (
            <span className="text-xs text-blue-600 font-medium">Start Learning</span>
          )}
        </div>
        
        <button className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
          <FaArrowRight className="text-sm" />
        </button>
      </div>

      {/* Progress Indicators */}
      {progress && progress.totalLectures > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-4">
              <span className="flex items-center text-gray-500">
                <FaBookOpen className="mr-1" />
                {progress.totalLectures} lectures
              </span>
              {progress.completionPercentage > 0 && (
                <span className="flex items-center text-emerald-600">
                  <FaStar className="mr-1" />
                  {progress.completionPercentage}% done
                </span>
              )}
            </div>
            
            {progress.completionPercentage === 100 && (
              <span className="text-green-600 font-medium">🎉 Mastered!</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TopicProgressCard;
