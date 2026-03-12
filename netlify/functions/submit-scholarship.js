const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    },
    tls: {
        rejectUnauthorized: false
    }
});

async function sendScholarshipConfirmation(scholarshipData) {
    try {
        const mailOptions = {
            from: `Laty's Foundation <${process.env.EMAIL_USER}>`,
            to: scholarshipData.email,
            subject: 'Scholarship Application Received - Laty\'s Foundation',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #c8102e; color: white; padding: 20px; text-align: center; }
                        .content { padding: 20px; background: #f9f9f9; }
                        .info-box { background: white; padding: 20px; margin: 20px 0; border-left: 4px solid #c8102e; }
                        .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Laty's Foundation</h1>
                            <p>Scholarship Application Confirmation</p>
                        </div>
                        <div class="content">
                            <h2>Dear ${scholarshipData.first_name} ${scholarshipData.last_name},</h2>
                            <p>Thank you for applying to the Laty's Foundation Scholarship Program! We have successfully received your application.</p>

                            <div class="info-box">
                                <h3>Application Details</h3>
                                <p><strong>Name:</strong> ${scholarshipData.first_name} ${scholarshipData.last_name}</p>
                                <p><strong>Email:</strong> ${scholarshipData.email}</p>
                                <p><strong>Submitted:</strong> ${new Date().toLocaleDateString()}</p>
                            </div>

                            <h3>What Happens Next?</h3>
                            <ol>
                                <li>Our team will review all applications</li>
                                <li>Finalists will be contacted for interviews</li>
                                <li>Winners will be announced and notified</li>
                            </ol>

                            <p>We appreciate your patience during the review process. If you have any questions, please don't hesitate to contact us.</p>

                            <p>Best regards,<br>
                            The Laty's Foundation Team</p>
                        </div>
                        <div class="footer">
                            <p>Laty's Foundation | Honoring a Legacy. Empowering the Future.</p>
                            <p>Contact: ${process.env.CHARITY_EMAIL} | ${process.env.CHARITY_PHONE}</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Scholarship confirmation email sent to:', scholarshipData.email);
        return true;
    } catch (error) {
        console.error('Error sending scholarship confirmation email:', error);
        return false;
    }
}

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ success: false, error: 'Method not allowed' })
        };
    }

    try {
        const data = JSON.parse(event.body);
        await sendScholarshipConfirmation(data);

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true })
        };
    } catch (error) {
        console.error('Error processing scholarship submission:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ success: false, error: error.message })
        };
    }
};
