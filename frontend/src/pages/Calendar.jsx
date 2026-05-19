import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, parseISO, getDay, isToday, addDays, differenceInDays, startOfDay, isBefore } from 'date-fns';
import { Calendar as CalendarIcon, BookOpen, Clock, CheckCircle, Loader2, CalendarRange } from 'lucide-react';

const Calendar = () => {
  const [calendarData, setCalendarData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateRangeError, setDateRangeError] = useState('');
  const [setup, setSetup] = useState(null);

  // Fetch current setup from backend
  const fetchSetup = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/setup');
      setSetup(response.data);
      return response.data;
    } catch (err) {
      console.error('Failed to fetch setup:', err);
      return null;
    }
  };

   // Fetch calendar data
   const fetchCalendar = async (start, end) => {
     setLoading(true);
     setError(null);
     setDateRangeError('');
     try {
       const params = {};
       if (start && end) {
         params.startDate = start;
         params.endDate = end;
       }

       const response = await axios.get('http://localhost:5000/api/calendar/sixty-day-view', { params });
       setCalendarData(response.data);
       setLoading(false);
     } catch (err) {
       const message = err.response?.data?.message || 'Failed to fetch calendar data';
       setError(message);
       setLoading(false);
       console.error(err);
     }
   };

  // Initial load on mount
  useEffect(() => {
    const initialize = async () => {
      const setupData = await fetchSetup();
      if (setupData) {
        setStartDate(setupData.startDate || '');
        setEndDate(setupData.endDate || '');
      }
      // Fetch calendar with saved dates (or default)
      await fetchCalendar(setupData?.startDate, setupData?.endDate);
    };
    initialize();
  }, []);

  const handleApplyDateRange = async () => {
    if (!startDate || !endDate) {
      setDateRangeError('Please select both start and end dates.');
      return;
    }

    const start = startOfDay(parseISO(startDate));
    const end = startOfDay(parseISO(endDate));
    const today = startOfDay(new Date());

    if (isBefore(end, start)) {
      setDateRangeError('End date cannot be before start date.');
      return;
    }

    setDateRangeError('');

    // Save to backend
    try {
      await axios.put('http://localhost:5000/api/setup', {
        startDate,
        endDate
      });
      // Update local state
      setStartDate(startDate);
      setEndDate(endDate);
      // Refresh calendar
      await fetchCalendar(startDate, endDate);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to save date range';
      setDateRangeError(message);
      console.error(err);
    }
  };

  const handleResetToDefault = async () => {
    // Reset to default in backend (remove custom dates)
    try {
      await axios.put('http://localhost:5000/api/setup', {
        startDate: null,
        endDate: null
      });
      setStartDate('');
      setEndDate('');
      // Fetch default calendar
      await fetchCalendar(null, null);
    } catch (err) {
      setError('Failed to reset date range');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-12 w-12 text-primary-600 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">Loading Calendar...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl">
          {error}
        </div>
      </div>
    );
  }

  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get date range info for display
  const getDateRangeInfo = () => {
    if (calendarData.length === 0) return { start: null, end: null, days: 0 };
    const start = parseISO(calendarData[0].date);
    const end = parseISO(calendarData[calendarData.length - 1].date);
    const days = differenceInDays(end, start) + 1;
    return { start, end, days };
  };

  const { start: rangeStart, end: rangeEnd, days: rangeDays } = getDateRangeInfo();

  // Calculate padding for the first day
  const firstDay = calendarData.length > 0 ? parseISO(calendarData[0].date) : new Date();
  const startOffset = getDay(firstDay);

  // Group into grid cells
  const gridCells = Array(startOffset).fill(null).concat(calendarData);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
        <div className="p-3 bg-primary-100 text-primary-600 rounded-2xl">
          <CalendarIcon className="h-8 w-8" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            60-Day Review Calendar
          </h1>
          <p className="text-gray-500 font-medium">Track your upcoming spaced repetition reviews</p>
        </div>
      </div>

      {/* Date Range Controls */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-gray-100 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <CalendarRange className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-bold text-gray-800">Date Range</h2>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-800"
            />
          </div>

          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-800"
            />
          </div>

           <div className="flex gap-2">
             <button
               onClick={handleApplyDateRange}
               disabled={!startDate || !endDate}
               className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:text-gray-700 disabled:cursor-not-allowed disabled:opacity-100 transition-colors"
             >
               Apply
             </button>
             <button
               onClick={handleResetToDefault}
               className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
             >
               Reset
             </button>
           </div>
        </div>

        {dateRangeError && (
          <div className="mt-3 text-sm text-red-600 bg-red-50 px-4 py-2.5 rounded-xl border border-red-200">
            {dateRangeError}
          </div>
        )}

        {rangeStart && rangeEnd && (
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
            <CalendarRange className="h-4 w-4" />
            <span>
              Showing <strong>{rangeDays} days</strong> from {format(rangeStart, 'MMM d, yyyy')} to {format(rangeEnd, 'MMM d, yyyy')}
            </span>
          </div>
        )}
      </div>

       <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="grid grid-cols-7 gap-2 sm:gap-4 mb-4">
            {WEEKDAYS.map(day => (
              <div key={day} className="text-center font-bold text-gray-400 text-xs sm:text-sm tracking-wider uppercase">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2 sm:gap-3">
            {gridCells.map((cell, index) => {
              if (!cell) {
                return <div key={`empty-${index}`} className="opacity-0" />;
              }

              const dateObj = parseISO(cell.date);
              const isCurrentDay = isToday(dateObj);
              const isSelected = selectedDay?.date === cell.date;

              const hasLearned = cell.learnedTopics.length > 0;
              const hasDue = cell.reviewsDue.length > 0;
              const hasCompleted = cell.reviewsCompleted.length > 0;

              return (
                   <div
                  key={cell.date}
                  onClick={() => setSelectedDay(cell)}
                  className={`
                    relative flex flex-col h-24 sm:h-28 p-1 sm:p-2 rounded-xl sm:rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden
                    ${isCurrentDay ? 'border-primary-400 bg-primary-50 shadow-md' : 'border-gray-100 bg-white hover:border-primary-200 hover:shadow-sm'}
                    ${isSelected ? 'ring-2 ring-primary-500 border-transparent scale-[1.02]' : ''}
                  `}
                >
                  <div className="flex justify-between items-start mb-1">
                      <span className={`text-xs sm:text-sm font-semibold ${isCurrentDay ? 'text-primary-700 bg-primary-200/50 px-1.5 py-0.5 rounded-full' : 'text-gray-600'}`}>
                       {format(dateObj, 'd')}
                     </span>
                     <span className="text-[10px] sm:text-xs text-gray-400 font-medium uppercase">{format(dateObj, 'MMM')}</span>
                   </div>

                  <div className="flex-1 space-y-1 overflow-hidden">
                    {hasDue && (
                      <div className="flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-lg">
                        <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" />
                         <span className="truncate">{cell.reviewsDue.length} Due</span>
                      </div>
                    )}
                    {hasLearned && (
                      <div className="flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-lg">
                        <BookOpen className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" />
                        <span className="truncate">{cell.learnedTopics.length} New</span>
                      </div>
                    )}
                    {hasCompleted && (
                      <div className="flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-lg">
                        <CheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" />
                        <span className="truncate">{cell.reviewsCompleted.length} Done</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar Details */}
         <div className="w-full lg:w-[350px]">
          <div className="sticky top-8 bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-gray-100 min-h-[300px]">
            {selectedDay ? (
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3 pb-4 border-b border-gray-100">
                  <CalendarIcon className="text-primary-500" />
                  {format(parseISO(selectedDay.date), 'EEEE, MMMM do')}
                </h3>

                <div className="space-y-6">
                  {selectedDay.reviewsDue.length > 0 && (
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-bold text-orange-600 mb-3 uppercase tracking-wider">
                        <Clock className="w-4 h-4" /> Reviews Due
                      </h4>
                      <ul className="space-y-2">
                        {selectedDay.reviewsDue.map(t => (
                          <li key={t.id} className="text-sm bg-orange-50/50 p-3 rounded-xl border border-orange-100/50 text-gray-700 font-medium">
                            {t.subject} - {t.topic}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedDay.learnedTopics.length > 0 && (
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-bold text-blue-600 mb-3 uppercase tracking-wider">
                        <BookOpen className="w-4 h-4" /> Learned Today
                      </h4>
                      <ul className="space-y-2">
                        {selectedDay.learnedTopics.map(t => (
                          <li key={t.id} className="text-sm bg-blue-50/50 p-3 rounded-xl border border-blue-100/50 text-gray-700 font-medium">
                            {t.subject} - {t.topic}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedDay.reviewsCompleted.length > 0 && (
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-bold text-green-600 mb-3 uppercase tracking-wider">
                        <CheckCircle className="w-4 h-4" /> Completed
                      </h4>
                      <ul className="space-y-2">
                        {selectedDay.reviewsCompleted.map(t => (
                          <li key={t.id} className="text-sm bg-green-50/50 p-3 rounded-xl border border-green-100/50 text-gray-700 font-medium">
                            {t.subject} - {t.topic}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedDay.reviewsDue.length === 0 && selectedDay.learnedTopics.length === 0 && selectedDay.reviewsCompleted.length === 0 && (
                    <div className="text-center py-12">
                       <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                         <CalendarIcon className="text-gray-300 w-10 h-10" />
                       </div>
                       <p className="text-gray-500 font-medium">No activities for this day.</p>
                       <p className="text-sm text-gray-400 mt-1">Enjoy your free time!</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mb-6">
                  <CalendarIcon className="text-primary-300 w-12 h-12" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">No Date Selected</h3>
                <p className="text-gray-500 font-medium max-w-[200px]">Click on any day in the calendar to see detailed activities.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
