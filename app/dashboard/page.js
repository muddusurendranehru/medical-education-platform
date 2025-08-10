'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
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
  FaSearch,
  FaFilter,
  FaTimes,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaBookOpen
} from 'react-icons/fa';
import ProgressTracker from '../../components/dashboard/ProgressTracker';
import TopicProgressCard from '../../components/dashboard/TopicProgressCard';

const Dashboard = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showFilters, setShowFilters] = useState(true);
  const [userPhone, setUserPhone] = useState(null);
  const [showProgressView, setShowProgressView] = useState(false);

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
    fetchTopics();
  }, []);

  const fetchUserData = () => {
    try {
      const userData = localStorage.getItem('medicalUser');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setUserPhone(parsedUser.phoneNumber);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('medical_topics')
        .select('*')
        .order('specialty', { ascending: true })
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching topics:', error);
        throw new Error(`Failed to fetch topics: ${error.message}`);
      }

      setTopics(data || []);
    } catch (error) {
      console.error('Error fetching topics:', error);
      setError('Failed to load medical topics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = (topic) => {
    // Navigate to topic detail page
    window.location.href = `/topics/${topic.id}`;
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <FaSort className="text-gray-400" />;
    return sortOrder === 'asc' ? <FaSortUp className="text-emerald-600" /> : <FaSortDown className="text-emerald-600" />;
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterSpecialty('all');
    setFilterDifficulty('all');
    setSortBy('name');
    setSortOrder('asc');
  };

  const filteredAndSortedTopics = topics
    .filter(topic => {
      const searchMatch = !searchQuery || 
        topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (topic.description && topic.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const specialtyMatch = filterSpecialty === 'all' || topic.specialty === filterSpecialty;
      const difficultyMatch = filterDifficulty === 'all' || topic.difficulty_level === filterDifficulty;
      
      return searchMatch && specialtyMatch && difficultyMatch;
    })
    .sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      // Handle numeric sorting for duration
      if (sortBy === 'duration_minutes') {
        aValue = aValue || 0;
        bValue = bValue || 0;
      }
      
      // Handle string sorting
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

  const uniqueSpecialties = [...new Set(topics.map(topic => topic.specialty))].sort();
  const uniqueDifficulties = ['Beginner', 'Intermediate', 'Advanced'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-700 text-lg font-medium">Loading Medical Topics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <div className="bg-red-100 rounded-full p-4 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
            <FaStethoscope className="text-red-600 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error Loading Topics</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchTopics}
            className="bg-emerald-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-emerald-100 rounded-full p-3">
                <FaStethoscope className="text-emerald-600 text-3xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Medical Education Dashboard</h1>
                {user && (
                  <p className="text-emerald-600 font-medium">
                    Welcome back, {user.fullName}! Ready to continue learning?
                  </p>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Topics</p>
              <p className="text-2xl font-bold text-emerald-600">{topics.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-md p-1">
            <button
              onClick={() => setShowProgressView(false)}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                !showProgressView 
                  ? 'bg-emerald-600 text-white' 
                  : 'text-gray-600 hover:text-emerald-600'
              }`}
            >
              <FaBookOpen className="inline mr-2" />
              Topics
            </button>
            <button
              onClick={() => setShowProgressView(true)}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                showProgressView 
                  ? 'bg-emerald-600 text-white' 
                  : 'text-gray-600 hover:text-emerald-600'
              }`}
            >
              <FaChartLine className="inline mr-2" />
              Progress
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaSearch className="mr-2 text-emerald-600" />
              Search & Filter Topics
            </h3>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              <FaFilter className="mr-2" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search topics by name, specialty, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                {/* Specialty Filter */}
                <div className="flex-1 min-w-48">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Specialty</label>
                  <select
                    value={filterSpecialty}
                    onChange={(e) => setFilterSpecialty(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="all">All Specialties</option>
                    {uniqueSpecialties.map(specialty => (
                      <option key={specialty} value={specialty}>{specialty}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div className="flex-1 min-w-48">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
                  <select
                    value={filterDifficulty}
                    onChange={(e) => setFilterDifficulty(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="all">All Levels</option>
                    {uniqueDifficulties.map(difficulty => (
                      <option key={difficulty} value={difficulty}>{difficulty}</option>
                    ))}
                  </select>
                </div>

                {/* Sort Options */}
                <div className="flex-1 min-w-48">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleSort('name')}
                      className="flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Name {getSortIcon('name')}
                    </button>
                    <button
                      onClick={() => handleSort('specialty')}
                      className="flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Specialty {getSortIcon('specialty')}
                    </button>
                    <button
                      onClick={() => handleSort('difficulty_level')}
                      className="flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Difficulty {getSortIcon('difficulty_level')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={clearFilters}
                    className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    <FaTimes className="mr-2" />
                    Clear All Filters
                  </button>
                </div>
                <div className="bg-emerald-50 rounded-lg px-4 py-2">
                  <p className="text-sm text-emerald-700">
                    Showing <span className="font-semibold">{filteredAndSortedTopics.length}</span> of {topics.length} topics
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content Area */}
        {showProgressView ? (
          // Progress View
          <div className="space-y-6">
            {/* Progress Tracker */}
            <ProgressTracker userPhone={userPhone} />
            
            {/* Topics with Progress */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedTopics.map((topic) => (
                <TopicProgressCard 
                  key={topic.id} 
                  topic={topic} 
                  userPhone={userPhone}
                />
              ))}
            </div>
          </div>
        ) : (
          // Topics View
          <>
            {filteredAndSortedTopics.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md p-12 text-center">
                <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                  <FaStethoscope className="text-gray-400 text-4xl" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Topics Found</h3>
                <p className="text-gray-600 mb-4">
                  {searchQuery || filterSpecialty !== 'all' || filterDifficulty !== 'all' 
                    ? 'Try adjusting your search or filters to see more topics.'
                    : 'No medical topics are currently available.'
                  }
                </p>
                {(searchQuery || filterSpecialty !== 'all' || filterDifficulty !== 'all') && (
                  <button
                    onClick={clearFilters}
                    className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAndSortedTopics.map((topic) => {
                  const IconComponent = specialtyIcons[topic.specialty] || FaStethoscope;
                  return (
                    <div
                      key={topic.id}
                      onClick={() => handleTopicClick(topic)}
                      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group border border-gray-100 hover:border-emerald-200"
                    >
                      {/* Topic Header */}
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="bg-emerald-100 rounded-full p-3 group-hover:bg-emerald-200 transition-colors">
                            <IconComponent className="text-emerald-600 text-xl" />
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${difficultyColors[topic.difficulty_level] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                            {topic.difficulty_level}
                          </span>
                        </div>

                        {/* Topic Name */}
                        <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover:text-emerald-700 transition-colors line-clamp-2">
                          {topic.name}
                        </h3>

                        {/* Specialty */}
                        <div className="flex items-center mb-3">
                          <IconComponent className="text-emerald-500 text-sm mr-2" />
                          <span className="text-sm text-emerald-600 font-medium">{topic.specialty}</span>
                        </div>

                        {/* Duration */}
                        <div className="flex items-center text-gray-600 text-sm mb-4">
                          <FaClock className="mr-2" />
                          <span>{formatDuration(topic.duration_minutes || 0)}</span>
                    </div>

                        {/* Description Preview */}
                        {topic.description && (
                          <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                            {topic.description}
                          </p>
                        )}

                        {/* Action Button */}
                        <div className="flex items-center justify-between">
                          <button className="text-emerald-600 hover:text-emerald-700 font-medium text-sm group-hover:underline transition-all">
                            Start Learning →
                          </button>
                          <div className="text-emerald-400 group-hover:text-emerald-500 transition-colors">
                            <FaGraduationCap className="text-lg" />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-emerald-100 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-600">
              Continue your medical education journey with our comprehensive topic library
            </p>
            <div className="flex justify-center space-x-6 mt-4">
              <div className="flex items-center text-emerald-600">
                <FaChartLine className="mr-2" />
                <span className="text-sm font-medium">Track Progress</span>
              </div>
              <div className="flex items-center text-emerald-600">
                <FaUserMd className="mr-2" />
                <span className="text-sm font-medium">Expert Content</span>
              </div>
              <div className="flex items-center text-emerald-600">
                <FaGraduationCap className="mr-2" />
                <span className="text-sm font-medium">Lifetime Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
