require('dotenv').config();

// ==========================================
// GOOGLE APPS SCRIPT EMAIL SERVICE
// ==========================================

const transporter = {
    sendMail: async ({ from, to, subject, html }) => {
        if (!process.env.MAIL_SCRIPT_URL || !process.env.MAIL_SECRET) {
            throw new Error('MAIL_SCRIPT_URL or MAIL_SECRET missing');
        }

        if (!to || !subject || !html) {
            throw new Error('Email recipient, subject or content missing');
        }

        const response = await fetch(process.env.MAIL_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                secret: process.env.MAIL_SECRET,
                name: from?.name || 'GoVibe',
                to,
                subject,
                html
            }),
            signal: AbortSignal.timeout(30000)
        });

        const result = await response.text();

        console.log('Apps Script status:', response.status);
        console.log('Apps Script response:', result.slice(0, 300));

        if (!response.ok || result.trim() !== 'ok') {
            throw new Error(`Email delivery failed: ${result.slice(0, 300)}`);
        }

        return true;
    }
};

// ==========================================
// HTML ESCAPE
// ==========================================

const escapeHTML = (value = '') =>
    String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);

// ==========================================
// EMAIL TEMPLATE
// ==========================================

const emailTemplate = (heading, message, content, footer) => `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
</head>

<body style="margin:0;padding:0;background:#f4f1f8;font-family:Arial,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0"
style="background:#f4f1f8;padding:35px 12px;">

<tr>
<td align="center">

<table width="100%" cellpadding="0" cellspacing="0"
style="max-width:520px;background:#ffffff;border-radius:18px;overflow:hidden;">

<tr>
<td align="center" style="background:#21152f;padding:30px 20px;">

<h1 style="margin:0;color:#ff70b7;font-size:34px;letter-spacing:2px;">
✦ GoVibe
</h1>

<p style="color:#e8d9ee;font-size:11px;letter-spacing:3px;">
EVENTS. EXPERIENCES. MEMORIES.
</p>

</td>
</tr>

<tr>
<td align="center" style="padding:38px 25px 25px;">

<h2 style="color:#24152f;font-size:27px;">
${heading}
</h2>

<p style="color:#777080;font-size:15px;line-height:25px;">
${message}
</p>

${content}

</td>
</tr>

<tr>
<td align="center" style="background:#faf7fc;padding:25px 20px;">

<p style="color:#777080;font-size:12px;line-height:20px;">
${footer}
</p>

<p style="color:#c02675;font-size:14px;font-weight:bold;">
With love, Team GoVibe ❤️
</p>

<p style="color:#aaa;font-size:11px;">
© ${new Date().getFullYear()} GoVibe. All rights reserved.
</p>

</td>
</tr>

</table>
</td>
</tr>
</table>

</body>
</html>
`;

// ==========================================
// OTP EMAIL
// ==========================================

const sendOTPEmail = async (userEmail, otp, type) => {
    try {
        if (!userEmail || !/^\S+@\S+\.\S+$/.test(userEmail)) {
            throw new Error('Invalid recipient email');
        }

        if (!/^\d{6}$/.test(String(otp))) {
            throw new Error('OTP must contain exactly 6 digits');
        }

        const isAccount = type === 'account_verification';
        const isReset = type === 'password_reset';

        const title = isReset
            ? 'Reset Your Password'
            : isAccount
                ? 'Verify Your Email'
                : 'Confirm Your Booking';

        const message = isReset
            ? 'Use this code to reset your GoVibe password.'
            : isAccount
                ? 'Welcome to GoVibe! Verify your email to activate your account.'
                : 'Use this code to confirm your event booking.';

        const content = `
        <div style="background:#fff0f7;border:2px dashed #e879b9;
        border-radius:15px;padding:25px 15px;margin:25px 0;">

            <p style="color:#a13a75;font-size:12px;font-weight:bold;
            letter-spacing:3px;">
                YOUR VERIFICATION CODE
            </p>

            <div style="font-size:38px;font-weight:900;
            color:#c02675;letter-spacing:10px;padding:10px 0;">
                ${escapeHTML(otp)}
            </div>

            <p style="color:#a13a75;font-size:12px;">
                ONE TIME PASSWORD
            </p>
        </div>

        <p style="color:#777080;font-size:14px;">
            This OTP expires in <strong>5 minutes.</strong>
        </p>

        <div style="background:#fff8ed;border-radius:10px;padding:15px;">
            <p style="color:#9a6b35;font-size:12px;">
                Never share this OTP with anyone.
            </p>
        </div>
        `;

        await transporter.sendMail({
            from: {
                name: 'GoVibe',
                address: process.env.EMAIL_USER
            },
            to: userEmail,
            subject: `${title} | GoVibe`,
            html: emailTemplate(
                title,
                message,
                content,
                "If you didn't request this code, ignore this email."
            )
        });

        console.log(`OTP email delivered successfully to ${userEmail}`);
        return true;

    } catch (error) {
        console.error('OTP EMAIL ERROR:', error.message);
        throw error;
    }
};

// ==========================================
// BOOKING CONFIRMATION EMAIL
// ==========================================

const sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {
        const content = `
        <div style="background:#fff0f7;border:1px solid #f5c4df;
        border-radius:16px;padding:30px 15px;margin:20px 0;">

            <div style="font-size:55px;">🎉</div>

            <h1 style="color:#c02675;">BOOKING CONFIRMED!</h1>

            <h2 style="color:#26172f;">
                ${escapeHTML(eventTitle)}
            </h2>

            <p style="color:#555;">
                Hi <strong>${escapeHTML(userName)}</strong>,
                thank you for choosing GoVibe!
            </p>
        </div>
        `;

        await transporter.sendMail({
            from: {
                name: 'GoVibe',
                address: process.env.EMAIL_USER
            },
            to: userEmail,
            subject: `Booking Confirmed | ${eventTitle} - GoVibe`,
            html: emailTemplate(
                'You Are All Set!',
                'Your event booking is officially confirmed.',
                content,
                'Keep exploring amazing events with GoVibe!'
            )
        });

        console.log('Booking email delivered:', userEmail);
        return true;

    } catch (error) {
        console.error('BOOKING EMAIL ERROR:', error.message);
        throw error;
    }
};

module.exports = {
    sendBookingEmail,
    sendOTPEmail
};