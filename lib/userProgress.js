import { supabase } from './supabase';

// User Progress Management Utilities
export class UserProgressManager {
  constructor(userPhone) {
    // Ensure phone number is properly formatted and encoded
    this.userPhone = this.formatPhoneNumber(userPhone);
  }

  // Format phone number consistently
  formatPhoneNumber(phone) {
    if (!phone) return null;
    // Remove spaces and ensure consistent format
    let cleaned = phone.replace(/\s/g, '');
    // If it starts with +91, keep it; otherwise assume it's a 10-digit number
    if (cleaned.startsWith('+91')) {
      return cleaned;
    } else if (cleaned.length === 10) {
      return `+91${cleaned}`;
    }
    return cleaned;
  }

  // Mark a lecture as completed
  async markLectureComplete(lectureId, topicId, specialty, timeSpentMinutes = 0) {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .upsert({
          user_phone: this.userPhone,
          lecture_id: lectureId,
          topic_id: topicId,
          specialty: specialty,
          completed: true,
          progress_percentage: 100,
          time_spent_minutes: timeSpentMinutes,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_phone,lecture_id'
        })
        .select()
        .single();

      if (error) {
        console.error('Error marking lecture complete:', error);
        throw error;
      }

      return { success: true, data };
    } catch (error) {
      console.error('Failed to mark lecture complete:', error);
      throw error;
    }
  }

  // Update lecture progress (for partial completion)
  async updateLectureProgress(lectureId, topicId, specialty, progressPercentage, timeSpentMinutes = 0) {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .upsert({
          user_phone: this.userPhone,
          lecture_id: lectureId,
          topic_id: topicId,
          specialty: specialty,
          completed: progressPercentage >= 100,
          progress_percentage: Math.min(100, Math.max(0, progressPercentage)),
          time_spent_minutes: timeSpentMinutes,
          completed_at: progressPercentage >= 100 ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_phone,lecture_id'
        })
        .select()
        .single();

      if (error) {
        console.error('Error updating lecture progress:', error);
        throw error;
      }

      return { success: true, data };
    } catch (error) {
      console.error('Failed to update lecture progress:', error);
      throw error;
    }
  }

  // Get user's progress summary by specialty
  async getProgressBySpecialty() {
    try {
      // Use the new method that calculates from user_progress table
      return await this.getProgressSummaryBySpecialty();
    } catch (error) {
      console.error('Failed to fetch progress by specialty:', error);
      return [];
    }
  }

  // Get user's overall progress - calculate from user_progress table instead of non-existent view
  async getOverallProgress() {
    try {
      // Get all progress data for the user
      const { data: progressData, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_phone', this.userPhone);

      if (error) {
        console.error('Error fetching overall progress:', error);
        throw error;
      }

      if (!progressData || progressData.length === 0) {
        return {
          total_specialties: 0,
          total_lectures: 0,
          completed_lectures: 0,
          overall_completion_percentage: 0,
          total_time_minutes: 0
        };
      }

      // Calculate overall progress from the data
      const totalLectures = progressData.length;
      const completedLectures = progressData.filter(item => item.completed).length;
      const totalSpecialties = new Set(progressData.map(item => item.specialty)).size;
      const totalTimeMinutes = progressData.reduce((sum, item) => sum + (item.time_spent_minutes || 0), 0);
      const overallCompletionPercentage = totalLectures > 0 ? Math.round((completedLectures / totalLectures) * 100) : 0;

      return {
        total_specialties: totalSpecialties,
        total_lectures: totalLectures,
        completed_lectures: completedLectures,
        overall_completion_percentage: overallCompletionPercentage,
        total_time_minutes: totalTimeMinutes
      };
    } catch (error) {
      console.error('Failed to fetch overall progress:', error);
      return {
        total_specialties: 0,
        total_lectures: 0,
        completed_lectures: 0,
        overall_completion_percentage: 0,
        total_time_minutes: 0
      };
    }
  }

  // Get all user progress entries
  async getAllProgress() {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_phone', this.userPhone)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('Error fetching all progress:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Failed to fetch all progress:', error);
      return [];
    }
  }

  // Check if a specific lecture is completed
  async isLectureCompleted(lectureId) {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('completed, progress_percentage')
        .eq('user_phone', this.userPhone)
        .eq('lecture_id', lectureId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error checking lecture completion:', error);
        return false;
      }

      return data ? { completed: data.completed, progress: data.progress_percentage } : { completed: false, progress: 0 };
    } catch (error) {
      console.error('Failed to check lecture completion:', error);
      return { completed: false, progress: 0 };
    }
  }

  // Get progress for a specific topic
  async getTopicProgress(topicId) {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_phone', this.userPhone)
        .eq('topic_id', topicId)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('Error fetching topic progress:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Failed to fetch topic progress:', error);
      return [];
    }
  }

  // Get user's learning streak (consecutive days with activity)
  async getLearningStreak() {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('updated_at')
        .eq('user_phone', this.userPhone)
        .gte('updated_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // Last 30 days
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('Error fetching learning streak data:', error);
        return 0;
      }

      if (!data || data.length === 0) return 0;

      let streak = 0;
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);

      for (let i = 0; i < 30; i++) {
        const checkDate = new Date(currentDate);
        checkDate.setDate(currentDate.getDate() - i);
        
        const hasActivity = data.some(entry => {
          const entryDate = new Date(entry.updated_at);
          entryDate.setHours(0, 0, 0, 0);
          return entryDate.getTime() === checkDate.getTime();
        });

        if (hasActivity) {
          streak++;
        } else {
          break;
        }
      }

      return streak;
    } catch (error) {
      console.error('Failed to calculate learning streak:', error);
      return 0;
    }
  }

  // Get progress summary by specialty - calculate from user_progress table
  async getProgressSummaryBySpecialty() {
    try {
      const { data: progressData, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_phone', this.userPhone);

      if (error) {
        console.error('Error fetching progress summary by specialty:', error);
        throw error;
      }

      if (!progressData || progressData.length === 0) {
        return [];
      }

      // Group by specialty and calculate summary
      const specialtyMap = {};
      progressData.forEach(item => {
        if (!specialtyMap[item.specialty]) {
          specialtyMap[item.specialty] = {
            user_phone: this.userPhone,
            specialty: item.specialty,
            total_lectures: 0,
            completed_lectures: 0,
            completion_percentage: 0,
            total_time_minutes: 0,
            last_activity: null
          };
        }
        
        specialtyMap[item.specialty].total_lectures++;
        if (item.completed) {
          specialtyMap[item.specialty].completed_lectures++;
        }
        specialtyMap[item.specialty].total_time_minutes += (item.time_spent_minutes || 0);
        
        if (!specialtyMap[item.specialty].last_activity || 
            new Date(item.updated_at) > new Date(specialtyMap[item.specialty].last_activity)) {
          specialtyMap[item.specialty].last_activity = item.updated_at;
        }
      });

      // Calculate completion percentages
      Object.values(specialtyMap).forEach(specialty => {
        specialty.completion_percentage = specialty.total_lectures > 0 
          ? Math.round((specialty.completed_lectures / specialty.total_lectures) * 100) 
          : 0;
      });

      return Object.values(specialtyMap).sort((a, b) => a.specialty.localeCompare(b.specialty));
    } catch (error) {
      console.error('Failed to fetch progress summary by specialty:', error);
      return [];
    }
  }
}

// Utility functions for progress calculations
export const calculateProgressPercentage = (completed, total) => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

export const formatTimeSpent = (minutes) => {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

export const getProgressColor = (percentage) => {
  if (percentage >= 80) return 'text-green-600 bg-green-100';
  if (percentage >= 60) return 'text-blue-600 bg-blue-100';
  if (percentage >= 40) return 'text-yellow-600 bg-yellow-100';
  return 'text-red-600 bg-red-100';
};

export const getProgressBarColor = (percentage) => {
  if (percentage >= 80) return 'bg-green-500';
  if (percentage >= 60) return 'bg-blue-500';
  if (percentage >= 40) return 'bg-yellow-500';
  return 'bg-red-500';
};
