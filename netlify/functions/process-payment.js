const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER || 'latysfoundation@gmail.com',
        pass: process.env.EMAIL_PASSWORD
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Function to send donation receipt email
async function sendDonationReceipt(donationData) {
    try {
        const mailOptions = {
            from: `Laty's Foundation <${process.env.EMAIL_USER}>`,
            to: donationData.donor_email,
            subject: `Thank you for your donation to Laty's Foundation - Receipt #${donationData.donation_id}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: 'Montserrat', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
                        .container { max-width: 600px; margin: 20px auto; padding: 40px; background-color: #ffffff; color: #333333; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
                        .header { text-align: center; padding-bottom: 30px; border-bottom: 2px solid #f0f0f0; }
                        .logo { height: 50px; width: auto; }
                        .content { padding: 30px 0; }
                        .receipt-box { background: #f9f9f9; border: 1px solid #eeeeee; border-radius: 12px; padding: 25px; margin: 25px 0; }
                        .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eeeeee; }
                        .total-amount { font-size: 32px; font-weight: 900; color: #c8102e; text-align: center; margin: 20px 0; }
                        .footer { text-align: center; padding-top: 30px; color: #999; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; border-top: 2px solid #f0f0f0; }
                        h2 { color: #1a1a1a; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; font-size: 26px; margin-bottom: 15px; text-align: center; }
                        .highlight-box { background: #fff5f5; border-left: 4px solid #c8102e; padding: 20px; border-radius: 0 8px 8px 0; margin: 25px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header" style="background-color: #000000; padding: 30px; border-radius: 12px 12px 0 0; margin: -40px -40px 0 -40px;">
                            <img src="https://noahlatimer.ca/assets/main.png" alt="Laty's Foundation" style="height: 50px;">
                        </div>
                        
                        <div class="content">
                            <h2>Your <span style="color: #c8102e;">Impact</span> is Real.</h2>
                            <p style="text-align: center; color: #666; margin-bottom: 30px;">Thank you, ${donationData.donor_name}. Your donation helps us honor Noah's legacy by empowering young athletes to reach their full potential.</p>
                            
                            <div class="total-amount">$${donationData.amount.toFixed(2)} CAD</div>

                            <div class="receipt-box">
                                <p style="text-transform: uppercase; font-size: 10px; font-weight: 900; color: #c8102e; letter-spacing: 3px; margin: 0 0 20px 0;">Receipt #${donationData.donation_id}</p>
                                
                                <div class="detail-row">
                                    <span style="color: #999; text-transform: uppercase; font-size: 11px; font-weight: 900;">Date</span>
                                    <span style="color: #333; font-weight: 700;">${new Date(donationData.timestamp).toLocaleDateString()}</span>
                                </div>
                                <div class="detail-row">
                                    <span style="color: #999; text-transform: uppercase; font-size: 11px; font-weight: 900;">Transaction ID</span>
                                    <span style="color: #666; font-family: monospace; font-size: 12px;">${donationData.stripe_payment_intent.slice(-12)}</span>
                                </div>
                            </div>

                            ${donationData.message ? `
                                <div class="highlight-box">
                                    <h3 style="margin-top: 0; font-weight: 900; text-transform: uppercase; font-size: 12px; color: #1a1a1a;">Your Personal Note:</h3>
                                    <p style="color: #666; font-style: italic; margin-bottom: 0;">"${donationData.message}"</p>
                                </div>
                            ` : ''}
                            
                            <p style="text-align: center; color: #777; font-size: 13px;">As a non-profit organization, your contribution directly fuels scholarship programs and community athlete development.</p>
                        </div>
                        
                        <div class="footer">
                            Laty's Foundation<br>
                            Honoring a Legacy. Empowering the Future.<br>
                            <div style="margin-top: 15px;">
                                <a href="https://noahlatimer.ca" style="color: #c8102e; text-decoration: none;">noahlatimer.ca</a>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Donation receipt email sent successfully to:', donationData.donor_email);
        return true;
    } catch (error) {
        console.error('❌ ERROR sending donation receipt email:', error.message);
        console.error('Full error details:', error);
        return false;
    }
}

exports.handler = async (event, context) => {
    // Set CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
    };

    // Handle preflight request
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }

    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ success: false, error: 'Method not allowed' })
        };
    }

    try {
        const data = JSON.parse(event.body);
        console.log('Processing payment for amount:', data.amount);

        // Validate required fields
        if (!data.payment_method_id || !data.amount || !data.email) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: 'Missing required fields: payment_method_id, amount, or email'
                })
            };
        }

        // Create payment intent with Stripe
        const paymentIntent = await stripe.paymentIntents.create({
            amount: data.amount,
            currency: 'cad',
            payment_method: data.payment_method_id,
            confirmation_method: 'manual',
            confirm: true,
            return_url: `${process.env.URL || 'https://noahlatimer.ca'}/stripe-success.html`,
            metadata: {
                first_name: data.first_name || '',
                last_name: data.last_name || '',
                email: data.email,
                message: data.message || '',
                donation_type: 'custom'
            }
        });

        // Check payment status
        if (paymentIntent.status === 'succeeded') {
            const donationId = 'LATY-' + Date.now();

            // Prepare donation data
            const donationData = {
                donation_id: donationId,
                timestamp: new Date().toISOString(),
                amount: data.amount / 100, // Convert from cents to dollars
                stripe_payment_intent: paymentIntent.id,
                donor_name: `${data.first_name || ''} ${data.last_name || ''}`.trim(),
                donor_email: data.email,
                message: data.message || '',
                status: 'success'
            };

            // Send email receipt (BLOCKING - wait for it to complete)
            console.log('📧 Attempting to send email to:', donationData.donor_email);
            console.log('Email config - User:', process.env.EMAIL_USER);
            console.log('Email config - Password exists:', !!process.env.EMAIL_PASSWORD);

            try {
                await sendDonationReceipt(donationData);
                console.log('✅ Email sent successfully!');
            } catch (err) {
                console.error('❌ Email send failed but payment succeeded:', err.message);
                console.error('Error details:', err);
            }

            // Return success response
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    donation_id: donationId,
                    payment_intent_id: paymentIntent.id,
                    amount: data.amount / 100
                })
            };
        } else if (paymentIntent.status === 'requires_action') {
            // Payment requires additional authentication (3D Secure)
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: 'Payment requires additional authentication',
                    requires_action: true,
                    payment_intent_client_secret: paymentIntent.client_secret,
                    payment_intent_id: paymentIntent.id
                })
            };
        } else {
            // Payment failed
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: 'Payment failed. Please try again.'
                })
            };
        }

    } catch (error) {
        console.error('Error processing payment:', error);

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: error.message || 'Payment processing failed. Please try again.'
            })
        };
    }
};
