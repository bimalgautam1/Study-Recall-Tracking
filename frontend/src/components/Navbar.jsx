import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ListTodo, Calendar, Settings, PlusCircle, Brain } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Topics', path: '/topics', icon: ListTodo },
    { name: 'Add Topic', path: '/topics/add', icon: PlusCircle },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'Settings', path: '/setup', icon: Settings },
  ];

  return (
     <nav className="fixed left-0 top-0 h-screen w-64 min-w-0 glass border-r border-gray-200 z-50 p-4 hidden md:block">
      <div className="flex items-center gap-2 mb-8 px-4">
        <Brain className="text-primary-600 h-8 w-8" />
        <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
          RecallTracker
        </span>
      </div>

      <div className="space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              isActive(item.path)
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-200'
                : 'text-gray-600 hover:bg-white hover:text-primary-600'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </div>

      <div className="absolute bottom-8 left-4 right-4">
        <div className="p-4 rounded-2xl bg-primary-50 border border-primary-100">
          <p className="text-xs text-primary-600 font-semibold uppercase tracking-wider mb-1">Status</p>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium text-gray-700">Syncing with Supabase</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
