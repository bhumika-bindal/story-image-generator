import React, { useState } from 'react';
import StoryForm from './components/StoryForm';
import StoryDisplay from './components/StoryDisplay';
import { storyAPI } from './services/api';
import './App.css';

function App() {
  const [currentStory, setCurrentStory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleStoryCreate = async (storyData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await storyAPI.createStory(storyData);
      setCurrentStory(response.data);
    } catch (error) {
      console.error('Error creating story:', error);
      setError('Failed to create story. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToForm = () => {
    setCurrentStory(null);
    setError(null);
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Creating your story... This may take a moment.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error-container">
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={handleBackToForm} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (currentStory) {
    return (
      <div className="app">
        <div className="back-button-container">
          <button onClick={handleBackToForm} className="back-button">
            ← Create New Story
          </button>
        </div>
        <StoryDisplay story={currentStory} />
      </div>
    );
  }

  return (
    <div className="app">
      <StoryForm onStoryCreate={handleStoryCreate} loading={loading} />
    </div>
  );
}

export default App;
