'use client';

import { useState, useEffect } from 'react';
import { 
  FaSearch, 
  FaFilter, 
  FaTimes, 
  FaSort, 
  FaSortUp, 
  FaSortDown,
  FaBookOpen,
  FaClock,
  FaUserMd,
  FaStar,
  FaChartLine
} from 'react-icons/fa';

const AdvancedSearch = ({ 
  topics, 
  onSearchResults, 
  onFilterChange,
  showAdvancedFilters = true 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [filterDuration, setFilterDuration] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showFilters, setShowFilters] = useState(showAdvancedFilters);
  const [recentSearches, setRecentSearches] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  // Get unique values for filters
  const uniqueSpecialties = [...new Set(topics.map(topic => topic.specialty))].sort();
  const uniqueDifficulties = ['Beginner', 'Intermediate', 'Advanced'];
  const durationRanges = [
    { value: 'short', label: 'Short (< 30 min)', max: 30 },
    { value: 'medium', label: 'Medium (30-60 min)', min: 30, max: 60 },
    { value: 'long', label: 'Long (> 60 min)', min: 60 }
  ];
  const ratingRanges = [
    { value: 'high', label: 'High (4.5+)', min: 4.5 },
    { value: 'medium', label: 'Medium (3.5-4.4)', min: 3.5, max: 4.4 },
    { value: 'low', label: 'Low (< 3.5)', max: 3.4 }
  ];

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('medicalSearchHistory');
    if (saved) {
      try {
        const history = JSON.parse(saved);
        setSearchHistory(history);
        setRecentSearches(history.slice(0, 5));
      } catch (error) {
        console.error('Error loading search history:', error);
      }
    }
  }, []);

  useEffect(() => {
    performSearch();
  }, [searchQuery, filterSpecialty, filterDifficulty, filterDuration, filterRating, sortBy, sortOrder]);

  const performSearch = () => {
    let filteredResults = topics.filter(topic => {
      // Search query filter
      const searchMatch = !searchQuery || 
        topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (topic.description && topic.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Specialty filter
      const specialtyMatch = filterSpecialty === 'all' || topic.specialty === filterSpecialty;
      
      // Difficulty filter
      const difficultyMatch = filterDifficulty === 'all' || topic.difficulty_level === filterDifficulty;
      
      // Duration filter
      let durationMatch = true;
      if (filterDuration !== 'all') {
        const range = durationRanges.find(r => r.value === filterDuration);
        if (range) {
          if (range.min !== undefined && range.max !== undefined) {
            durationMatch = topic.duration_minutes >= range.min && topic.duration_minutes <= range.max;
          } else if (range.max !== undefined) {
            durationMatch = topic.duration_minutes < range.max;
          } else if (range.min !== undefined) {
            durationMatch = topic.duration_minutes > range.min;
          }
        }
      }
      
      // Rating filter (if available)
      let ratingMatch = true;
      if (filterRating !== 'all' && topic.rating) {
        const range = ratingRanges.find(r => r.value === filterRating);
        if (range) {
          if (range.min !== undefined && range.max !== undefined) {
            ratingMatch = topic.rating >= range.min && topic.rating <= range.max;
          } else if (range.max !== undefined) {
            ratingMatch = topic.rating < range.max;
          } else if (range.min !== undefined) {
            ratingMatch = topic.rating > range.min;
          }
        }
      }
      
      return searchMatch && specialtyMatch && difficultyMatch && durationMatch && ratingMatch;
    });

    // Sort results
    filteredResults.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      // Handle numeric sorting
      if (sortBy === 'duration_minutes' || sortBy === 'rating') {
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

    onSearchResults(filteredResults);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    
    // Save to search history
    if (query.trim()) {
      const newHistory = [query, ...searchHistory.filter(item => item !== query)].slice(0, 10);
      setSearchHistory(newHistory);
      setRecentSearches(newHistory.slice(0, 5));
      localStorage.setItem('medicalSearchHistory', JSON.stringify(newHistory));
    }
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
    setFilterDuration('all');
    setFilterRating('all');
    setSortBy('name');
    setSortOrder('asc');
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (searchQuery) count++;
    if (filterSpecialty !== 'all') count++;
    if (filterDifficulty !== 'all') count++;
    if (filterDuration !== 'all') count++;
    if (filterRating !== 'all') count++;
    return count;
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <FaSearch className="mr-2 text-emerald-600" />
          Advanced Search & Filters
        </h3>
        <div className="flex items-center space-x-3">
          {getActiveFiltersCount() > 0 && (
            <span className="bg-emerald-100 text-emerald-800 text-xs font-medium px-2 py-1 rounded-full">
              {getActiveFiltersCount()} active
            </span>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            <FaFilter className="mr-2" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search topics by name, specialty, description, or keywords..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearch('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FaTimes />
            </button>
          )}
        </div>
        
        {/* Recent Searches */}
        {recentSearches.length > 0 && searchQuery === '' && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-sm text-gray-500">Recent:</span>
            {recentSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => handleSearch(search)}
                className="text-xs bg-gray-100 hover:bg-emerald-100 text-gray-600 hover:text-emerald-700 px-2 py-1 rounded transition-colors"
              >
                {search}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Specialty Filter */}
            <div>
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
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

            {/* Duration Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
              <select
                value={filterDuration}
                onChange={(e) => setFilterDuration(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="all">Any Duration</option>
                {durationRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
              <select
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="all">Any Rating</option>
                {ratingRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Sort By</label>
            <div className="flex flex-wrap gap-2">
              {[
                { field: 'name', label: 'Name', icon: FaBookOpen },
                { field: 'specialty', label: 'Specialty', icon: FaUserMd },
                { field: 'difficulty_level', label: 'Difficulty', icon: FaChartLine },
                { field: 'duration_minutes', label: 'Duration', icon: FaClock },
                { field: 'rating', label: 'Rating', icon: FaStar }
              ].map((sortOption) => {
                const IconComponent = sortOption.icon;
                return (
                  <button
                    key={sortOption.field}
                    onClick={() => handleSort(sortOption.field)}
                    className={`flex items-center px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${
                      sortBy === sortOption.field
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                    }`}
                  >
                    <IconComponent className="mr-2" />
                    {sortOption.label} {getSortIcon(sortOption.field)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <button
              onClick={clearFilters}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <FaTimes className="mr-2" />
              Clear All Filters
            </button>
            <div className="bg-emerald-50 rounded-lg px-4 py-2">
              <p className="text-sm text-emerald-700">
                Showing filtered results based on your criteria
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedSearch;
