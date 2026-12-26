
const sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {
        const safeName = escapeHTML(userName);
        const safeEvent = escapeHTML(eventTitle);

        const bookingContent = `
        <table width="100%" cellpadding="0" cellspacing="0"
        style="margin:20px 0;">

            <tr>
                <td align="center"
                style="background:#fff0f7;
                border:1px solid #f5c4df;
                border-radius:16px;
                padding:30px 15px;">

                    <div style="font-size:55px; margin-bottom:15px;">
                        🎉
                    </div>

                    <h1 style="color:#c02675;
                    font-size:27px;
                    margin:0 0 10px;">
                        BOOKING CONFIRMED!
                    </h1>

                    <p style="color:#777080;
                    font-size:14px;
                    margin:0;">
                        Your next unforgettable experience awaits.
                    </p>

                    <div style="background:#ffffff;
                    border-radius:12px;
                    padding:22px 15px;
                    margin-top:25px;
                    border:1px solid #f3d5e6;">

                        <p style="color:#a13a75;
                        font-size:11px;
                        letter-spacing:2px;
                        font-weight:bold;
                        margin:0 0 12px;">
                            YOUR BOOKED EVENT
                        </p>

                        <h2 style="color:#26172f;
                        font-size:22px;
                        margin:0;
                        line-height:30px;">
                            ${safeEvent}
                        </h2>

                        <p style="color:#777080;
                        font-size:12px;
                        margin:15px 0 0;">
                            Successfully booked through GoVibe
                        </p>

                    </div>

                    <div style="margin-top:25px;
                    background:#fce7f3;
                    border-radius:30px;
                    padding:12px 25px;
                    display:inline-block;">

                        <span style="color:#be185d;
                        font-size:13px;
                        font-weight:bold;">
                            ✓ PAYMENT / BOOKING CONFIRMATION
                        </span>

                    </div>

                </td>
            </tr>
        </table>

        <p style="color:#555;
        font-size:15px;
        line-height:25px;
        text-align:center;">
            Hi <strong>${safeName}</strong>,<br><br>
            Thank you for choosing GoVibe!
            Your booking has been successfully confirmed.
            Get ready to create some amazing memories.
        </p>

        <p style="color:#c02675;
        font-size:14px;
        font-weight:bold;
        text-align:center;
        margin-top:25px;">
            Your experience. Your vibe. Your GoVibe! ❤️
        </p>
        `;

        const mailOptions = {
            from: {
                name: 'GoVibe',
                address: process.env.EMAIL_USER
            },
            to: userEmail,
            subject: `🎉 Booking Confirmed | ${safeEvent} - GoVibe`,
            html: emailTemplate(
                'You Are All Set!',
                'Your event booking is officially confirmed.',
                bookingContent,
                'Keep exploring amazing events with GoVibe. We cannot wait to see you there!'
            )
        };

        await transporter.sendMail(mailOptions);

        console.log('Booking email sent to', userEmail);

    } catch (error) {
        console.error('Error sending booking email:', error);
    }
};
