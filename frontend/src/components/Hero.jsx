import React, { useState, useRef, useEffect } from "react";
import Card from "./Card.jsx";
import SettingsPanel from "./SettingsPanel.jsx";
import { storyAPI } from "../services/storyAPI.js";
import "./Hero.css";

export default function Hero({ onGenerate, pages = [], storyText = "", setStoryText, loading = false, currentStory, stories = [] }) {
  const [input, setInput] = useState("");
  const [settings, setSettings] = useState({
    genre: "fantasy",
    tone: "lighthearted",
    audience: "adults"
  });
  const [showSettings, setShowSettings] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const inputRef = useRef(null);
  const [startIndex, setStartIndex] = useState(0);
  const visibleCount = 6;
  const [activeId, setActiveId] = useState(null);
  const [selectedPage, setSelectedPage] = useState(null);

  const isLoading = loading || localLoading;

  useEffect(() => {
    setStartIndex(0);
    setActiveId(null);
  }, [pages]);

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    generateStory();
  };

  const generateStory = async () => {
    const sentence = input.trim();
    if (!sentence) {
      inputRef.current?.focus();
      return;
    }

    setLocalLoading(true);
    try {
      // Call your Django backend through the parent component
      await onGenerate(sentence, settings);
      setInput("");
    } catch (error) {
      console.error('Error generating story:', error);
    } finally {
      setLocalLoading(false);
    }
  };

  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings);
  };

  const toggleSettings = () => {
    setShowSettings(!showSettings);
  };

  const length = pages?.length || 0;
  
  const prev = () => {
    if (length === 0) return;
    setStartIndex((s) => (s - 1 + length) % length);
  };

  const next = () => {
    if (length === 0) return;
    setStartIndex((s) => (s + 1) % length);
  };

  const visibleItems = [];
  for (let i = 0; i < visibleCount; i++) {
    if (length === 0) visibleItems.push(null);
    else visibleItems.push(pages[(startIndex + i) % length]);
  }

  const handleCardClick = (page) => {
    if (!page) return;
    setActiveId(page.id);
    setSelectedPage(page);
    if (setStoryText) setStoryText(page.fullText || page.excerpt || "");
  };

  const handleDownloadImage = async (page) => {
    if (!page.storyId || !page.sceneType) return;
    
    try {
      const response = await storyAPI.downloadImage(page.storyId, page.sceneType);
      const blob = new Blob([response.data], { type: 'image/png' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${page.storyId}_${page.sceneType}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
      alert('Failed to download image');
    }
  };

  const handleDownloadAllImages = async () => {
    if (!currentStory) return;
    
    for (const page of pages) {
      if (page.storyId && page.sceneType) {
        try {
          await handleDownloadImage(page);
          await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between downloads
        } catch (error) {
          console.error('Error downloading image:', error);
        }
      }
    }
  };

  return (
    <section className="hero-section" aria-label="Hero storybook">
      {/* Full screen video background */}
      <div className="fullscreen-video-container">
        <video 
          className="fullscreen-video" 
          autoPlay 
          muted 
          loop 
          playsInline
          poster="/bgv-poster.jpg"
        >
          <source src="/bgv.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        
        <div className="video-overlay"></div>
        <div className="grid"></div>
      </div>

      {/* Tagline */}
      <div className="tagline">
        <p className="tagline-text">
          <span className="tagline-highlight">Turn your words</span> into <span className="tagline-highlight">illustrated worlds</span>
        </p>
      </div>

      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <h1 className="site-title">STORY SPARK</h1>
        </div>
      </header>

      {/* Input section */}
      <div className="input-section">
        <div id="poda">
          <div id="main">
            <label htmlFor="story-input" className="visually-hidden">Start your story</label>
            <input
              id="story-input"
              ref={inputRef}
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter your story idea..."
              aria-label="Type a sentence to begin your adventure"
              autoComplete="off"
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
              disabled={isLoading}
            />
            
            <div id="input-mask"></div>
            <div id="pink-mask"></div>
            
            <div id="search-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#C0B9C0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            
            <div className="filterBorder"></div>
            <button 
              id="filter-icon"
              onClick={toggleSettings}
              aria-label="Story settings"
              disabled={isLoading}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2.66675H2L6.66667 8.04408V12.6667L9.33333 14.0001V8.04408L14 2.66675Z" stroke="#C0B9C0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            
            <div className="white"></div>
            <div className="border"></div>
            <div className="darkBorderBg"></div>
            <div className="glow"></div>
          </div>
        </div>

        {/* Generate Story Button */}
        <button
          className="generate-story-btn"
          onClick={generateStory}
          disabled={isLoading}
          aria-label="Generate Story"
        >
          {isLoading ? (
            <div className="loading-spinner"></div>
          ) : (
            'Generate Story'
          )}
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <SettingsPanel 
          settings={settings} 
          onChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Export buttons */}
      {pages.length > 0 && (
        <div className="export-buttons">
          <button className="export-btn" onClick={handleDownloadAllImages}>
            Download All Images
          </button>
          <button className="export-btn" onClick={() => {
            if (selectedPage) handleDownloadImage(selectedPage);
          }}>
            Download Selected Image
          </button>
          <button className="export-btn" onClick={() => {
            if (currentStory) {
              const storyText = `${currentStory.introduction}\n\n${currentStory.conflict}\n\n${currentStory.climax}\n\n${currentStory.resolution}`;
              const blob = new Blob([storyText], { type: 'text/plain' });
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `story_${currentStory.id}.txt`;
              link.click();
              window.URL.revokeObjectURL(url);
            }
          }}>
            Export Story Text
          </button>
        </div>
      )}

      {/* Story Display Section */}
      {selectedPage && (
        <div className="story-display-section">
          <div className="story-content">
            <h3 className="story-section-title">{selectedPage.title}</h3>
            <div className="story-layout">
              <div className="story-text">
                <p>{selectedPage.fullText}</p>
              </div>
              {selectedPage.img && selectedPage.img !== "/placeholder-illustration-1.png" && selectedPage.img !== "/placeholder-illustration-2.png" && (
                <div className="story-image-container">
                  <img 
                    src={selectedPage.img} 
                    alt={selectedPage.title}
                    className="story-image-large"
                  />
                  <button 
                    onClick={() => handleDownloadImage(selectedPage)}
                    className="download-image-btn"
                  >
                    Download Image
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cards carousel */}
      {pages.length > 0 && (
        <div className="cards-carousel" aria-label="Story cards carousel">
          <div className="carousel-controls">
            <button className="carousel-arrow left" onClick={prev} aria-label="Previous cards">◀</button>
          </div>
          <div className="cards-track">
            {visibleItems.map((p, idx) => (
              <div key={p ? p.id : idx} className="card-slot">
                <Card
                  page={p}
                  isActive={p?.id === activeId}
                  onClick={() => p && handleCardClick(p)}
                />
              </div>
            ))}
          </div>
          <div className="carousel-controls">
            <button className="carousel-arrow right" onClick={next} aria-label="Next cards">▶</button>
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="loading-spinner-large"></div>
            <p>Generating your story and illustrations...</p>
            <p className="loading-subtext">This may take a few moments</p>
          </div>
        </div>
      )}
    </section>
  );
}
