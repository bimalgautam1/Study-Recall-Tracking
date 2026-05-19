import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import TopicTracker from './pages/TopicTracker';
import AddTopic from './pages/AddTopic';
import EditTopic from './pages/EditTopic';
import './App.css';

import Calendar from './pages/Calendar';
import Setup from './pages/Setup';

function App() {
  return (
    <Router>
      <div className="flex relative bg-gray-50/50 min-h-screen">
        <Navbar />
        <main className="flex-1 md:ml-64 w-full">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/topics" element={<TopicTracker />} />
            <Route path="/topics/add" element={<AddTopic />} />
            <Route path="/topics/:id/edit" element={<EditTopic />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/setup" element={<Setup />} />
          </Routes>
        </main>

      </div>
    </Router>
  );
}

export default App;
