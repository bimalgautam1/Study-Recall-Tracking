import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  BookOpen, CheckCircle, Clock, AlertCircle, TrendingUp, Award,
  Calendar as CalendarIcon, ChevronRight
} from 'lucide-react';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';

const COLORS = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [subjectStats, setSubjectStats] = useState([]);
  const [priorityStats, setPriorityStats] = useState([]);
  const [stateStats, setStateStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [sumRes, subjRes, prioRes, stateRes] = await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/dashboard/subjects'),
          api.get('/dashboard/priority'),
          api.get('/dashboard/review-states')
        ]);
        setSummary(sumRes.data);
        setSubjectStats(subjRes.data);
        setPriorityStats(prioRes.data);
        setStateStats(stateRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
    </div>
  );

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
       <header className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Study Dashboard</h1>
          <p className="text-gray-500 font-medium">Welcome back! Here's your mission for today.</p>
        </div>
         <div className="hidden lg:flex items-center gap-2 sm:gap-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
          <div className="px-3 py-2 text-center border-r border-gray-100">
            <p className="text-xs text-gray-400 uppercase font-bold">Today's Goal</p>
            <p className="text-sm sm:text-base font-bold text-primary-600">{summary?.dueTodayTopics || 0} Reviews</p>
          </div>
          <div className="px-3 py-2 text-center">
            <p className="text-xs text-gray-400 uppercase font-bold">Confidence</p>
            <p className="text-sm sm:text-base font-bold text-green-600">{summary?.averageConfidence || 0}/5.0</p>
          </div>
        </div>
      </header>

        {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard 
          title="Total Topics" 
          value={summary?.totalTopics} 
          icon={BookOpen} 
          color="bg-blue-500" 
          description="Across all subjects"
        />
        <StatCard 
          title="Due Today" 
          value={summary?.dueTodayTopics} 
          icon={Clock} 
          color="bg-orange-500" 
          description="Needs your attention"
          highlight={summary?.dueTodayTopics > 0}
        />
        <StatCard 
          title="Overdue" 
          value={summary?.overdueTopics} 
          icon={AlertCircle} 
          color="bg-red-500" 
          description="Catch up soon"
          highlight={summary?.overdueTopics > 0}
        />
        <StatCard 
          title="Completed" 
          value={summary?.completedTopics} 
          icon={CheckCircle} 
          color="bg-green-500" 
          description="Mastered topics"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
        {/* Subject Mastery Chart */}
        <ChartCard title="Subject Mastery" description="Completion percentage per subject">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectStats}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="subject" tick={{fill: '#64748B', fontSize: 12}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill: '#64748B', fontSize: 12}} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} 
                formatter={(value) => [`${value}%`, 'Completion']}
              />
               <Bar dataKey="completionPercentage" radius={[6, 6, 0, 0]} barSize={40}>
                 {subjectStats.map((entry, index) => (
                   <Cell key={`subject-${entry.subject}`} fill={COLORS[index % COLORS.length]} />
                 ))}
               </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

         {/* Review State Distribution */}
         <ChartCard title="Review Status" description="Distribution of topic progress">
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={stateStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="review_state"
                  >
                     {stateStats.map((entry, index) => (
                       <Cell key={`state-${entry.review_state}`} fill={COLORS[index % COLORS.length]} />
                     ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-3 mt-4">
                {stateStats.map((entry, index) => (
                  <div key={entry.review_state} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}} />
                    <span className="text-xs font-medium text-gray-600">{entry.review_state} ({entry.count})</span>
                  </div>
                ))}
              </div>
            </div>
         </ChartCard>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
        <div className="lg:col-span-2">
           <ChartCard title="Topic Distribution" description="Priority-wise count of topics">
              <ResponsiveContainer width="100%" height={250}>
                 <BarChart data={priorityStats} layout="vertical">
                   <XAxis type="number" hide />
                   <YAxis dataKey="priority" type="category" tick={{fill: '#64748B', fontSize: 12}} axisLine={false} tickLine={false} />
                   <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20}>
                      {priorityStats.map((entry, index) => (
                        <Cell key={`priority-${entry.priority}`} fill={entry.priority === 'High' ? '#ef4444' : entry.priority === 'Medium' ? '#f59e0b' : '#10b981'} />
                      ))}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </ChartCard>
         </div>
         
         <div className="glass rounded-3xl p-4 sm:p-6 border border-white flex flex-col justify-between">
           <div>
             <h3 className="text-xl font-bold text-gray-900 mb-2">Next Steps</h3>
             <p className="text-gray-500 text-sm mb-6">Suggestions based on your progress.</p>
             <div className="space-y-3">
               {summary?.overdueTopics > 0 && (
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-red-50 text-red-700 border border-red-100">
                     <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                     <div className="flex-1 min-w-0">
                       <p className="text-sm font-bold">Catch up with overdue</p>
                       <p className="text-xs opacity-80">{summary.overdueTopics} topics are waiting.</p>
                     </div>
                     <ChevronRight size={16} className="flex-shrink-0" />
                  </div>
                )}
                {summary?.dueTodayTopics > 0 && (
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-orange-50 text-orange-700 border border-orange-100">
                     <Clock size={18} className="flex-shrink-0 mt-0.5" />
                     <div className="flex-1 min-w-0">
                       <p className="text-sm font-bold">Daily Review</p>
                       <p className="text-xs opacity-80">{summary.dueTodayTopics} reviews scheduled for today.</p>
                     </div>
                     <ChevronRight size={16} className="flex-shrink-0" />
                  </div>
                )}
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-primary-50 text-primary-700 border border-primary-100">
                   <TrendingUp size={18} className="flex-shrink-0 mt-0.5" />
                   <div className="flex-1 min-w-0">
                     <p className="text-sm font-bold">Subject Focus</p>
                      <p className="text-xs opacity-80">Focus on subjects with low confidence.</p>
                   </div>
                   <ChevronRight size={16} className="flex-shrink-0" />
                </div>
            </div>
          </div>
           <button className="w-full mt-4 py-3 px-4 bg-primary-600 text-white rounded-xl font-bold shadow-lg shadow-primary-200 hover:bg-primary-700 transition-colors">
             Start Learning Session
           </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
