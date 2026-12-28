import nodemailer from 'nodemailer'
import {
  COMPETITION_DATE_RANGE,
  STATUS_LABELS,
} from '../config/competition.js'

let cachedTransporter = null
let cachedSignature = ''

export function isBrevoConfigured() {
  return Boolean(process.env.BREVO_API_KEY && getSenderEmail())
}

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  )
}

export function isEmailConfigured() {
  return isBrevoConfigured() || isSmtpConfigured()
}

function parseEmailAddress(raw = '') {
  const str = String(raw || '').trim()
  const match = str.match(/<([^>]+)>/)
  return (match ? match[1] : str).trim()
}

function getSenderEmail() {
  if (process.env.BREVO_SENDER_EMAIL) return process.env.BREVO_SENDER_EMAIL.trim()
  if (process.env.EMAIL_FROM) return parseEmailAddress(process.env.EMAIL_FROM)
  if (process.env.SMTP_USER) return process.env.SMTP_USER.trim()
  return ''
}

function getSenderName() {
  return (process.env.BREVO_SENDER_NAME || 'Quran – Guide for Life').trim()
}

async function sendViaBrevo({ toEmail, toName, subject, text, html }) {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': process.env.BREVO_API_KEY.trim(),
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: getSenderName(),
        email: getSenderEmail(),
      },
      to: [{ email: toEmail, name: toName || undefined }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  })

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}))
    throw new Error(
      errBody.message || `Brevo API returned HTTP ${response.status}`
    )
  }

  return { sent: true, provider: 'brevo' }
}

async function deliverEmail({ toEmail, toName, subject, text, html }) {
  if (isBrevoConfigured()) {
    return sendViaBrevo({ toEmail, toName, subject, text, html })
  }

  if (process.env.BREVO_API_KEY && !getSenderEmail()) {
    return {
      sent: false,
      reason: 'BREVO_SENDER_EMAIL is missing on the server.',
    }
  }

  if (isSmtpConfigured()) {
    await getTransporter().sendMail({
      from: getFromAddress(),
      to: toEmail,
      subject,
      text,
      html,
    })
    return { sent: true, provider: 'smtp' }
  }

  return {
    sent: false,
    reason: 'Email provider is not configured (set BREVO_API_KEY and BREVO_SENDER_EMAIL).',
  }
}

function getTransporter() {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const signature = `${host}:${port}:${user}`

  if (!cachedTransporter || cachedSignature !== signature) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    })
    cachedSignature = signature
  }

  return cachedTransporter
}

function getFromAddress() {
  if (process.env.EMAIL_FROM) return process.env.EMAIL_FROM
  return `Quran – Guide for Life <${process.env.SMTP_USER}>`
}

function getPublicAppUrl() {
  if (process.env.APP_URL) {
    return process.env.APP_URL.trim().replace(/\/+$/, '')
  }
  const firstOrigin = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '')
  return firstOrigin || 'http://localhost:5173'
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatCategory(category) {
  return category === 'essay' ? 'Essay Writing' : 'Reels Making'
}

function formatLanguage(language) {
  return language === 'tamil' ? 'Tamil (தமிழ்)' : 'English'
}

function buildTrackingUrl(registration) {
  const base = getPublicAppUrl()
  const params = new URLSearchParams({
    id: registration.trackingId || '',
    email: registration.email || '',
  })
  return `${base}/track?${params.toString()}`
}

function renderEmailShell({ preheader, title, bodyHtml, ctaLabel, ctaUrl }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FFF9E9;font-family:'Segoe UI',Arial,sans-serif;color:#172B24;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFF9E9;padding:28px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E6D29A;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background-color:#075B25;padding:24px 28px;border-bottom:3px solid #D6A52B;">
                <p style="margin:0;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#F1D88A;font-weight:700;">Quran – Guide for Life</p>
                <h1 style="margin:6px 0 0;font-size:22px;color:#FFFFFF;font-weight:700;">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 28px;">
                ${bodyHtml}
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 8px;">
                  <tr>
                    <td style="background-color:#075B25;border-radius:10px;">
                      <a href="${escapeHtml(ctaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">${escapeHtml(ctaLabel)}</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:12px 0 0;font-size:12px;color:#68756B;line-height:1.6;">
                  Or copy this link into your browser:<br />
                  <a href="${escapeHtml(ctaUrl)}" style="color:#075B25;word-break:break-all;">${escapeHtml(ctaUrl)}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="background-color:#FCF6E4;padding:16px 28px;border-top:1px solid #EFE2BC;font-size:12px;color:#68756B;">
                Competition Period: <strong>${escapeHtml(COMPETITION_DATE_RANGE)}</strong> (IST)<br />
                Please keep your Tracking ID safe to check your submission status anytime.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

export async function sendRegistrationConfirmationEmail(registration) {
  if (!isEmailConfigured()) {
    return { sent: false, reason: 'SMTP is not configured on the server.' }
  }

  try {
    const trackingUrl = buildTrackingUrl(registration)
    const categoryLabel = formatCategory(registration.category)
    const languageLabel = formatLanguage(registration.language)
    const statusLabel = STATUS_LABELS[registration.status] || 'Submitted'

    const submissionRow =
      registration.category === 'essay' && registration.essayFile?.originalName
        ? `<tr><td style="padding:8px 0;color:#68756B;font-size:13px;">Word Document</td><td style="padding:8px 0;font-weight:600;font-size:13px;">${escapeHtml(registration.essayFile.originalName)}</td></tr>`
        : registration.instagramReelUrl
        ? `<tr><td style="padding:8px 0;color:#68756B;font-size:13px;">Instagram Reel</td><td style="padding:8px 0;font-weight:600;font-size:13px;"><a href="${escapeHtml(registration.instagramReelUrl)}" style="color:#102F70;word-break:break-all;">${escapeHtml(registration.instagramReelUrl)}</a></td></tr>`
        : ''

    const topicRow = registration.topic
      ? `<tr><td style="padding:8px 0;color:#68756B;font-size:13px;vertical-align:top;">Selected Topic</td><td style="padding:8px 0;font-weight:600;font-size:13px;">${escapeHtml(registration.topic)}</td></tr>`
      : ''

    const bodyHtml = `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">Assalamu Alaikum / Hello <strong>${escapeHtml(registration.name)}</strong>,</p>
      <p style="margin:0 0 18px;font-size:14.5px;line-height:1.6;color:#344339;">
        Thank you for registering for the <strong>Quran – Guide for Life</strong> competition. Your submission has been received successfully.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FCF6E4;border:1.5px solid #D6A52B;border-radius:12px;margin-bottom:20px;">
        <tr>
          <td style="padding:16px 20px;text-align:center;">
            <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#68756B;font-weight:700;">Your Tracking ID</span>
            <strong style="display:block;margin-top:4px;font-size:24px;letter-spacing:1.5px;color:#075B25;">${escapeHtml(registration.trackingId)}</strong>
          </td>
        </tr>
      </table>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #EFE2BC;border-bottom:1px solid #EFE2BC;">
        <tr><td style="padding:8px 0;color:#68756B;font-size:13px;width:36%;">Competition</td><td style="padding:8px 0;font-weight:600;font-size:13px;">${escapeHtml(categoryLabel)}</td></tr>
        <tr><td style="padding:8px 0;color:#68756B;font-size:13px;">Language</td><td style="padding:8px 0;font-weight:600;font-size:13px;">${escapeHtml(languageLabel)}</td></tr>
        ${topicRow}
        ${submissionRow}
        <tr><td style="padding:8px 0;color:#68756B;font-size:13px;">Current Status</td><td style="padding:8px 0;font-weight:700;font-size:13px;color:#075B25;">${escapeHtml(statusLabel)}</td></tr>
      </table>
      <p style="margin:18px 0 0;font-size:13.5px;color:#4C5A50;line-height:1.6;">
        You can check your live review status anytime using your Tracking ID and registered email address.
      </p>
    `

    const text = [
      `Assalamu Alaikum / Hello ${registration.name},`,
      '',
      'Your submission for Quran – Guide for Life has been received!',
      `Tracking ID: ${registration.trackingId}`,
      `Competition: ${categoryLabel}`,
      `Language: ${languageLabel}`,
      registration.topic ? `Topic: ${registration.topic}` : '',
      registration.essayFile?.originalName ? `Word Document: ${registration.essayFile.originalName}` : '',
      registration.instagramReelUrl ? `Instagram Reel: ${registration.instagramReelUrl}` : '',
      `Current Status: ${statusLabel}`,
      '',
      `Track your status here: ${trackingUrl}`,
      '',
      `Competition Period: ${COMPETITION_DATE_RANGE} (IST)`,
    ]
      .filter(Boolean)
      .join('\n')

    return await deliverEmail({
      toEmail: registration.email,
      toName: registration.name,
      subject: `Submission Confirmed – ${registration.trackingId} | Quran – Guide for Life`,
      text,
      html: renderEmailShell({
        preheader: `Your Tracking ID is ${registration.trackingId}. Track your submission status online.`,
        title: 'Registration Confirmed',
        bodyHtml,
        ctaLabel: 'Track Submission Status',
        ctaUrl: trackingUrl,
      }),
    })
  } catch (error) {
    console.error('Confirmation email failed:', error.message)
    return { sent: false, reason: error.message }
  }
}

export async function sendStatusUpdateEmail(registration, previousStatus) {
  if (!isEmailConfigured()) {
    return { sent: false, reason: 'SMTP is not configured on the server.' }
  }

  try {
    const trackingUrl = buildTrackingUrl(registration)
    const newLabel = STATUS_LABELS[registration.status] || registration.status
    const oldLabel = STATUS_LABELS[previousStatus] || previousStatus
    const noteBlock = registration.statusNote
      ? `<div style="margin:16px 0;padding:14px 16px;background-color:#FCF6E4;border-left:3.5px solid #D6A52B;border-radius:8px;font-size:13.5px;line-height:1.6;">
           <strong style="display:block;font-size:12px;text-transform:uppercase;color:#68756B;margin-bottom:4px;">Note from Organisers</strong>
           ${escapeHtml(registration.statusNote)}
         </div>`
      : ''

    const bodyHtml = `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">Assalamu Alaikum / Hello <strong>${escapeHtml(registration.name)}</strong>,</p>
      <p style="margin:0 0 18px;font-size:14.5px;line-height:1.6;color:#344339;">
        There is an update on your <strong>${escapeHtml(formatCategory(registration.category))}</strong> submission (Tracking ID: <strong>${escapeHtml(registration.trackingId)}</strong>).
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F3F9F5;border:1px solid #C6DEC9;border-radius:12px;margin-bottom:16px;">
        <tr>
          <td style="padding:16px 20px;">
            <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#68756B;font-weight:700;">Updated Status</span>
            <strong style="display:block;margin-top:4px;font-size:20px;color:#075B25;">${escapeHtml(newLabel)}</strong>
            ${previousStatus && previousStatus !== registration.status ? `<span style="display:block;margin-top:4px;font-size:12.5px;color:#68756B;">Previous status: ${escapeHtml(oldLabel)}</span>` : ''}
          </td>
        </tr>
      </table>
      ${noteBlock}
      <p style="margin:12px 0 0;font-size:13.5px;color:#4C5A50;line-height:1.6;">
        Click below to view your complete submission timeline.
      </p>
    `

    const text = [
      `Assalamu Alaikum / Hello ${registration.name},`,
      '',
      `Your submission status has been updated (${registration.trackingId}).`,
      `New Status: ${newLabel}`,
      registration.statusNote ? `Note: ${registration.statusNote}` : '',
      '',
      `Track your status here: ${trackingUrl}`,
    ]
      .filter(Boolean)
      .join('\n')

    return await deliverEmail({
      toEmail: registration.email,
      toName: registration.name,
      subject: `Status Update: ${newLabel} – ${registration.trackingId} | Quran – Guide for Life`,
      text,
      html: renderEmailShell({
        preheader: `Your submission status is now ${newLabel}.`,
        title: 'Submission Status Updated',
        bodyHtml,
        ctaLabel: 'View Status Timeline',
        ctaUrl: trackingUrl,
      }),
    })
  } catch (error) {
    console.error('Status update email failed:', error.message)
    return { sent: false, reason: error.message }
  }
}
