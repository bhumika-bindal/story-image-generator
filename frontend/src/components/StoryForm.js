import React, { useState, useEffect } from 'react';
import { storyAPI } from '../services/api';

const StoryForm = ({ onStoryCreate, loading }) => {
  const [formData, setFormData] = useState({
    user_input: '',
    genre: 'fantasy',
    tone: 'lighthearted',
    audience: 'adults'
  });
  
  const [options, setOptions] = useState({
    genres: [],
    tones: [],
    audiences: []
  });

  useEffect(() => {
    fetchStoryOptions();
  }, []);

  const fetchStoryOptions = async () => {
    try {
      const response = await storyAPI.getStoryOptions();
      setOptions(response.data);
    } catch (error) {
      console.error('Error fetching story options:', error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.user_input.trim().length < 10) {
      alert('Please provide a story idea of at least 10 characters.');
      return;
    }
    onStoryCreate(formData);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h1 className="form-title">AI Story Generator</h1>
        <p className="form-subtitle">Transform your ideas into illustrated stories with AI</p>
      </div>

      <form onSubmit={handleSubmit} className="story-form">
        <div className="form-group">
          <label className="form-label">Your Story Idea</label>
          <textarea
            name="user_input"
            value={formData.user_input}
            onChange={handleInputChange}
            placeholder="e.g., A young girl finds a secret door in her grandmother's attic..."
            className="form-textarea"
            rows="4"
            required
            disabled={loading}
          />
          <p className="form-help">Minimum 10 characters. Be creative!</p>
        </div>

        <div className="form-group">
          <label className="form-label">Genre</label>
          <select
            name="genre"
            value={formData.genre}
            onChange={handleInputChange}
            className="form-select"
            disabled={loading}
          >
            {options.genres.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Tone</label>
          <select
            name="tone"
            value={formData.tone}
            onChange={handleInputChange}
            className="form-select"
            disabled={loading}
          >
            {options.tones.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Target Audience</label>
          <select
            name="audience"
            value={formData.audience}
            onChange={handleInputChange}
            className="form-select"
            disabled={loading}
          >
            {options.audiences.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading || formData.user_input.trim().length < 10}
          className="submit-button"
        >
          {loading ? 'Creating Your Story...' : 'Generate Story'}
        </button>
      </form>
    </div>
  );
};

export default StoryForm;
