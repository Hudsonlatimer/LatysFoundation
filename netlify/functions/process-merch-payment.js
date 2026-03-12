const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const nodemailer = require('nodemailer');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// Email configuration
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER || 'latysfoundation@gmail.com',
        pass: process.env.EMAIL_PASSWORD
    }
});

async function sendOrderConfirmation(orderData) {
    try {
        const itemsHtml = orderData.items.map(item => `
            <div style="display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #eeeeee;">
                <div style="flex-grow: 1;">
                    <div style="font-weight: 900; text-transform: uppercase; letter-spacing: 1px; color: #1a1a1a; font-size: 14px;">${item.name}</div>
                    <div style="color: #999; font-size: 11px; text-transform: uppercase; font-weight: 700; margin-top: 4px;">Size ${item.size} × ${item.quantity}</div>
                </div>
                <div style="font-weight: 900; color: #c8102e;">$${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `).join('');

        const mailOptions = {
            from: `"Laty's Foundation" <${process.env.EMAIL_USER || 'Latysfoundation@gmail.com'}>`,
            to: orderData.customer.email,
            subject: `Your Fore Laty Order Confirmation - ${orderData.order_id}`,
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
                        .order-box { background: #f9f9f9; border: 1px solid #eeeeee; border-radius: 12px; padding: 25px; margin: 25px 0; }
                        .total-row { display: flex; justify-content: space-between; padding-top: 20px; margin-top: 10px; }
                        .total-label { font-weight: 900; text-transform: uppercase; color: #999; }
                        .total-amount { font-size: 24px; font-weight: 900; color: #1a1a1a; }
                        .next-steps { background: #fff5f5; border-left: 4px solid #c8102e; padding: 25px; border-radius: 0 8px 8px 0; margin: 30px 0; }
                        .footer { text-align: center; padding-top: 30px; color: #999; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; border-top: 2px solid #f0f0f0; }
                        h2 { color: #1a1a1a; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; font-size: 28px; margin-bottom: 10px; margin-top: 0; }
                        .highlight { color: #c8102e; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header" style="background-color: #000000; padding: 30px; border-radius: 12px 12px 0 0; margin: -40px -40px 0 -40px;">
                            <img src="https://noahlatimer.ca/assets/main.png" alt="Laty's Foundation" class="logo">
                        </div>
                        
                        <div class="content">
                            <h2>Order <span class="highlight">Confirmed</span>.</h2>
                            <p style="color: #666;">Thank you for securing your pieces from the Fore Laty event. Your support directly funds the Laty's Foundation Scholarships.</p>
                            
                            <div class="order-box">
                                <p style="text-transform: uppercase; font-size: 10px; font-weight: 900; color: #c8102e; letter-spacing: 3px; margin-bottom: 20px;">Order #${orderData.order_id}</p>
                                
                                ${itemsHtml}
                                
                                <div class="total-row">
                                    <span class="total-label">Subtotal</span>
                                    <span class="total-amount">$${orderData.amount.toFixed(2)}</span>
                                </div>
                            </div>
                            
                            <div class="next-steps">
                                <h3 style="margin-top: 0; font-weight: 900; text-transform: uppercase; font-size: 14px; letter-spacing: 1px; color: #1a1a1a;">What's Next?</h3>
                                <p style="color: #666; font-size: 13px; margin-bottom: 0;">Our team is currently preparing your order. Since these are <strong>limited edition pieces</strong> from the event, we're handling every item with extra care. You'll receive another email with delivery details.</p>
                            </div>
                            
                            <div style="background: #f9f9f9; padding: 25px; border-radius: 12px; border: 1px solid #eeeeee;">
                                <h3 style="margin-top: 0; font-weight: 900; text-transform: uppercase; font-size: 12px; color: #999;">Shipping To:</h3>
                                <p style="margin-bottom: 0; color: #1a1a1a; font-weight: 700;">${orderData.customer.name}<br>
                                <span style="color: #666; font-weight: 400;">${orderData.customer.address}${orderData.customer.apt ? ', ' + orderData.customer.apt : ''}<br>
                                ${orderData.customer.city}, ${orderData.customer.province} ${orderData.customer.postal_code || ''}<br>
                                Phone: ${orderData.customer.phone || 'N/A'}</span></p>
                            </div>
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
        return true;
    } catch (error) {
        console.error('Email Error:', error);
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

    if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
    if (event.httpMethod !== 'POST') return { statusCode: 405, headers };

    try {
        const data = JSON.parse(event.body);

        // 1. Halifax Region Check
        const city = (data.city || '').trim().toLowerCase();
        const allowedCities = ['halifax', 'dartmouth', 'bedford'];
        if (!allowedCities.some(c => city.includes(c))) {
            return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: 'Orders restricted to Halifax, Dartmouth, and Bedford.' }) };
        }

        // 2. Inventory Check
        for (const item of data.items) {
            const itemId = item.id + (item.id === 'laty-shirt' ? `-${item.size}` : '');
            const { data: invItem, error: invError } = await supabase.from('merch_inventory').select('stock').eq('id', itemId).single();
            if (invError || !invItem || invItem.stock < item.quantity) {
                return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: `Sorry, ${item.name} is out of stock.` }) };
            }
        }

        // 3. Process Stripe Payment
        const paymentIntent = await stripe.paymentIntents.create({
            amount: data.amount,
            currency: 'cad',
            payment_method: data.payment_method_id,
            confirmation_method: 'manual',
            confirm: true,
            return_url: `${process.env.URL || 'https://noahlatimer.ca'}/merch-success.html`,
            metadata: { name: data.name, email: data.email, order_type: 'merch_direct' }
        });

        if (paymentIntent.status === 'succeeded') {
            const orderId = 'LATY-ORD-' + Date.now();

            // 4. Update Supabase: Insert Order
            const { error: orderError } = await supabase.from('merch_orders').insert([{
                order_id: orderId,
                customer_name: data.name,
                customer_email: data.email,
                address: data.address,
                city: data.city,
                province: data.province,
                items: data.items,
                total_amount: data.amount,
                payment_intent_id: paymentIntent.id
            }]);

            if (orderError) console.error('Supabase Order Error:', orderError);

            // 5. Update Supabase: Decrement Inventory
            for (const item of data.items) {
                const itemId = item.id + (item.id === 'laty-shirt' ? `-${item.size}` : '');
                const { data: currentInv } = await supabase.from('merch_inventory').select('stock').eq('id', itemId).single();
                await supabase.from('merch_inventory').update({ stock: Math.max(0, currentInv.stock - item.quantity) }).eq('id', itemId);
            }

            // 6. Send Confirmation Email
            await sendOrderConfirmation({
                order_id: orderId,
                amount: data.amount / 100,
                customer: { name: data.name, email: data.email, address: data.address, city: data.city, province: data.province },
                items: data.items
            });

            return { statusCode: 200, headers, body: JSON.stringify({ success: true, order_id: orderId }) };
        } else if (paymentIntent.status === 'requires_action') {
            return { statusCode: 200, headers, body: JSON.stringify({ success: false, requires_action: true, client_secret: paymentIntent.client_secret }) };
        } else {
            return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: 'Payment failed' }) };
        }
    } catch (error) {
        console.error('Processing Error:', error);
        return { statusCode: 500, headers, body: JSON.stringify({ success: false, error: error.message }) };
    }
};
