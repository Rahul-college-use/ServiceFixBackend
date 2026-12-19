// utils/notify.js
const nodemailer = require('nodemailer');
const axios = require('axios');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.sendEmail = async (to, subject, text) => {
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to,
            subject,
            text
        });
        console.log(`Email sent to ${to}`);
    } catch (err) {
        console.error('Email Error:', err.message);
    }
};

// 2. WhatsApp Sender (Meta WhatsApp Cloud API)
exports.sendWhatsApp = async (mobile, message) => {
    try {
        const formattedNumber = mobile.length === 10 ? `91${mobile}` : mobile;

        if (!process.env.WHATSAPP_TOKEN || !process.env.WHATSAPP_PHONE_ID) {
            console.log(`\n[WHATSAPP DEMO -> ${formattedNumber}]:\n${message}\n`);
            return true;
        }

        await axios.post(
            `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
            {
                messaging_product: 'whatsapp',
                to: formattedNumber,
                type: 'text',
                text: { body: message }
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        console.log(`WhatsApp sent to ${formattedNumber}`);
        return true;
    } catch (err) {
        console.error('WhatsApp Error:', err.response?.data || err.message);
        return false;
    }
};