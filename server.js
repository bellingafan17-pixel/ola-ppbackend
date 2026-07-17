const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ================================================
// CONFIGURATION - Load from environment variables
// ================================================
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

// Validate required environment variables
if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error('❌ Missing required environment variables:');
    console.error('   TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID must be set.');
    process.exit(1);
}

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ================================================
// ENDPOINT: Send message to Telegram
// ================================================
app.post('/api/telegram', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
        const response = await axios.post(url, {
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        });

        console.log('✅ Telegram message sent');
        res.json({ success: true, data: response.data });
    } catch (error) {
        console.error('❌ Telegram error:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Failed to send message to Telegram',
            details: error.response?.data || error.message
        });
    }
});

// ================================================
// SERVE FRONTEND (if you want to serve the HTML from here)
// ================================================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ================================================
// START SERVER
// ================================================
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📱 Telegram bot: ${TELEGRAM_BOT_TOKEN.substring(0, 10)}...`);
    console.log(`📱 Chat ID: ${TELEGRAM_CHAT_ID}`);
});