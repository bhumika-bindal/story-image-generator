import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const storyAPI = {
  // Get story options (genres, tones, audiences)
  getStoryOptions: () => api.get('/story-options/'),
  
  // Create a new story
  createStory: (storyData) => api.post('/stories/create/', storyData),
  
  // Get all stories
  getStories: () => api.get('/stories/'),
  
  // Get specific story
  getStory: (storyId) => api.get(`/stories/${storyId}/`),
  
  // Download image
  downloadImage: (storyId, sceneType) => {
    return api.get(`/stories/${storyId}/images/${sceneType}/download/`, {
      responseType: 'blob'
    });
  }
};

// Helper function to convert Django story to card format
export const convertStoryToPages = (story) => {
  const scenes = [
    { type: 'introduction', title: 'Beginning' },
    { type: 'conflict', title: 'Challenge' },
    { type: 'climax', title: 'Climax' },
    { type: 'resolution', title: 'Ending' }
  ];

  return scenes.map((scene, index) => {
    const image = story.images?.find(img => img.scene_type === scene.type);
    return {
      id: index + 1,
      title: `${scene.title}`,
      excerpt: story[scene.type]?.substring(0, 80) + "...",
      img: image?.image_url || "/placeholder-illustration-1.png",
      fullText: story[scene.type],
      sceneType: scene.type,
      storyId: story.id
    };
  });
};

export default api;
