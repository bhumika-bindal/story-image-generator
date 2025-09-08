import React from 'react';

const StoryDisplay = ({ story }) => {
  if (!story) return null;

  const scenes = [
    { type: 'introduction', title: 'Introduction', className: 'section-introduction' },
    { type: 'conflict', title: 'Conflict', className: 'section-conflict' },
    { type: 'climax', title: 'Climax', className: 'section-climax' },
    { type: 'resolution', title: 'Resolution', className: 'section-resolution' }
  ];

  const getImageForScene = (sceneType) => {
    return story.images?.find(img => img.scene_type === sceneType);
  };

  const handleDownloadImage = async (sceneType) => {
    try {
      const response = await fetch(`http://localhost:8000/api/stories/${story.id}/images/${sceneType}/download/`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${story.id}_${sceneType}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } else {
        alert('Failed to download image');
      }
    } catch (error) {
      console.error('Error downloading image:', error);
      alert('Failed to download image');
    }
  };

  const handleDownloadAllImages = () => {
    scenes.forEach((scene, index) => {
      const image = getImageForScene(scene.type);
      if (image) {
        setTimeout(() => handleDownloadImage(scene.type), index * 500);
      }
    });
  };

  return (
    <div className="story-container">
      {/* Story Header */}
      <div className="story-header">
        <h1 className="story-title">Your Generated Story</h1>
        
        <div className="story-meta">
          <span className="meta-tag meta-genre">{story.genre}</span>
          <span className="meta-tag meta-tone">{story.tone}</span>
          <span className="meta-tag meta-audience">{story.audience}</span>
        </div>
        
        <div className="original-idea">
          <h3>Original Idea:</h3>
          <p>"{story.user_input}"</p>
        </div>

        {/* Download All Button */}
        {story.images && story.images.length > 0 && (
          <div className="download-all-container">
            <button onClick={handleDownloadAllImages} className="download-all-button">
              📥 Download All Images
            </button>
          </div>
        )}
      </div>

      {/* Story Scenes with Images */}
      <div className="story-sections">
        {scenes.map((scene, index) => {
          const storyText = story[scene.type];
          const image = getImageForScene(scene.type);

          return (
            <div key={scene.type} className="story-section">
              {/* Scene Header */}
              <div className={`section-header ${scene.className}`}>
                <h2>{index + 1}. {scene.title}</h2>
              </div>

              <div className="section-content">
                <div className="story-layout">
                  {/* Story Text */}
                  <div className="story-text">
                    <p>{storyText}</p>
                  </div>

                  {/* Generated Image */}
                  <div className="story-image-section">
                    {image && image.image_url ? (
                      <div className="image-frame">
                        <img
                          src={image.image_url}
                          alt={`${scene.title} scene`}
                          className="story-image"
                          onLoad={() => console.log(`Image loaded: ${image.image_url}`)}
                          onError={(e) => {
                            console.error('Image failed to load:', image.image_url);
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                        
                        {/* Fallback placeholder */}
                        <div className="image-placeholder" style={{display: 'none'}}>
                          <div className="placeholder-content">
                            <p>🎨 {scene.title} Image</p>
                            <small>Image generated successfully</small>
                          </div>
                        </div>
                        
                        {/* Download Button */}
                        <button 
                          onClick={() => handleDownloadImage(scene.type)}
                          className="download-image-button"
                          title="Download this image"
                        >
                          📥 Download
                        </button>
                        
                        {/* Image Info */}
                        <div className="image-info">
                          <small>Prompt: {image.prompt_used}</small>
                        </div>
                      </div>
                    ) : (
                      <div className="image-placeholder">
                        <div className="placeholder-content">
                          <p>🎨 Generating {scene.title} Image...</p>
                          <small>Image will appear here when ready</small>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Story Stats */}
      {story.images && story.images.length > 0 && (
        <div className="story-stats">
          <h3>Generation Complete!</h3>
          <p>✅ Story: 4 parts generated</p>
          <p>🎨 Images: {story.images.length} of 4 generated</p>
          <p>📅 Created: {new Date(story.created_at).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
};

export default StoryDisplay;
