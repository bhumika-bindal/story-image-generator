import React, { useState, useEffect } from "react";
import Hero from "./components/Hero.jsx";
import TaglineBar from "./components/TaglineBar.jsx";
import { storyAPI, convertStoryToPages } from "./services/storyAPI.js";
import "./App.css";

export default function App() {
  const [storyText, setStoryText] = useState("");
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentStory, setCurrentStory] = useState(null);
  const [stories, setStories] = useState([]);

  // Load existing stories on app start
  useEffect(() => {
    loadExistingStories();
  }, []);

  const loadExistingStories = async () => {
    try {
      const response = await storyAPI.getStories();
      setStories(response.data);
      
      // Show the most recent story if available
      if (response.data.length > 0) {
        const latestStory = response.data[0];
        setCurrentStory(latestStory);
        setPages(convertStoryToPages(latestStory));
        setStoryText(`Generated story: "${latestStory.user_input}"`);
      }
    } catch (error) {
      console.error('Error loading stories:', error);
    }
  };

  const handleGenerate = async (sentence, options = {}) => {
    setLoading(true);
    setStoryText("Creating your magical story...");
    setPages([]); // Clear existing pages

    try {
      // Prepare story data
      const storyData = {
        user_input: sentence,
        genre: options.genre || 'fantasy',
        tone: options.tone || 'lighthearted',
        audience: options.audience || 'adults'
      };

      // Generate story via Django API
      const response = await storyAPI.createStory(storyData);
      const newStory = response.data;

      // Convert to page format for the card carousel
      const newPages = convertStoryToPages(newStory);
      
      setCurrentStory(newStory);
      setPages(newPages);
      setStoryText(`Once upon a time, ${sentence} — and a magical adventure unfurled.`);
      
      // Add to stories list
      setStories(prev => [newStory, ...prev]);

    } catch (error) {
      console.error('Error generating story:', error);
      setStoryText("Sorry, there was an error creating your story. Please try again.");
      setPages([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-root">
      <TaglineBar />
      <div className="page-container">
        <Hero
          onGenerate={handleGenerate}
          pages={pages}
          storyText={storyText}
          setStoryText={setStoryText}
          loading={loading}
          currentStory={currentStory}
          stories={stories}
        />
      </div>
    </div>
  );
}
