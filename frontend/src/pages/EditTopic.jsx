import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import TopicForm from '../components/TopicForm';
import { ArrowLeft } from 'lucide-react';

const EditTopic = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch the topic data when the component mounts
  useEffect(() => {
    const fetchTopic = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/topics/${id}`);
        setInitialData(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching topic:', err);
        setError('Failed to load topic. It may have been deleted.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTopic();
    }
  }, [id]);

  const handleSubmit = async (formData) => {
    try {
      await api.put(`/topics/${id}`, formData);
      navigate('/topics');
    } catch (error) {
      console.error('Error updating topic:', error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-4xl mx-auto animate-in fade-in">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-gray-500 hover:text-primary-600 font-bold mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Tracker
        </button>
        <div className="glass rounded-3xl p-8 border border-white shadow-xl flex items-center justify-center min-h-[300px]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium">Loading topic details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-4xl mx-auto animate-in fade-in">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-gray-500 hover:text-primary-600 font-bold mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Tracker
        </button>
        <div className="glass rounded-3xl p-8 border border-white shadow-xl">
          <div className="text-center py-8">
            <div className="text-red-500 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Topic Not Found</h2>
            <p className="text-gray-500">{error}</p>
          </div>
        </div>
      </div>
    );
  }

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
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Edit Topic</h1>
        <p className="text-gray-500 font-medium">Update the details for this topic.</p>
      </header>

      <div className="glass rounded-3xl p-8 border border-white shadow-xl">
        <TopicForm onSubmit={handleSubmit} initialData={initialData} />
      </div>
    </div>
  );
};

export default EditTopic;
