const dotenv = require('dotenv');

dotenv.config();

// Sends mail over HTTPS through a Google Apps Script (works on Render's free plan)
const transporter = {
    sendMail: async ({ from, to, subject, html }) => {
        const response = await fetch(process.env.MAIL_SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify({ secret: process.env.MAIL_SECRET, name: from.name, to, subject, html }),
            signal: AbortSignal.timeout(20000)
        });
        const result = await response.text();
        if (result !== 'ok') throw new Error(`Mail script failed: ${result.slice(0, 200)}`);
    }
};

// Escape HTML content
const escapeHTML = (value = '') =>
    String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);

// Common GoVibe email template
const emailTemplate = (heading, message, content, footer) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background:#f4f1f8; font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1f8; padding:35px 12px;">
<tr>
<td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px; background:#ffffff; border-radius:18px; overflow:hidden;">

<!-- HEADER -->
<tr>
<td align="center" style="background:#21152f; padding:30px 20px;">
<h1 style="margin:0; color:#ff70b7; font-size:34px; letter-spacing:2px;">✦ GoVibe</h1>
<p style="color:#e8d9ee; font-size:11px; letter-spacing:3px; margin:10px 0 0;">EVENTS. EXPERIENCES. MEMORIES.</p>
</td>
</tr>

<!-- MAIN CONTENT -->
<tr>
<td align="center" style="padding:38px 25px 25px;">
<h2 style="color:#24152f; font-size:27px; margin:0 0 15px;">${heading}</h2>
<p style="color:#777080; font-size:15px; line-height:25px; margin:0 0 25px;">${message}</p>
${content}
</td>
</tr>

<!-- FOOTER -->
<tr>
<td align="center" style="background:#faf7fc; padding:25px 20px;">
<p style="color:#777080; font-size:12px; line-height:20px; margin:0;">${footer}</p>
<p style="color:#c02675; font-size:14px; font-weight:bold; margin:18px 0 5px;">With love, Team GoVibe ❤️</p>
<p style="color:#aaa; font-size:11px; margin:8px 0 0;">© ${new Date().getFullYear()} GoVibe. All rights reserved.</p>
</td>
</tr>

</table>
</td>
</tr>
</table>
</body>
</html>
`;

// BOOKING CONFIRMATION EMAIL
const sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {
        const safeName = escapeHTML(userName);
        const safeEvent = escapeHTML(eventTitle);

        const bookingContent = `
            <div style="background:#fff0f7; border:1px solid #f5c4df; border-radius:16px; padding:30px 15px; margin:20px 0;">
                <div style="font-size:55px; margin-bottom:15px;">🎉</div>
                <h1 style="color:#c02675; font-size:27px; margin:0 0 10px;">BOOKING CONFIRMED!</h1>
                <p style="color:#777080; font-size:14px; margin:0;">Your next unforgettable experience awaits.</p>
                <div style="background:#ffffff; border:1px solid #f3d5e6; border-radius:12px; padding:22px 15px; margin-top:25px;">
                    <p style="color:#a13a75; font-size:11px; letter-spacing:2px; font-weight:bold; margin:0 0 12px;">YOUR BOOKED EVENT</p>
                    <h2 style="color:#26172f; font-size:22px; line-height:30px; margin:0;">${safeEvent}</h2>
                    <p style="color:#777080; font-size:12px; margin:15px 0 0;">Successfully booked through GoVibe</p>
                </div>
            </div>
            <p style="color:#555; font-size:15px; line-height:25px; text-align:center;">
                Hi <strong>${safeName}</strong>,<br><br>
                Thank you for choosing GoVibe! Get ready to create some amazing memories.
            </p>
            <p style="color:#c02675; font-size:14px; font-weight:bold; text-align:center; margin-top:25px;">
                Your experience. Your vibe. Your GoVibe! ❤️
            </p>
        `;

        await transporter.sendMail({
            from: { name: 'GoVibe', address: process.env.EMAIL_USER },
            to: userEmail,
            subject: `🎉 Booking Confirmed | ${eventTitle} - GoVibe`,
            html: emailTemplate(
                'You Are All Set!',
                'Your event booking is officially confirmed.',
                bookingContent,
                'Keep exploring amazing events with GoVibe. We cannot wait to see you there!'
            )
        });

        console.log('Booking email sent to', userEmail);
    } catch (error) {
        console.error('Error sending booking email:', error);
    }
};

// OTP EMAIL (sign up, booking and password reset)
const sendOTPEmail = async (userEmail, otp, type) => {
    try {
        const isAccount = type === 'account_verification';
        const isReset = type === 'password_reset';

        const title = isReset
            ? 'Reset Your Password'
            : isAccount ? 'Verify Your Email' : 'Confirm Your Booking';

        const message = isReset
            ? 'Use the verification code below to set a new password for your GoVibe account.'
            : isAccount
                ? 'Welcome to GoVibe! Enter the verification code below to activate your account and start discovering amazing events.'
                : 'You are just one step away! Use the verification code below to confirm your event booking.';

        const otpContent = `
            <div style="background:#fff0f7; border:2px dashed #e879b9; border-radius:15px; padding:25px 15px; margin:25px 0;">
                <p style="color:#a13a75; font-size:12px; font-weight:bold; letter-spacing:3px; margin:0 0 15px;">YOUR VERIFICATION CODE</p>
                <div style="font-size:38px; font-weight:900; color:#c02675; letter-spacing:10px; padding:10px 0; word-break:break-all;">${escapeHTML(otp)}</div>
                <p style="color:#a13a75; font-size:12px; margin:12px 0 0;">ONE TIME PASSWORD (OTP)</p>
            </div>
            <p style="color:#777080; font-size:14px; line-height:22px;">
                ⏳ This verification code expires in <strong style="color:#c02675;">5 minutes.</strong>
            </p>
            <div style="background:#fff8ed; border-radius:10px; padding:15px; margin-top:22px;">
                <p style="color:#9a6b35; font-size:12px; line-height:20px; margin:0;">
                    🔒 <strong>Security Reminder</strong><br>
                    Never share this OTP with anyone. GoVibe will never ask you to reveal your code.
                </p>
            </div>
        `;

        await transporter.sendMail({
            from: { name: 'GoVibe', address: process.env.EMAIL_USER },
            to: userEmail,
            subject: `${title} | GoVibe`,
            html: emailTemplate(
                title,
                message,
                otpContent,
                "If you didn't request this verification code, you can safely ignore this email."
            )
        });

        console.log(`OTP sent to ${userEmail} for ${type}`);
    } catch (error) {
        console.error('Error sending OTP email:', error);
    }
};

module.exports = {
    sendBookingEmail,
    sendOTPEmail
};