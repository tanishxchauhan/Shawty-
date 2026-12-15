import axios from 'axios';
import { INITIAL_URLS } from '../data/mockData';

// Centralized Axios Instance
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor for Auth token injection
apiClient.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('authUser');
    if (user) {
      try {
        const parsed = JSON.parse(user);
        if (parsed.token) {
          config.headers.Authorization = `Bearer ${parsed.token}`;
        }
      } catch {
        // ignore parse error
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Fallback in-memory store in case backend server is unreachable during frontend standalone dev
let localFallbackStore = [...INITIAL_URLS];

/**
 * Authentication Service APIs
 */
export const loginUser = async (credentials) => {
  try {
    const res = await apiClient.post('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    });
    return { success: true, data: res.data.data };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }
    return {
      success: false,
      error: err.code === 'ERR_NETWORK'
        ? 'Cannot connect to backend server. Make sure the server is running on port 5000.'
        : (err.message || 'Login failed. Please check your credentials.'),
    };
  }
};

export const signupUser = async (userData) => {
  try {
    const res = await apiClient.post('/auth/signup', {
      fullName: userData.fullName,
      email: userData.email,
      password: userData.password,
    });
    return { success: true, data: res.data.data };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }
    return {
      success: false,
      error: err.code === 'ERR_NETWORK'
        ? 'Cannot connect to backend server. Make sure the server is running on port 5000.'
        : (err.message || 'Signup failed. Please try again.'),
    };
  }
};

/**
 * URL Shortening & Management Service APIs
 */
export const shortenUrl = async (longUrl, customCode = null, options = {}) => {
  try {
    const res = await apiClient.post('/urls', {
      originalUrl: longUrl,
      customCode,
      expiresAt: options.expiresAt || null,
      maxClicks: options.maxClicks || null,
      password: options.password || null,
      tags: options.tags || [],
      forceCreate: options.forceCreate || false,
    });
    return { success: true, data: res.data.data };
  } catch (err) {
    // Handle duplicate URL detection (409)
    if (err.response && err.response.status === 409 && err.response.data?.duplicate) {
      return {
        success: false,
        duplicate: true,
        error: err.response.data.error,
        existing: err.response.data.existing,
      };
    }

    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }

    // Offline fallback for seamless dev experience
    if (err.code === 'ERR_NETWORK') {
      const shortCode = Math.random().toString(36).substring(2, 8);
      const fallbackUrl = {
        id: shortCode,
        originalUrl: longUrl,
        shortUrl: `http://localhost:5000/${shortCode}`,
        shortCode,
        clicks: 0,
        isActive: true,
        expiresAt: options.expiresAt || null,
        maxClicks: options.maxClicks || null,
        isPasswordProtected: Boolean(options.password),
        tags: options.tags || [],
        createdAt: new Date().toISOString(),
        lastAccessed: 'Just now',
      };
      localFallbackStore.unshift(fallbackUrl);
      return {
        success: true,
        data: fallbackUrl,
        notice: 'Offline mode: URL created locally (backend unreachable)',
      };
    }

    return {
      success: false,
      error: err.message || 'Failed to shorten URL',
    };
  }
};

export const updateUrl = async (id, updates) => {
  try {
    const res = await apiClient.put(`/urls/${id}`, updates);
    return { success: true, data: res.data.data };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }

    // Offline fallback
    if (err.code === 'ERR_NETWORK') {
      const item = localFallbackStore.find((u) => u.id === id || u.shortCode === id);
      if (item) {
        if (updates.originalUrl) item.originalUrl = updates.originalUrl;
        if (updates.isActive !== undefined) item.isActive = updates.isActive;
        if (updates.expiresAt !== undefined) item.expiresAt = updates.expiresAt;
        if (updates.maxClicks !== undefined) item.maxClicks = updates.maxClicks;
        if (updates.password !== undefined) item.isPasswordProtected = Boolean(updates.password);
        if (updates.tags !== undefined) item.tags = updates.tags;
        return { success: true, data: item };
      }
    }

    return {
      success: false,
      error: 'Failed to update URL.',
    };
  }
};

export const toggleUrlStatus = async (id) => {
  try {
    const res = await apiClient.patch(`/urls/${id}/toggle`);
    return { success: true, data: res.data.data };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }

    // Offline fallback
    if (err.code === 'ERR_NETWORK') {
      const item = localFallbackStore.find((u) => u.id === id || u.shortCode === id);
      if (item) {
        item.isActive = !item.isActive;
        return { success: true, data: { id, isActive: item.isActive } };
      }
    }

    return {
      success: false,
      error: 'Failed to toggle URL status.',
    };
  }
};

export const getMyUrls = async () => {
  try {
    const res = await apiClient.get('/urls');
    return { success: true, data: res.data.data };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }

    // If offline, return local store
    if (err.code === 'ERR_NETWORK') {
      return { success: true, data: [...localFallbackStore] };
    }

    return {
      success: false,
      error: 'Failed to fetch URLs list.',
    };
  }
};

export const getOverviewAnalytics = async () => {
  try {
    const res = await apiClient.get('/analytics/overview');
    return { success: true, data: res.data.data };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }

    // Offline fallback
    if (err.code === 'ERR_NETWORK') {
      const urls = [...localFallbackStore];
      const totalUrls = urls.length;
      const totalClicks = urls.reduce((acc, u) => acc + (u.clicks || 0), 0);
      const avgClicks = totalUrls > 0 ? Math.round(totalClicks / totalUrls) : 0;
      const sorted = [...urls].sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
      return {
        success: true,
        data: {
          totalUrls,
          totalClicks,
          avgClicks,
          clicksGrowth: '+12% this month',
          topUrl: sorted[0] || null,
          urls: sorted,
          clickHistory: sorted[0]?.clickHistory || [
            { day: 'Mon', clicks: 1400 },
            { day: 'Tue', clicks: 2300 },
            { day: 'Wed', clicks: 1850 },
            { day: 'Thu', clicks: 3100 },
            { day: 'Fri', clicks: 2950 },
            { day: 'Sat', clicks: 1200 },
            { day: 'Sun', clicks: 1493 },
          ],
          sources: sorted[0]?.sources || [
            { name: 'Twitter / X', percentage: 42, clicks: 6003 },
            { name: 'Newsletter', percentage: 28, clicks: 4002 },
            { name: 'Direct', percentage: 15, clicks: 2144 },
            { name: 'Organic Search', percentage: 15, clicks: 2144 },
          ],
          deviceBreakdown: sorted[0]?.deviceBreakdown || [
            { name: 'Desktop', percentage: 55, clicks: 7861 },
            { name: 'Mobile', percentage: 38, clicks: 5431 },
            { name: 'Tablet', percentage: 7, clicks: 1001 },
          ],
        },
      };
    }

    return {
      success: false,
      error: 'Failed to load overall analytics.',
    };
  }
};

export const getUrlAnalytics = async (id) => {
  try {
    const res = await apiClient.get(`/analytics/${id}`);
    return { success: true, data: res.data.data };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }

    // Offline fallback
    if (err.code === 'ERR_NETWORK') {
      const found = localFallbackStore.find((u) => u.id === id || u.shortCode === id) || INITIAL_URLS[0];
      return { success: true, data: found };
    }

    return {
      success: false,
      error: 'Failed to load URL analytics details.',
    };
  }
};

export const deleteUrl = async (id) => {
  try {
    const res = await apiClient.delete(`/urls/${id}`);
    return { success: true, id: res.data.id || id };
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }

    // Offline fallback
    if (err.code === 'ERR_NETWORK') {
      localFallbackStore = localFallbackStore.filter((u) => u.id !== id && u.shortCode !== id);
      return { success: true, id };
    }

    return {
      success: false,
      error: 'Failed to delete URL.',
    };
  }
};
