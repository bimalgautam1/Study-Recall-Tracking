import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { formatDate, getReviewBadgeColor, getPriorityBadgeColor, getConfidenceBadgeColor } from '../utils/reviewUtils';
import { Search, Filter, ArrowUpDown, MoreVertical, Edit2, Trash2, CheckCircle, ExternalLink, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const TopicTracker = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    subject: '',
    priority: '',
    status: '',
    reviewState: ''
  });
  const [sortBy, setSortBy] = useState('nextReview');
  const [order, setOrder] = useState('ASC');

  const fetchTopics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/topics', { params: { ...filters, sortBy, order } });
      setTopics(res.data);
    } catch (error) {
      console.error('Error fetching topics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, [filters, sortBy, order]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setOrder('ASC');
    }
  };

  const markDone = async (id, currentNextReview) => {
    // Determine which field to update
    // We can infer this from the topic record or just use the backend markDone route
    // The backend route needs the field name: d1Done, d3Done, etc.
    // Let's find the topic in our state
    const topic = topics.find(t => t.id === id);
    const dues = ['d1Due', 'd3Due', 'd7Due', 'd14Due', 'd30Due'];
    const dones = ['d1Done', 'd3Done', 'd7Done', 'd14Done', 'd30Done'];
    
    // Find the current pending review
    let reviewField = '';
    for(let i=0; i<dues.length; i++) {
        if (!topic[dones[i]]) {
            reviewField = dones[i];
            break;
        }
    }

    if (!reviewField) return;

    try {
      await api.patch(`/topics/${id}/review`, {
        review: reviewField,
        doneDate: new Date().toISOString().split('T')[0]
      });
      fetchTopics(); // Refresh
    } catch (error) {
      alert('Error updating review status: ' + error.message);
    }
  };

  const deleteTopic = async (id) => {
    if (window.confirm('Are you sure you want to delete this topic?')) {
      try {
        await api.delete(`/topics/${id}`);
        fetchTopics();
      } catch (error) {
        alert('Error deleting topic: ' + error.message);
      }
    }
  };

  return (
    <div className="p-8 space-y-8 min-h-screen animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Topic Tracker</h1>
          <p className="text-gray-500 font-medium">Manage and monitor your spaced repetition progress.</p>
        </div>
        <Link 
          to="/topics/add" 
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-primary-200 hover:bg-primary-700 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          Add New Topic
        </Link>
      </header>

       {/* Filters */}
      <div className="glass rounded-3xl p-4 sm:p-6 border border-white shadow-sm flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Search Topic</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              name="search"
              placeholder="Filter topics..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filters.search}
              onChange={handleFilterChange}
            />
          </div>
        </div>
        
        <div className="w-40">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Priority</label>
          <select 
            name="priority"
            className="w-full px-4 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none"
            value={filters.priority}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="w-40">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">State</label>
          <select 
            name="reviewState"
            className="w-full px-4 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none"
            value={filters.reviewState}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="Overdue">Overdue</option>
            <option value="Due Today">Due Today</option>
            <option value="Due Soon">Due Soon</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

        {/* Table */}
        <div className="glass rounded-3xl border border-white shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px] lg:min-w-0">
             <thead>
               <tr className="bg-gray-50/50 border-b border-gray-100">
                 <th className="px-4 py-4 text-xs font-black text-gray-400 uppercase tracking-wider lg:px-6">
                   <button onClick={() => toggleSort('subject')} className="flex items-center gap-1 hover:text-primary-600 transition-colors">
                     Subject <ArrowUpDown size={14} />
                   </button>
                 </th>
                 <th className="px-4 py-4 text-xs font-black text-gray-400 uppercase tracking-wider lg:px-6">Topic</th>
                 <th className="px-3 py-4 text-xs font-black text-gray-400 uppercase tracking-wider lg:px-6 hidden sm:table-cell">Type</th>
                 <th className="px-3 py-4 text-xs font-black text-gray-400 uppercase tracking-wider lg:px-6">Priority</th>
                 <th className="px-2 py-4 text-xs font-black text-gray-400 uppercase tracking-wider text-center hidden md:table-cell lg:px-6">Confidence</th>
                 <th className="px-3 py-4 text-xs font-black text-gray-400 uppercase tracking-wider lg:px-6">
                   <button onClick={() => toggleSort('nextReview')} className="flex items-center gap-1 hover:text-primary-600 transition-colors text-primary-600">
                     Next Review <ArrowUpDown size={14} />
                   </button>
                 </th>
                 <th className="px-2 py-4 text-xs font-black text-gray-400 uppercase tracking-wider text-center hidden md:table-cell lg:px-6">Progress</th>
                 <th className="px-2 py-4 text-xs font-black text-gray-400 uppercase tracking-wider hidden sm:table-cell lg:px-6">Status</th>
                 <th className="px-2 py-4 text-xs font-black text-gray-400 uppercase tracking-wider lg:px-6">Actions</th>
               </tr>
             </thead>
              <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan="9" className="px-6 py-8"><div className="h-4 bg-gray-100 rounded-full w-full"></div></td>
                  </tr>
                ))
               ) : topics.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-12 text-center text-gray-500 font-medium">
                      No topics found matching your criteria.
                    </td>
                  </tr>
               ) : topics.map((topic) => (
                 <tr key={topic.id} className="hover:bg-primary-50/30 transition-colors group">
                   <td className="px-4 py-3 lg:px-6 lg:py-4">
                     <span className="font-bold text-gray-700">{topic.subject}</span>
                   </td>
                   <td className="px-4 py-3 lg:px-6 lg:py-4">
                     <div className="flex flex-col">
                       <span className="font-bold text-gray-900">{topic.topic}</span>
                       <span className="text-xs text-gray-400">Learned {formatDate(topic.learnedOn)}</span>
                     </div>
                   </td>
                   <td className="px-3 py-3 lg:px-6 lg:py-4 hidden sm:table-cell">
                     <span className="text-xs font-semibold px-2 py-1 bg-gray-100 rounded-lg text-gray-500">{topic.topicType}</span>
                   </td>
                   <td className="px-3 py-3 lg:px-6 lg:py-4">
                     <span className={`text-xs font-bold px-2 lg:px-3 py-1 rounded-full border ${getPriorityBadgeColor(topic.priority)}`}>
                       {topic.priority}
                     </span>
                   </td>
                   <td className="px-2 py-3 lg:px-6 lg:py-4 hidden md:table-cell">
                     <span className={`text-xs font-bold px-2 py-1 rounded-full border ${getConfidenceBadgeColor(topic.confidence)}`}>
                       {topic.confidence}/5
                     </span>
                   </td>
                   <td className="px-3 py-3 lg:px-6 lg:py-4">
                     <span className={`text-sm font-bold px-2 lg:px-3 py-1 rounded-full border ${getReviewBadgeColor(topic.reviewState)}`}>
                       {topic.reviewState === 'Completed' ? 'Mastered' : formatDate(topic.nextReview)}
                     </span>
                   </td>
                   <td className="px-2 py-3 lg:px-6 lg:py-4 hidden md:table-cell">
                     <div className="flex items-center justify-center gap-1">
                        <div className="w-14 h-2 bg-gray-100 rounded-full overflow-hidden">
                           <div className="h-full bg-green-500 rounded-full" style={{width: `${(topic.reviewsDone/5)*100}%`}}></div>
                        </div>
                        <span className="text-xs font-bold text-gray-400 hidden sm:inline">{topic.reviewsDone}/5</span>
                     </div>
                   </td>
                   <td className="px-2 py-3 lg:px-6 lg:py-4 hidden sm:table-cell">
                      <span className={`text-xs font-bold ${topic.status === 'Completed' ? 'text-green-600' : 'text-primary-600'}`}>
                        {topic.status}
                      </span>
                   </td>
                    <td className="px-2 py-3 lg:px-6 lg:py-4">
                      <div className="flex justify-end gap-1">
                        {topic.reviewState !== 'Completed' && (
                          <button 
                            onClick={() => markDone(topic.id, topic.nextReview)}
                            className="p-1.5 lg:p-2 text-green-600 hover:bg-green-50 rounded-xl transition-colors" title="Mark Next Review Done"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        <Link 
                          to={`/topics/${topic.id}/edit`}
                          className="p-1.5 lg:p-2 text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
                        >
                          <Edit2 size={16} />
                        </Link>
                        <button 
                           onClick={() => deleteTopic(topic.id)}
                           className="p-1.5 lg:p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                 </tr>
               ))}
             </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TopicTracker;
