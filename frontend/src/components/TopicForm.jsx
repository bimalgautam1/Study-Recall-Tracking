import React, { useState } from 'react';
import { Save, Loader } from 'lucide-react';

const TopicForm = ({ onSubmit, initialData = {} }) => {
  // Get today's date in YYYY-MM-DD format for the date input
  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    subject: initialData.subject || '',
    topic: initialData.topic || '',
    topicType: initialData.topicType || 'Theory',
    priority: initialData.priority || 'Medium',
    confidence: initialData.confidence || 3,
    learnedOn: initialData.learnedOn || getTodayDate()
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'confidence' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
     <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Subject</label>
          <input
            type="text"
            name="subject"
            required
             className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white/50"
             placeholder="e.g. Mathematics"
            value={formData.subject}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Topic Name</label>
          <input
            type="text"
            name="topic"
            required
             className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white/50"
             placeholder="e.g. Calculus Derivatives"
            value={formData.topic}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Type</label>
          <select
            name="topicType"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white/50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={formData.topicType}
            onChange={handleChange}
          >
            <option value="Theory">Theory</option>
            <option value="Code">Code</option>
            <option value="Theory + Code">Theory + Code</option>
            <option value="Formula">Formula</option>
            <option value="Diagram">Diagram</option>
            <option value="Past Question">Past Question</option>
            <option value="Lab">Lab</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Priority</label>
            <select
            name="priority"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white/50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Confidence</label>
            <select
            name="confidence"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white/50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={formData.confidence}
            onChange={handleChange}
          >
            <option value={1}>1 - Very Low</option>
            <option value={2}>2 - Low</option>
            <option value={3}>3 - Medium</option>
            <option value={4}>4 - High</option>
            <option value={5}>5 - Very High</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Learned On</label>
            <input
            type="date"
            name="learnedOn"
            required
            className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white/50"
            value={formData.learnedOn}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-8 py-3 bg-primary-600 text-white rounded-xl font-bold shadow-lg shadow-primary-200 hover:bg-primary-700 transition-all disabled:opacity-70 hover:scale-105 active:scale-95"
        >
          {isSubmitting ? <Loader className="animate-spin" size={20} /> : <Save size={20} />}
          {isSubmitting ? 'Saving...' : 'Save Topic'}
        </button>
      </div>
    </form>
  );
};

export default TopicForm;
