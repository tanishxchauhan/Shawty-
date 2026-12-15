const bcrypt = require('bcryptjs');

// Pre-seeded initial data
const initialUrls = [
  {
    _id: 'c8X2p',
    id: 'c8X2p',
    shortCode: 'c8X2p',
    shortUrl: 'http://localhost:5000/c8X2p',
    originalUrl: 'https://www.example.com/verylongurl/products/digital-analytics-suite-pro-edition',
    userId: 'user-1',
    clicks: 14293,
    clicksGrowth: '+12% this week',
    createdAt: new Date('2024-10-24'),
    lastAccessed: new Date(),
    tags: ['marketing', 'analytics'],
    sources: [
      { name: 'Twitter / X', percentage: 42, clicks: 6003 },
      { name: 'Newsletter', percentage: 28, clicks: 4002 },
      { name: 'Direct', percentage: 15, clicks: 2144 },
      { name: 'Organic Search', percentage: 15, clicks: 2144 },
    ],
    deviceBreakdown: [
      { name: 'Desktop', percentage: 55, clicks: 7861 },
      { name: 'Mobile', percentage: 38, clicks: 5431 },
      { name: 'Tablet', percentage: 7, clicks: 1001 },
    ],
    clickHistory: [
      { day: 'Mon', clicks: 1400 },
      { day: 'Tue', clicks: 2300 },
      { day: 'Wed', clicks: 1850 },
      { day: 'Thu', clicks: 3100 },
      { day: 'Fri', clicks: 2950 },
      { day: 'Sat', clicks: 1200 },
      { day: 'Sun', clicks: 1493 },
    ],
  },
  {
    _id: 'tech-conf-2',
    id: 'tech-conf-2',
    shortCode: 'tech-conf-2',
    shortUrl: 'http://localhost:5000/tech-conf-2',
    originalUrl: 'https://www.extremelylongurl.com/conference/2024/tech-summit-keynote-registration',
    userId: 'user-1',
    clicks: 1402,
    clicksGrowth: '+8% this week',
    createdAt: new Date('2024-10-25'),
    lastAccessed: new Date(),
    tags: ['conference', 'tech'],
    sources: [
      { name: 'Twitter / X', percentage: 50, clicks: 701 },
      { name: 'Newsletter', percentage: 30, clicks: 421 },
      { name: 'Direct', percentage: 20, clicks: 280 },
    ],
    deviceBreakdown: [
      { name: 'Desktop', percentage: 60, clicks: 841 },
      { name: 'Mobile', percentage: 35, clicks: 491 },
      { name: 'Tablet', percentage: 5, clicks: 70 },
    ],
    clickHistory: [
      { day: 'Mon', clicks: 120 },
      { day: 'Tue', clicks: 240 },
      { day: 'Wed', clicks: 180 },
      { day: 'Thu', clicks: 320 },
      { day: 'Fri', clicks: 290 },
      { day: 'Sat', clicks: 110 },
      { day: 'Sun', clicks: 142 },
    ],
  },
  {
    _id: 'q3-report',
    id: 'q3-report',
    shortCode: 'q3-report',
    shortUrl: 'http://localhost:5000/q3-report',
    originalUrl: 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit',
    userId: 'user-1',
    clicks: 45,
    clicksGrowth: '+5% this week',
    createdAt: new Date('2024-11-02'),
    lastAccessed: new Date(),
    tags: ['internal', 'report'],
    sources: [
      { name: 'Slack', percentage: 60, clicks: 27 },
      { name: 'Direct', percentage: 40, clicks: 18 },
    ],
    deviceBreakdown: [
      { name: 'Desktop', percentage: 78, clicks: 35 },
      { name: 'Mobile', percentage: 22, clicks: 10 },
    ],
    clickHistory: [
      { day: 'Mon', clicks: 5 },
      { day: 'Tue', clicks: 12 },
      { day: 'Wed', clicks: 8 },
      { day: 'Thu', clicks: 10 },
      { day: 'Fri', clicks: 6 },
      { day: 'Sat', clicks: 2 },
      { day: 'Sun', clicks: 2 },
    ],
  },
];

class InMemoryStore {
  constructor() {
    this.users = [];
    this.urls = [...initialUrls];
    this.clicks = [];

    // Pre-seed a default demo user
    this.seedDefaultUser();
  }

  async seedDefaultUser() {
    const hashedPassword = await bcrypt.hash('password123', 10);
    this.users.push({
      _id: 'user-1',
      id: 'user-1',
      name: 'John Doe',
      email: 'user@example.com',
      password: hashedPassword,
      createdAt: new Date(),
    });
  }

  // --- Users ---
  findUserByEmail(email) {
    if (!email) return null;
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  findUserById(id) {
    if (!id) return null;
    const user = this.users.find((u) => u._id === id || u.id === id);
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async createUser({ name, email, password }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const id = 'usr_' + Math.random().toString(36).substring(2, 9);
    const newUser = {
      _id: id,
      id,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date(),
    };
    this.users.push(newUser);
    return newUser;
  }

  // --- URLs ---
  createUrl({ originalUrl, shortCode, shortUrl, userId, isActive = true, expiresAt = null, maxClicks = null, password = null, tags = [] }) {
    const id = 'url_' + Math.random().toString(36).substring(2, 9);
    const newUrl = {
      _id: id,
      id,
      originalUrl,
      shortCode,
      shortUrl,
      userId: userId || null,
      clicks: 0,
      clicksGrowth: '+0% this week',
      createdAt: new Date(),
      lastAccessed: null,
      isActive: isActive !== false,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      maxClicks: maxClicks ? Number(maxClicks) : null,
      password: password || null,
      isPasswordProtected: Boolean(password),
      tags: Array.isArray(tags) ? tags : [],
      sources: [{ name: 'Direct', percentage: 100, clicks: 0 }],
      deviceBreakdown: [{ name: 'Desktop', percentage: 100, clicks: 0 }],
      clickHistory: [
        { day: 'Mon', clicks: 0 },
        { day: 'Tue', clicks: 0 },
        { day: 'Wed', clicks: 0 },
        { day: 'Thu', clicks: 0 },
        { day: 'Fri', clicks: 0 },
        { day: 'Sat', clicks: 0 },
        { day: 'Sun', clicks: 0 },
      ],
    };
    this.urls.unshift(newUrl);
    return newUrl;
  }

  updateUrl(id, userId, updates = {}) {
    const url = this.urls.find(
      (u) => (u._id === id || u.id === id || u.shortCode === id) && (!u.userId || u.userId === userId || u.userId === 'user-1')
    );
    if (!url) return null;

    if (updates.originalUrl !== undefined) url.originalUrl = updates.originalUrl;
    if (updates.isActive !== undefined) url.isActive = Boolean(updates.isActive);
    if (updates.expiresAt !== undefined) url.expiresAt = updates.expiresAt ? new Date(updates.expiresAt) : null;
    if (updates.maxClicks !== undefined) url.maxClicks = updates.maxClicks ? Number(updates.maxClicks) : null;
    if (updates.password !== undefined) {
      url.password = updates.password || null;
      url.isPasswordProtected = Boolean(url.password);
    }
    if (updates.tags !== undefined) {
      url.tags = Array.isArray(updates.tags) ? updates.tags : [];
    }
    return url;
  }

  toggleUrl(id, userId) {
    const url = this.urls.find(
      (u) => (u._id === id || u.id === id || u.shortCode === id) && (!u.userId || u.userId === userId || u.userId === 'user-1')
    );
    if (!url) return null;
    url.isActive = !url.isActive;
    return url;
  }

  findUrlByCode(shortCode) {
    return this.urls.find((u) => u.shortCode === shortCode) || null;
  }

  findUrlByIdOrCode(idOrCode) {
    return this.urls.find((u) => u._id === idOrCode || u.id === idOrCode || u.shortCode === idOrCode) || null;
  }

  findDuplicateUrl(originalUrl, userId) {
    if (!userId) return null;
    return this.urls.find((u) => u.originalUrl === originalUrl && u.userId === userId) || null;
  }

  getUrlsByUserId(userId) {
    return this.urls.filter((u) => u.userId === userId || u.userId === 'user-1');
  }

  deleteUrl(id, userId) {
    const index = this.urls.findIndex(
      (u) => (u._id === id || u.id === id || u.shortCode === id) && (!u.userId || u.userId === userId || u.userId === 'user-1')
    );
    if (index === -1) return false;
    const removed = this.urls.splice(index, 1)[0];
    this.clicks = this.clicks.filter((c) => c.urlId !== removed._id && c.urlId !== removed.id);
    return true;
  }

  // --- Clicks & Analytics ---
  recordClick(urlId, referer = 'Direct') {
    const url = this.findUrlByIdOrCode(urlId);
    if (url) {
      url.clicks += 1;
      url.lastAccessed = new Date();

      // Update click history for today
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const today = days[new Date().getDay()];
      const dayEntry = url.clickHistory.find((d) => d.day === today);
      if (dayEntry) {
        dayEntry.clicks += 1;
      }

      this.clicks.push({
        urlId: url._id,
        timestamp: new Date(),
        referer: referer || 'Direct',
      });
    }
  }

  getUrlAnalytics(idOrCode) {
    const url = this.findUrlByIdOrCode(idOrCode);
    if (!url) return null;
    return {
      id: url._id,
      shortCode: url.shortCode,
      shortUrl: url.shortUrl,
      originalUrl: url.originalUrl,
      clicks: url.clicks,
      clicksGrowth: url.clicksGrowth || '+0% this week',
      createdAt: url.createdAt,
      lastAccessed: url.lastAccessed ? url.lastAccessed.toISOString() : 'Never',
      sources: url.sources || [{ name: 'Direct', percentage: 100, clicks: url.clicks }],
      deviceBreakdown: url.deviceBreakdown || [{ name: 'Desktop', percentage: 100, clicks: url.clicks }],
      clickHistory: url.clickHistory || [
        { day: 'Mon', clicks: 0 },
        { day: 'Tue', clicks: 0 },
        { day: 'Wed', clicks: 0 },
        { day: 'Thu', clicks: 0 },
        { day: 'Fri', clicks: 0 },
        { day: 'Sat', clicks: 0 },
        { day: 'Sun', clicks: 0 },
      ],
    };
  }

  getOverviewAnalytics(userId) {
    const urls = this.getUrlsByUserId(userId);
    const totalUrls = urls.length;
    const totalClicks = urls.reduce((acc, u) => acc + (u.clicks || 0), 0);
    const avgClicks = totalUrls > 0 ? Math.round(totalClicks / totalUrls) : 0;

    const sortedUrls = [...urls].sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
    const topUrl = sortedUrls.length > 0 ? sortedUrls[0] : null;

    // Aggregate click history across user's URLs
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const clickHistory = days.map((day) => {
      let dayClicks = 0;
      urls.forEach((u) => {
        const found = (u.clickHistory || []).find((h) => h.day === day);
        if (found) dayClicks += found.clicks;
      });
      return { day, clicks: dayClicks };
    });

    // Aggregate referral sources across user's URLs
    const sourceMap = {};
    let totalSourceClicks = 0;
    urls.forEach((u) => {
      (u.sources || []).forEach((s) => {
        sourceMap[s.name] = (sourceMap[s.name] || 0) + (s.clicks || 0);
        totalSourceClicks += s.clicks || 0;
      });
    });

    const sources = Object.entries(sourceMap).map(([name, count]) => ({
      name,
      clicks: count,
      percentage: totalSourceClicks > 0 ? Math.round((count / totalSourceClicks) * 100) : 0,
    }));

    if (sources.length === 0) {
      sources.push({ name: 'Direct', percentage: 100, clicks: totalClicks });
    }

    // Aggregate device breakdown
    const deviceMap = {};
    let totalDeviceClicks = 0;
    urls.forEach((u) => {
      (u.deviceBreakdown || []).forEach((d) => {
        deviceMap[d.name] = (deviceMap[d.name] || 0) + (d.clicks || 0);
        totalDeviceClicks += d.clicks || 0;
      });
    });

    const deviceBreakdown = Object.entries(deviceMap).map(([name, count]) => ({
      name,
      clicks: count,
      percentage: totalDeviceClicks > 0 ? Math.round((count / totalDeviceClicks) * 100) : 0,
    }));

    if (deviceBreakdown.length === 0) {
      deviceBreakdown.push({ name: 'Desktop', percentage: 100, clicks: totalClicks });
    }

    return {
      totalUrls,
      totalClicks,
      avgClicks,
      clicksGrowth: '+14% this month',
      topUrl: topUrl
        ? {
            id: topUrl._id || topUrl.id,
            shortCode: topUrl.shortCode,
            shortUrl: topUrl.shortUrl,
            originalUrl: topUrl.originalUrl,
            clicks: topUrl.clicks,
          }
        : null,
      urls: sortedUrls.map((u) => ({
        id: u._id || u.id,
        shortCode: u.shortCode,
        shortUrl: u.shortUrl,
        originalUrl: u.originalUrl,
        clicks: u.clicks,
        createdAt: u.createdAt,
        lastAccessed: u.lastAccessed ? u.lastAccessed.toISOString() : 'Never',
      })),
      clickHistory,
      sources,
      deviceBreakdown,
    };
  }
}

const inMemoryStore = new InMemoryStore();
module.exports = inMemoryStore;
