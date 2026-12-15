const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Url = require('../models/Url');
const Click = require('../models/Click');
const User = require('../models/User');
const inMemoryStore = require('../services/inMemoryStore');
const { checkMilestone, sendMilestoneEmail } = require('../utils/emailService');

// Common HTML page renderer for status/errors
const renderStatusPage = (res, statusCode, title, message, badgeColor = '#D97706') => {
  return res.status(statusCode).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} - SHAWTY</title>
      <style>
        body {
          margin: 0;
          padding: 1.5rem;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0C0A09;
          color: #FAFAF9;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          box-sizing: border-box;
        }
        .card {
          width: 100%;
          max-width: 440px;
          background: #1C1917;
          border: 1px solid #292524;
          border-radius: 12px;
          padding: 2.25rem 2rem;
          text-align: center;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
        }
        .badge {
          display: inline-block;
          font-family: monospace;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 4px 10px;
          border-radius: 4px;
          color: ${badgeColor};
          background: rgba(217, 119, 6, 0.12);
          border: 1px solid ${badgeColor};
          margin-bottom: 1.25rem;
        }
        h1 {
          font-size: 1.4rem;
          font-weight: 800;
          margin: 0 0 0.75rem 0;
          letter-spacing: -0.01em;
        }
        p {
          font-size: 0.9rem;
          color: #A8A29E;
          line-height: 1.5;
          margin: 0 0 1.75rem 0;
        }
        .btn {
          display: inline-block;
          background: #D97706;
          color: #FFFFFF;
          font-family: monospace;
          font-weight: 700;
          font-size: 0.85rem;
          text-decoration: none;
          padding: 0.65rem 1.25rem;
          border-radius: 6px;
          transition: background 0.15s ease;
        }
        .btn:hover {
          background: #B45309;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="badge">${statusCode} // STATUS</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="/" class="btn">RETURN TO SHAWTY HOME</a>
      </div>
    </body>
    </html>
  `);
};

// Sleek passcode unlock page renderer
const renderUnlockPage = (res, shortCode, error = null) => {
  return res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Protected Link - SHAWTY</title>
      <style>
        body {
          margin: 0;
          padding: 1.5rem;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0C0A09;
          color: #FAFAF9;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          box-sizing: border-box;
        }
        .card {
          width: 100%;
          max-width: 400px;
          background: #1C1917;
          border: 1px solid #292524;
          border-radius: 12px;
          padding: 2.25rem 2rem;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
          text-align: center;
        }
        .icon-box {
          width: 48px;
          height: 48px;
          background: rgba(217, 119, 6, 0.15);
          border: 1px solid #D97706;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.25rem;
          color: #D97706;
          font-size: 1.4rem;
        }
        h1 {
          font-size: 1.35rem;
          font-weight: 800;
          margin: 0 0 0.5rem 0;
          font-family: monospace;
          letter-spacing: 0.02em;
        }
        p {
          font-size: 0.85rem;
          color: #A8A29E;
          margin: 0 0 1.5rem 0;
          line-height: 1.4;
        }
        .error-msg {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid #EF4444;
          color: #F87171;
          font-size: 0.8rem;
          font-family: monospace;
          padding: 0.5rem 0.75rem;
          border-radius: 6px;
          margin-bottom: 1rem;
        }
        form {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        input {
          width: 100%;
          padding: 0.75rem 0.85rem;
          background: #0C0A09;
          border: 1px solid #292524;
          border-radius: 6px;
          color: #FAFAF9;
          font-family: monospace;
          font-size: 0.9rem;
          box-sizing: border-box;
          outline: none;
          transition: border-color 0.15s ease;
        }
        input:focus {
          border-color: #D97706;
        }
        button {
          width: 100%;
          padding: 0.75rem;
          background: #D97706;
          color: #FFFFFF;
          border: none;
          border-radius: 6px;
          font-family: monospace;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        button:hover {
          background: #B45309;
        }
        .footer-link {
          margin-top: 1.25rem;
          font-size: 0.75rem;
          color: #78716C;
          font-family: monospace;
        }
        .footer-link a {
          color: #A8A29E;
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon-box">🔒</div>
        <h1>PASSWORD PROTECTED</h1>
        <p>This link requires a passcode to access destination URL.</p>

        ${error ? `<div class="error-msg">${error}</div>` : ''}

        <form method="POST" action="/${shortCode}/unlock">
          <input
            type="password"
            name="password"
            placeholder="Enter link passcode"
            required
            autofocus
          />
          <button type="submit">UNLOCK & PROCEED ↗</button>
        </form>

        <div class="footer-link">
          Powered by <a href="/">SHAWTY</a>
        </div>
      </div>
    </body>
    </html>
  `);
};

// @desc    Redirect short code to original URL & record analytics
// @route   GET /:shortCode
// @access  Public
const handleRedirect = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    // Skip favicon or system requests
    if (shortCode === 'favicon.ico' || shortCode === 'robots.txt') {
      return res.status(404).end();
    }

    let url;
    if (mongoose.connection.readyState === 1) {
      url = await Url.findOne({ shortCode });
    } else {
      url = inMemoryStore.findUrlByCode(shortCode);
    }

    if (!url) {
      return renderStatusPage(
        res,
        404,
        'LINK NOT FOUND',
        `The shortened link <code>/${shortCode}</code> does not exist or has been removed.`,
        '#EF4444'
      );
    }

    // Tier 1 Check 1: Active / Paused Status
    if (url.isActive === false) {
      return renderStatusPage(
        res,
        403,
        'LINK TEMPORARILY PAUSED',
        `The owner has paused this shortened link (<code>/${shortCode}</code>). Please check back later.`,
        '#F59E0B'
      );
    }

    // Tier 1 Check 2: Expiration Date
    if (url.expiresAt && new Date() > new Date(url.expiresAt)) {
      return renderStatusPage(
        res,
        410,
        'LINK EXPIRED',
        `This shortened link reached its expiration date on <b>${new Date(url.expiresAt).toLocaleDateString()}</b> and is no longer available.`,
        '#EF4444'
      );
    }

    // Tier 1 Check 3: Maximum Click Limit
    if (url.maxClicks && url.clicks >= url.maxClicks) {
      return renderStatusPage(
        res,
        410,
        'CLICK LIMIT REACHED',
        `This link has reached its maximum allocated limit of <b>${url.maxClicks} clicks</b>.`,
        '#8B5CF6'
      );
    }

    // Tier 1 Check 4: Password Protection
    if (url.password) {
      // Check if password passed in query param ?pwd=...
      if (req.query.pwd) {
        const matches = await bcrypt.compare(req.query.pwd, url.password);
        if (!matches) {
          return renderUnlockPage(res, shortCode, 'Invalid passcode provided in link.');
        }
        // Valid query password: fall through to redirection!
      } else {
        return renderUnlockPage(res, shortCode);
      }
    }

    // Execute Redirection & Log Telemetry
    await recordVisitAndRedirect(url, req, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Unlock a password-protected link
// @route   POST /:shortCode/unlock
// @access  Public
const handleUnlock = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const { password } = req.body;

    let url;
    if (mongoose.connection.readyState === 1) {
      url = await Url.findOne({ shortCode });
    } else {
      url = inMemoryStore.findUrlByCode(shortCode);
    }

    if (!url) {
      return renderStatusPage(res, 404, 'LINK NOT FOUND', 'The requested link was not found.');
    }

    if (!url.password) {
      return res.redirect(302, url.originalUrl);
    }

    if (!password) {
      return renderUnlockPage(res, shortCode, 'Please enter a passcode.');
    }

    const isMatch = await bcrypt.compare(password, url.password);
    if (!isMatch) {
      return renderUnlockPage(res, shortCode, 'Incorrect passcode. Please try again.');
    }

    // Password verified! Record visit & redirect
    await recordVisitAndRedirect(url, req, res);
  } catch (error) {
    next(error);
  }
};

const recordVisitAndRedirect = async (url, req, res) => {
  const rawReferer = req.headers.referer || req.headers.referrer || 'Direct';

  if (mongoose.connection.readyState === 1) {
    const previousClicks = url.clicks;
    url.clicks += 1;
    url.lastAccessed = new Date();
    await url.save();

    Click.create({
      urlId: url._id,
      timestamp: new Date(),
      referer: rawReferer,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip || '',
    }).catch((err) => console.error('[Click Logging Error]:', err.message));

    // Check click milestone and notify owner asynchronously
    const milestone = checkMilestone(previousClicks, url.clicks);
    if (milestone && url.userId) {
      (async () => {
        try {
          const user = await User.findById(url.userId).select('email name');
          if (user) {
            await sendMilestoneEmail(user.email, user.name, url.shortCode, url.shortUrl, milestone);
          }
        } catch (e) {
          console.error('[Milestone notification error]:', e.message);
        }
      })();
    }
  } else {
    const prevClicks = url.clicks || 0;
    inMemoryStore.recordClick(url._id || url.id, rawReferer);

    // Check milestone for in-memory mode
    const updatedUrl = inMemoryStore.findUrlByIdOrCode(url._id || url.id);
    const currentClicks = updatedUrl ? updatedUrl.clicks : prevClicks + 1;
    const milestone = checkMilestone(prevClicks, currentClicks);
    if (milestone && url.userId) {
      (async () => {
        try {
          const user = inMemoryStore.findUserById(url.userId);
          if (user) {
            await sendMilestoneEmail(user.email, user.name, url.shortCode, url.shortUrl, milestone);
          }
        } catch (e) {
          console.error('[Milestone notification error]:', e.message);
        }
      })();
    }
  }

  return res.redirect(302, url.originalUrl);
};

module.exports = { handleRedirect, handleUnlock };
