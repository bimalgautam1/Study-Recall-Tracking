import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import TopicForm from '../components/TopicForm';
import { ArrowLeft } from 'lucide-react';

const AddTopic = () => {
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    try {
      await api.post('/topics', formData);
      navigate('/topics');
    } catch (error) {
      console.error('Error creating topic:', error);
      throw error;
    }
  };

  return (
     <div className="p-4 sm:p-8 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-gray-500 hover:text-primary-600 font-bold mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        Back to Tracker
      </button>

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Add New Topic</h1>
        <p className="text-gray-500 font-medium">Start tracking a new subject for your exam prep.</p>
      </header>

      <div className="glass rounded-3xl p-8 border border-white shadow-xl">
        <TopicForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default AddTopic;
