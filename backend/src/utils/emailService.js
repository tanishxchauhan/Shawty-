const nodemailer = require('nodemailer');

const MILESTONES = [100, 500, 1000, 5000, 10000, 50000, 100000];

/**
 * Returns the first milestone crossed between previousClicks and currentClicks.
 * e.g. previousClicks=99, currentClicks=100 → returns 100
 */
const checkMilestone = (previousClicks, currentClicks) => {
  return MILESTONES.find((m) => previousClicks < m && currentClicks >= m) || null;
};

/**
 * Sends a milestone notification email to the link owner.
 * Silently skips if SMTP is not configured.
 */
const sendMilestoneEmail = async (toEmail, userName, shortCode, shortUrl, milestone) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Shawty" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: toEmail,
      subject: `Your link /${shortCode} just hit ${milestone.toLocaleString()} clicks!`,
      html: `
        <div style="font-family: monospace; max-width: 500px; margin: 0 auto; background: #0C0A09; color: #FAFAF9; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #D97706; margin-top: 0; letter-spacing: 0.05em;">MILESTONE REACHED</h2>
          <p>Hi ${userName || 'there'},</p>
          <p>Your shortened link <strong style="color: #D97706;">/${shortCode}</strong> just hit <strong>${milestone.toLocaleString()} clicks</strong>!</p>
          <p>Short URL: <a href="${shortUrl}" style="color: #D97706;">${shortUrl}</a></p>
          <p style="color: #78716C; font-size: 0.85rem;">Keep sharing it to grow even further.</p>
          <hr style="border: none; border-top: 1px solid #292524; margin: 1.5rem 0;" />
          <p style="color: #78716C; font-size: 0.75rem;">Powered by <strong style="color: #A8A29E;">SHAWTY</strong></p>
        </div>
      `,
    });

    console.log(`[Milestone Email] Sent to ${toEmail} — /${shortCode} @ ${milestone.toLocaleString()} clicks`);
  } catch (err) {
    console.error('[Milestone Email Error]:', err.message);
  }
};

module.exports = { checkMilestone, sendMilestoneEmail };
