import axios from 'axios';
import { INITIAL_URLS, MOCK_USER } from '../data/mockData';

// Centralized Axios Instance
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor for Auth token injection (ready for MERN Express JWT backend)
apiClient.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('authUser');
    if (user) {
      try {
        const parsed = JSON.parse(user);
        if (parsed.token) {
          config.headers.Authorization = `Bearer ${parsed.token}`;
        }
      } catch (e) {
        // ignore parse error
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Local State Store for fallback Mock mode
let mockUrlsStore = [...INITIAL_URLS];

// Simulated delay helper
const delay = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Authentication Service APIs
 */
export const loginUser = async (credentials) => {
  try {
    // Simulated API call with fallback to mock authentication
    await delay(500);
    const { email, password } = credentials;
    
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    
    // Simulate invalid login check
    if (password === 'wrongpassword') {
      throw new Error('Invalid email or password. Please try again.');
    }

    const userData = {
      id: 'usr-' + Math.random().toString(36).substr(2, 6),
      name: email.split('@')[0].replace('.', ' ').toUpperCase(),
      email: email,
      token: 'mock-jwt-token-' + Date.now(),
    };

    return { success: true, data: userData };
  } catch (error) {
    return {
      success: false,
      error: error.message || 'Login failed. Please check your credentials.',
    };
  }
};

export const signupUser = async (userData) => {
  try {
    await delay(600);
    const { fullName, email, password } = userData;

    if (!fullName || !email || !password) {
      throw new Error('All fields are required');
    }

    const newUser = {
      id: 'usr-' + Math.random().toString(36).substr(2, 6),
      name: fullName,
      email: email,
      token: 'mock-jwt-token-' + Date.now(),
    };

    return { success: true, data: newUser };
  } catch (error) {
    return {
      success: false,
      error: error.message || 'Signup failed. Please try again.',
    };
  }
};

/**
 * URL Shortening & Management Service APIs
 */
export const shortenUrl = async (longUrl) => {
  try {
    await delay(700);
    if (!longUrl) throw new Error('Please enter a URL');

    const cleanUrl = longUrl.trim();
    const formattedUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;

    // Check if code exists or generate short code
    const shortCode = Math.random().toString(36).substring(2, 7);
    const newShortUrl = {
      id: shortCode,
      originalUrl: formattedUrl,
      shortUrl: `https://snapurl.co/${shortCode}`,
      shortCode: shortCode,
      clicks: 0,
      clicksGrowth: "+0% this week",
      createdAt: new Date().toISOString().split('T')[0],
      lastAccessed: "Just now",
      sources: [
        { name: "Direct", percentage: 100, clicks: 0 }
      ],
      clickHistory: [
        { day: "Mon", clicks: 0 },
        { day: "Tue", clicks: 0 },
        { day: "Wed", clicks: 0 },
        { day: "Thu", clicks: 0 },
        { day: "Fri", clicks: 0 },
        { day: "Sat", clicks: 0 },
        { day: "Sun", clicks: 0 }
      ]
    };

    mockUrlsStore.unshift(newShortUrl);

    return { success: true, data: newShortUrl };
  } catch (error) {
    return {
      success: false,
      error: error.message || 'Failed to shorten URL',
    };
  }
};

export const getMyUrls = async () => {
  try {
    await delay(400);
    return { success: true, data: [...mockUrlsStore] };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch URLs list.',
    };
  }
};

export const getUrlAnalytics = async (id) => {
  try {
    await delay(400);
    const found = mockUrlsStore.find((u) => u.id === id || u.shortCode === id);
    if (!found) {
      // Fallback to first mock url if not found
      return { success: true, data: mockUrlsStore[0] || INITIAL_URLS[0] };
    }
    return { success: true, data: found };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to load URL analytics details.',
    };
  }
};

export const deleteUrl = async (id) => {
  try {
    await delay(500);
    mockUrlsStore = mockUrlsStore.filter((u) => u.id !== id && u.shortCode !== id);
    return { success: true, id };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to delete URL.',
    };
  }
};
