const mongoose = require('mongoose');
const Url = require('../models/Url');
const Click = require('../models/Click');
const inMemoryStore = require('../services/inMemoryStore');

const categorizeReferer = (referer) => {
  if (!referer || referer === 'Direct') return 'Direct';
  const lower = referer.toLowerCase();
  if (lower.includes('twitter') || lower.includes('t.co') || lower.includes('x.com')) return 'Twitter / X';
  if (lower.includes('github')) return 'GitHub';
  if (lower.includes('linkedin')) return 'LinkedIn';
  if (lower.includes('facebook') || lower.includes('fb.me')) return 'Facebook';
  if (lower.includes('google') || lower.includes('bing') || lower.includes('duckduckgo')) return 'Organic Search';
  if (lower.includes('slack')) return 'Slack';
  if (lower.includes('mail') || lower.includes('newsletter')) return 'Newsletter';
  return 'Web Referral';
};

const parseDevice = (userAgent) => {
  if (!userAgent) return 'Unknown';
  const ua = userAgent.toLowerCase();
  if (ua.includes('ipad') || ua.includes('tablet') || (ua.includes('android') && !ua.includes('mobile'))) return 'Tablet';
  if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone') || ua.includes('ipod')) return 'Mobile';
  return 'Desktop';
};

// @desc    Get detailed analytics for a single short URL
// @route   GET /api/analytics/:id
// @access  Public / Protected
const getUrlAnalytics = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState === 1) {
      const isValidObjectId = mongoose.Types.ObjectId.isValid(id);
      const query = isValidObjectId
        ? { $or: [{ _id: id }, { shortCode: id }] }
        : { shortCode: id };

      const url = await Url.findOne(query);

      if (!url) {
        return res.status(404).json({
          success: false,
          error: 'URL not found',
        });
      }

      const clicks = await Click.find({ urlId: url._id }).sort({ timestamp: 1 });

      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const now = new Date();
      const historyMap = {};

      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dayKey = dayNames[d.getDay()];
        historyMap[dayKey] = 0;
      }

      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

      let thisWeekClicks = 0;
      let lastWeekClicks = 0;
      const sourceCount = {};
      const deviceCount = {};

      clicks.forEach((c) => {
        const clickTime = new Date(c.timestamp);
        if (clickTime >= sevenDaysAgo) {
          thisWeekClicks++;
          const dayKey = dayNames[clickTime.getDay()];
          if (historyMap[dayKey] !== undefined) {
            historyMap[dayKey]++;
          }
        } else if (clickTime >= fourteenDaysAgo) {
          lastWeekClicks++;
        }

        const category = categorizeReferer(c.referer);
        sourceCount[category] = (sourceCount[category] || 0) + 1;

        const device = parseDevice(c.userAgent);
        deviceCount[device] = (deviceCount[device] || 0) + 1;
      });

      const clickHistory = Object.keys(historyMap).map((day) => ({
        day,
        clicks: historyMap[day],
      }));

      let clicksGrowth = '+0% this week';
      if (lastWeekClicks === 0 && thisWeekClicks > 0) {
        clicksGrowth = `+${Math.min(thisWeekClicks * 100, 999)}% this week`;
      } else if (lastWeekClicks > 0) {
        const diff = Math.round(((thisWeekClicks - lastWeekClicks) / lastWeekClicks) * 100);
        clicksGrowth = `${diff >= 0 ? '+' : ''}${diff}% this week`;
      }

      const totalRecordedClicks = clicks.length || 1;
      const sources = Object.entries(sourceCount).map(([name, count]) => ({
        name,
        percentage: Math.round((count / totalRecordedClicks) * 100),
        clicks: count,
      }));

      if (sources.length === 0) {
        sources.push({ name: 'Direct', percentage: 100, clicks: url.clicks || 0 });
      }

      const deviceBreakdown = Object.entries(deviceCount).map(([name, count]) => ({
        name,
        percentage: Math.round((count / totalRecordedClicks) * 100),
        clicks: count,
      }));

      if (deviceBreakdown.length === 0) {
        deviceBreakdown.push({ name: 'Desktop', percentage: 100, clicks: url.clicks || 0 });
      }

      return res.status(200).json({
        success: true,
        data: {
          id: url._id,
          shortCode: url.shortCode,
          shortUrl: url.shortUrl,
          originalUrl: url.originalUrl,
          clicks: url.clicks,
          clicksGrowth,
          createdAt: url.createdAt,
          lastAccessed: url.lastAccessed ? url.lastAccessed.toISOString() : 'Never',
          sources,
          clickHistory,
          deviceBreakdown,
        },
      });
    } else {
      // In-memory analytics
      const data = inMemoryStore.getUrlAnalytics(id);
      if (!data) {
        return res.status(404).json({
          success: false,
          error: 'URL not found',
        });
      }
      return res.status(200).json({
        success: true,
        data,
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregate user-level analytics overview
// @route   GET /api/analytics/overview OR GET /api/analytics
// @access  Private
const getOverviewAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (mongoose.connection.readyState === 1) {
      const urls = await Url.find({ userId }).sort({ clicks: -1 });

      const totalUrls = urls.length;
      const totalClicks = urls.reduce((sum, u) => sum + (u.clicks || 0), 0);
      const avgClicks = totalUrls > 0 ? Math.round(totalClicks / totalUrls) : 0;
      const topUrl = urls.length > 0 ? urls[0] : null;

      const urlIds = urls.map((u) => u._id);
      const clicks = await Click.find({ urlId: { $in: urlIds } }).sort({ timestamp: 1 });

      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const now = new Date();
      const historyMap = {};

      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dayKey = dayNames[d.getDay()];
        historyMap[dayKey] = 0;
      }

      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

      let thisWeekClicks = 0;
      let lastWeekClicks = 0;
      const sourceCount = {};
      const deviceCount = {};

      clicks.forEach((c) => {
        const clickTime = new Date(c.timestamp);
        if (clickTime >= sevenDaysAgo) {
          thisWeekClicks++;
          const dayKey = dayNames[clickTime.getDay()];
          if (historyMap[dayKey] !== undefined) {
            historyMap[dayKey]++;
          }
        } else if (clickTime >= fourteenDaysAgo) {
          lastWeekClicks++;
        }

        const category = categorizeReferer(c.referer);
        sourceCount[category] = (sourceCount[category] || 0) + 1;

        const device = parseDevice(c.userAgent);
        deviceCount[device] = (deviceCount[device] || 0) + 1;
      });

      const clickHistory = Object.keys(historyMap).map((day) => ({
        day,
        clicks: historyMap[day],
      }));

      let clicksGrowth = '+0% this week';
      if (lastWeekClicks === 0 && thisWeekClicks > 0) {
        clicksGrowth = `+${Math.min(thisWeekClicks * 100, 999)}% this week`;
      } else if (lastWeekClicks > 0) {
        const diff = Math.round(((thisWeekClicks - lastWeekClicks) / lastWeekClicks) * 100);
        clicksGrowth = `${diff >= 0 ? '+' : ''}${diff}% this week`;
      }

      const totalRecordedClicks = clicks.length || 1;
      const sources = Object.entries(sourceCount).map(([name, count]) => ({
        name,
        percentage: Math.round((count / totalRecordedClicks) * 100),
        clicks: count,
      }));

      if (sources.length === 0) {
        sources.push({ name: 'Direct', percentage: 100, clicks: totalClicks });
      }

      const deviceBreakdown = Object.entries(deviceCount).map(([name, count]) => ({
        name,
        percentage: Math.round((count / totalRecordedClicks) * 100),
        clicks: count,
      }));

      if (deviceBreakdown.length === 0) {
        deviceBreakdown.push({ name: 'Desktop', percentage: 100, clicks: totalClicks });
      }

      return res.status(200).json({
        success: true,
        data: {
          totalUrls,
          totalClicks,
          avgClicks,
          clicksGrowth,
          topUrl: topUrl
            ? {
                id: topUrl._id,
                shortCode: topUrl.shortCode,
                shortUrl: topUrl.shortUrl,
                originalUrl: topUrl.originalUrl,
                clicks: topUrl.clicks,
              }
            : null,
          urls: urls.map((u) => ({
            id: u._id,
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
        },
      });
    } else {
      // In-memory overview analytics
      const data = inMemoryStore.getOverviewAnalytics(userId);
      return res.status(200).json({
        success: true,
        data,
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { getUrlAnalytics, getOverviewAnalytics };
