'use client';

import { useState, useEffect } from 'react';
import { 
  FaHeartbeat, 
  FaBrain, 
  FaStethoscope, 
  FaAmbulance, 
  FaBaby, 
  FaFemale,
  FaPlay,
  FaClock,
  FaUserMd,
  FaChartLine
} from 'react-icons/fa';
import { supabase } from '../../lib/supabase';

export default function TopicGrid({ onTopicSelect, showStats = true }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch from medical_topics table
      const { data, error: supabaseError } = await supabase
        .from('medical_topics')
        .select('*')
        .order('name');

      if (supabaseError) {
        console.error('Error fetching topics:', supabaseError);
        // Fallback to mock data if table doesn't exist yet
        setTopics(getMockTopics());
      } else {
        setTopics(data || getMockTopics());
      }
    } catch (err) {
      console.error('Error fetching topics:', err);
      setError('Failed to load medical topics');
      setTopics(getMockTopics());
    } finally {
      setLoading(false);
    }
  };

  // Mock data fallback if Supabase table doesn't exist yet
  const getMockTopics = () => [
    {
      id: 1,
      name: 'Cardiology',
      specialty: 'Internal Medicine',
      difficulty_level: 'Intermediate',
      duration: '4-6 hours',
      description: 'Comprehensive cardiac assessment and management',
      icon: 'heartbeat',
      lecture_count: 24,
      color: 'from-red-500 to-red-600'
    },
    {
      id: 2,
      name: 'Neurology',
      specialty: 'Neurology',
      difficulty_level: 'Advanced',
      duration: '6-8 hours',
      description: 'Neurological examination and diagnostic approaches',
      icon: 'brain',
      lecture_count: 18,
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 3,
      name: 'General Surgery',
      specialty: 'Surgery',
      difficulty_level: 'Intermediate',
      duration: '5-7 hours',
      description: 'Surgical principles and common procedures',
      icon: 'scalpel',
      lecture_count: 32,
      color: 'from-green-500 to-green-600'
    },
    {
      id: 4,
      name: 'Emergency Medicine',
      specialty: 'Emergency Medicine',
      difficulty_level: 'Advanced',
      duration: '3-5 hours',
      description: 'Critical care and emergency procedures',
      icon: 'ambulance',
      lecture_count: 28,
      color: 'from-orange-500 to-orange-600'
    },
    {
      id: 5,
      name: 'Pediatrics',
      specialty: 'Pediatrics',
      difficulty_level: 'Intermediate',
      duration: '4-6 hours',
      description: 'Child health assessment and management',
      icon: 'baby',
      lecture_count: 22,
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 6,
      name: 'Obstetrics & Gynecology',
      specialty: 'OB/GYN',
      difficulty_level: 'Intermediate',
      duration: '5-7 hours',
      description: 'Women\'s health and reproductive medicine',
      icon: 'female',
      lecture_count: 26,
      color: 'from-pink-500 to-pink-600'
    }
  ];

  const getIconComponent = (iconName) => {
    const iconMap = {
      heartbeat: FaHeartbeat,
      brain: FaBrain,
      scalpel: FaStethoscope,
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

  const getSpecialtyColor = (specialty) => {
    const colors = {
      'Internal Medicine': 'bg-blue-50 text-blue-700 border-blue-200',
      'Neurology': 'bg-purple-50 text-purple-700 border-purple-200',
      'Surgery': 'bg-green-50 text-green-700 border-green-200',
      'Emergency Medicine': 'bg-orange-50 text-orange-700 border-orange-200',
      'Pediatrics': 'bg-pink-50 text-pink-700 border-pink-200',
      'OB/GYN': 'bg-rose-50 text-rose-700 border-rose-200'
    };
    return colors[specialty] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  const handleTopicClick = (topic) => {
    if (onTopicSelect) {
      onTopicSelect(topic);
    }
  };

  const filteredTopics = topics.filter(topic => {
    const difficultyMatch = selectedDifficulty === 'all' || topic.difficulty_level === selectedDifficulty;
    const specialtyMatch = selectedSpecialty === 'all' || topic.specialty === selectedSpecialty;
    return difficultyMatch && specialtyMatch;
  });

  const uniqueSpecialties = [...new Set(topics.map(topic => topic.specialty))];
  const uniqueDifficulties = [...new Set(topics.map(topic => topic.difficulty_level))];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-700">Loading medical topics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={fetchTopics}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Specialty:</label>
          <select
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="all">All Specialties</option>
            {uniqueSpecialties.map(specialty => (
              <option key={specialty} value={specialty}>{specialty}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Difficulty:</label>
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="all">All Levels</option>
            {uniqueDifficulties.map(difficulty => (
              <option key={difficulty} value={difficulty}>{difficulty}</option>
            ))}
          </select>
        </div>

        <div className="text-sm text-gray-600">
          {filteredTopics.length} of {topics.length} topics
        </div>
      </div>

      {/* Stats Row */}
      {showStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <FaChartLine className="text-emerald-600 mr-2" />
              <span className="text-sm text-gray-600">Total Topics</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{topics.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <FaClock className="text-emerald-600 mr-2" />
              <span className="text-sm text-gray-600">Total Hours</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">25+</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <FaUserMd className="text-emerald-600 mr-2" />
              <span className="text-sm text-gray-600">Specialties</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{uniqueSpecialties.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <FaPlay className="text-emerald-600 mr-2" />
              <span className="text-sm text-gray-600">Lectures</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">150+</p>
          </div>
        </div>
      )}

      {/* Topics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTopics.map((topic) => {
          const IconComponent = getIconComponent(topic.icon);
          return (
            <div 
              key={topic.id} 
              className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200 hover:-translate-y-1 cursor-pointer group"
              onClick={() => handleTopicClick(topic)}
            >
              {/* Topic Header with Icon */}
              <div className={`bg-gradient-to-r ${topic.color} p-6 text-white rounded-t-xl`}>
                <div className="flex items-start justify-between">
                  <IconComponent className="text-3xl" />
                  <span className={`px-3 py-1 rounded-full text-xs font-medium bg-white/20 backdrop-blur-sm`}>
                    {topic.difficulty_level}
                  </span>
                </div>
                <h3 className="text-xl font-bold mt-3">{topic.name}</h3>
                <p className="text-white/90 text-sm mt-2">{topic.description}</p>
              </div>

              {/* Topic Details */}
              <div className="p-6">
                {/* Specialty Badge */}
                <div className="mb-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getSpecialtyColor(topic.specialty)}`}>
                    {topic.specialty}
                  </span>
                </div>

                {/* Topic Info */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center text-sm text-gray-600">
                    <FaClock className="mr-2 text-emerald-500" />
                    <span>{topic.duration}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <FaPlay className="mr-2 text-emerald-500" />
                    <span>{topic.lecture_count} lectures</span>
                  </div>
                </div>

                {/* Action Button */}
                <button className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center group-hover:bg-emerald-700">
                  <FaPlay className="mr-2" />
                  View Lectures
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredTopics.length === 0 && (
        <div className="text-center py-12">
          <FaStethoscope className="text-4xl text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No topics found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your filters or check back later.</p>
          <button 
            onClick={() => {
              setSelectedDifficulty('all');
              setSelectedSpecialty('all');
            }}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
