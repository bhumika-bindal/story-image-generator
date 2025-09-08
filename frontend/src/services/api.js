import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const storyAPI = {
  getStoryOptions: () => api.get('/story-options/'),
  createStory: (storyData) => api.post('/stories/create/', storyData),
  getStories: () => api.get('/stories/'),
};

export default api;
