const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Url = require('../models/Url');
const Click = require('../models/Click');
const generateCode = require('../utils/generateCode');
const sanitizeUrl = require('../utils/sanitizeUrl');
const inMemoryStore = require('../services/inMemoryStore');

// Parse tags from request body (accepts array or comma-separated string)
const parseTags = (rawTags) => {
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  if (typeof rawTags === 'string' && rawTags.trim()) {
    return rawTags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  return [];
};

// @desc    Create a shortened URL
// @route   POST /api/urls
// @access  Public (Optionally authenticated)
const shortenUrl = async (req, res, next) => {
  try {
    const rawUrl = req.body.originalUrl || req.body.longUrl;
    const sanitized = sanitizeUrl(rawUrl);

    if (!sanitized) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid URL (e.g. https://example.com)',
      });
    }

    // Duplicate URL check for authenticated users (bypass with forceCreate: true)
    if (req.user && !req.body.forceCreate) {
      const userId = req.user._id || req.user.id;

      if (mongoose.connection.readyState === 1) {
        const duplicate = await Url.findOne({ originalUrl: sanitized, userId });
        if (duplicate) {
          return res.status(409).json({
            success: false,
            duplicate: true,
            error: 'You already have this URL shortened.',
            existing: {
              id: duplicate._id,
              shortCode: duplicate.shortCode,
              shortUrl: duplicate.shortUrl,
              originalUrl: duplicate.originalUrl,
              clicks: duplicate.clicks,
              isActive: duplicate.isActive,
              isPasswordProtected: Boolean(duplicate.password),
              tags: duplicate.tags || [],
              createdAt: duplicate.createdAt,
            },
          });
        }
      } else {
        const duplicate = inMemoryStore.findDuplicateUrl(sanitized, userId);
        if (duplicate) {
          return res.status(409).json({
            success: false,
            duplicate: true,
            error: 'You already have this URL shortened.',
            existing: {
              id: duplicate._id || duplicate.id,
              shortCode: duplicate.shortCode,
              shortUrl: duplicate.shortUrl,
              originalUrl: duplicate.originalUrl,
              clicks: duplicate.clicks,
              isActive: duplicate.isActive,
              isPasswordProtected: Boolean(duplicate.password || duplicate.isPasswordProtected),
              tags: duplicate.tags || [],
              createdAt: duplicate.createdAt,
            },
          });
        }
      }
    }

    let shortCode = req.body.customCode ? req.body.customCode.trim() : null;

    if (shortCode) {
      if (!/^[a-zA-Z0-9-_]{3,20}$/.test(shortCode)) {
        return res.status(400).json({
          success: false,
          error: 'Custom alias must be 3-20 alphanumeric characters or hyphens',
        });
      }

      if (mongoose.connection.readyState === 1) {
        const existing = await Url.findOne({ shortCode });
        if (existing) {
          return res.status(400).json({
            success: false,
            error: 'This custom short code is already taken. Please try another.',
          });
        }
      } else {
        const existing = inMemoryStore.findUrlByCode(shortCode);
        if (existing) {
          return res.status(400).json({
            success: false,
            error: 'This custom short code is already taken. Please try another.',
          });
        }
      }
    } else {
      let isUnique = false;
      let attempts = 0;
      while (!isUnique && attempts < 10) {
        shortCode = generateCode(6);
        if (mongoose.connection.readyState === 1) {
          const existing = await Url.findOne({ shortCode });
          if (!existing) isUnique = true;
        } else {
          const existing = inMemoryStore.findUrlByCode(shortCode);
          if (!existing) isUnique = true;
        }
        attempts++;
      }
    }

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const shortUrl = `${baseUrl}/${shortCode}`;

    // Tier 1 Options: Expiration, Max Clicks & Password Protection
    let parsedExpiresAt = null;
    if (req.body.expiresAt) {
      const d = new Date(req.body.expiresAt);
      if (!isNaN(d.getTime())) {
        parsedExpiresAt = d;
      }
    }

    let parsedMaxClicks = null;
    if (req.body.maxClicks !== undefined && req.body.maxClicks !== null && req.body.maxClicks !== '') {
      const n = parseInt(req.body.maxClicks, 10);
      if (!isNaN(n) && n > 0) {
        parsedMaxClicks = n;
      }
    }

    let hashedPassword = null;
    if (req.body.password && req.body.password.trim()) {
      hashedPassword = await bcrypt.hash(req.body.password.trim(), 10);
    }

    const tags = parseTags(req.body.tags);

    if (mongoose.connection.readyState === 1) {
      const newUrl = await Url.create({
        originalUrl: sanitized,
        shortCode,
        shortUrl,
        userId: req.user ? (req.user._id || req.user.id) : null,
        clicks: 0,
        lastAccessed: null,
        isActive: true,
        expiresAt: parsedExpiresAt,
        maxClicks: parsedMaxClicks,
        password: hashedPassword,
        tags,
      });

      return res.status(201).json({
        success: true,
        data: {
          id: newUrl._id,
          shortCode: newUrl.shortCode,
          shortUrl: newUrl.shortUrl,
          originalUrl: newUrl.originalUrl,
          clicks: newUrl.clicks,
          isActive: newUrl.isActive,
          expiresAt: newUrl.expiresAt,
          maxClicks: newUrl.maxClicks,
          isPasswordProtected: Boolean(newUrl.password),
          tags: newUrl.tags || [],
          createdAt: newUrl.createdAt,
          lastAccessed: 'Just now',
        },
      });
    } else {
      // In-memory creation
      const newUrl = inMemoryStore.createUrl({
        originalUrl: sanitized,
        shortCode,
        shortUrl,
        userId: req.user ? (req.user._id || req.user.id) : null,
        isActive: true,
        expiresAt: parsedExpiresAt,
        maxClicks: parsedMaxClicks,
        password: hashedPassword,
        tags,
      });

      return res.status(201).json({
        success: true,
        data: {
          id: newUrl._id,
          shortCode: newUrl.shortCode,
          shortUrl: newUrl.shortUrl,
          originalUrl: newUrl.originalUrl,
          clicks: newUrl.clicks,
          isActive: newUrl.isActive,
          expiresAt: newUrl.expiresAt,
          maxClicks: newUrl.maxClicks,
          isPasswordProtected: Boolean(newUrl.password || newUrl.isPasswordProtected),
          tags: newUrl.tags || [],
          createdAt: newUrl.createdAt,
          lastAccessed: 'Just now',
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get all URLs for authenticated user
// @route   GET /api/urls
// @access  Private
const getMyUrls = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (mongoose.connection.readyState === 1) {
      const urls = await Url.find({ userId }).sort({ createdAt: -1 });

      const formatted = urls.map((u) => ({
        id: u._id,
        shortCode: u.shortCode,
        shortUrl: u.shortUrl,
        originalUrl: u.originalUrl,
        clicks: u.clicks,
        isActive: u.isActive !== false,
        expiresAt: u.expiresAt || null,
        maxClicks: u.maxClicks || null,
        isPasswordProtected: Boolean(u.password),
        tags: u.tags || [],
        createdAt: u.createdAt,
        lastAccessed: u.lastAccessed ? u.lastAccessed.toISOString() : 'Never',
      }));

      return res.status(200).json({
        success: true,
        data: formatted,
      });
    } else {
      // In-memory fetch
      const urls = inMemoryStore.getUrlsByUserId(userId);
      const formatted = urls.map((u) => ({
        id: u._id || u.id,
        shortCode: u.shortCode,
        shortUrl: u.shortUrl,
        originalUrl: u.originalUrl,
        clicks: u.clicks,
        isActive: u.isActive !== false,
        expiresAt: u.expiresAt || null,
        maxClicks: u.maxClicks || null,
        isPasswordProtected: Boolean(u.password || u.isPasswordProtected),
        tags: u.tags || [],
        createdAt: u.createdAt,
        lastAccessed: u.lastAccessed ? u.lastAccessed.toISOString() : 'Never',
      }));

      return res.status(200).json({
        success: true,
        data: formatted,
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing shortened URL
// @route   PUT /api/urls/:id
// @access  Private
const updateUrl = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;
    const { originalUrl, isActive, expiresAt, maxClicks, password } = req.body;

    let sanitized = null;
    if (originalUrl) {
      sanitized = sanitizeUrl(originalUrl);
      if (!sanitized) {
        return res.status(400).json({
          success: false,
          error: 'Please provide a valid destination URL (e.g. https://example.com)',
        });
      }
    }

    let hashedPassword = undefined;
    if (password !== undefined) {
      if (password && password.trim()) {
        hashedPassword = await bcrypt.hash(password.trim(), 10);
      } else {
        hashedPassword = null; // remove password protection
      }
    }

    const tags = req.body.tags !== undefined ? parseTags(req.body.tags) : undefined;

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

      if (!url.userId || url.userId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          error: 'You do not have permission to edit this URL',
        });
      }

      if (sanitized) url.originalUrl = sanitized;
      if (isActive !== undefined) url.isActive = Boolean(isActive);
      if (expiresAt !== undefined) {
        url.expiresAt = expiresAt ? new Date(expiresAt) : null;
      }
      if (maxClicks !== undefined) {
        url.maxClicks = maxClicks ? parseInt(maxClicks, 10) : null;
      }
      if (hashedPassword !== undefined) {
        url.password = hashedPassword;
      }
      if (tags !== undefined) {
        url.tags = tags;
      }

      await url.save();

      return res.status(200).json({
        success: true,
        data: {
          id: url._id,
          shortCode: url.shortCode,
          shortUrl: url.shortUrl,
          originalUrl: url.originalUrl,
          clicks: url.clicks,
          isActive: url.isActive,
          expiresAt: url.expiresAt,
          maxClicks: url.maxClicks,
          isPasswordProtected: Boolean(url.password),
          tags: url.tags || [],
          createdAt: url.createdAt,
          lastAccessed: url.lastAccessed ? url.lastAccessed.toISOString() : 'Never',
        },
      });
    } else {
      const updates = {};
      if (sanitized) updates.originalUrl = sanitized;
      if (isActive !== undefined) updates.isActive = Boolean(isActive);
      if (expiresAt !== undefined) updates.expiresAt = expiresAt;
      if (maxClicks !== undefined) updates.maxClicks = maxClicks;
      if (hashedPassword !== undefined) updates.password = hashedPassword;
      if (tags !== undefined) updates.tags = tags;

      const updated = inMemoryStore.updateUrl(id, userId, updates);
      if (!updated) {
        return res.status(404).json({
          success: false,
          error: 'URL not found or unauthorized to edit',
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          id: updated._id || updated.id,
          shortCode: updated.shortCode,
          shortUrl: updated.shortUrl,
          originalUrl: updated.originalUrl,
          clicks: updated.clicks,
          isActive: updated.isActive,
          expiresAt: updated.expiresAt,
          maxClicks: updated.maxClicks,
          isPasswordProtected: Boolean(updated.password || updated.isPasswordProtected),
          tags: updated.tags || [],
          createdAt: updated.createdAt,
          lastAccessed: updated.lastAccessed ? updated.lastAccessed.toISOString() : 'Never',
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle active/paused status of a URL
// @route   PATCH /api/urls/:id/toggle
// @access  Private
const toggleUrl = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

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

      if (!url.userId || url.userId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          error: 'You do not have permission to modify this URL',
        });
      }

      url.isActive = !url.isActive;
      await url.save();

      return res.status(200).json({
        success: true,
        data: {
          id: url._id,
          isActive: url.isActive,
        },
      });
    } else {
      const updated = inMemoryStore.toggleUrl(id, userId);
      if (!updated) {
        return res.status(404).json({
          success: false,
          error: 'URL not found or unauthorized to modify',
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          id: updated._id || updated.id,
          isActive: updated.isActive,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a shortened URL
// @route   DELETE /api/urls/:id
// @access  Private
const deleteUrl = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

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

      if (!url.userId || url.userId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          error: 'You do not have permission to delete this URL',
        });
      }

      await Url.findByIdAndDelete(url._id);
      await Click.deleteMany({ urlId: url._id });

      return res.status(200).json({
        success: true,
        id: url._id,
      });
    } else {
      const success = inMemoryStore.deleteUrl(id, userId);
      if (!success) {
        return res.status(404).json({
          success: false,
          error: 'URL not found or unauthorized to delete',
        });
      }

      return res.status(200).json({
        success: true,
        id,
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { shortenUrl, getMyUrls, updateUrl, toggleUrl, deleteUrl };
