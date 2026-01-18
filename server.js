// Simple Node.js Express server to proxy Claude API requests
// This avoids CORS issues and keeps the API key secure

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

// Load API key from environment variable
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY;
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

// Validate API key is configured
if (!CLAUDE_API_KEY) {
    console.error('❌ ERROR: CLAUDE_API_KEY not found in environment variables');
    console.error('Please create a .env file with your API key (see .env.example)');
    process.exit(1);
}

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json({ limit: '10mb' })); // Parse JSON bodies
app.use(express.static('.')); // Serve static files from current directory

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Proxy endpoint for Claude API
app.post('/api/claude', async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        console.log('Sending request to Claude API...');

        const response = await fetch(CLAUDE_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': CLAUDE_API_KEY,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-opus-4-5-20251101',
                max_tokens: 4096,
                messages: [{
                    role: 'user',
                    content: prompt
                }]
            })
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('Claude API error:', error);
            return res.status(response.status).json({
                error: error.error?.message || 'API request failed'
            });
        }

        const data = await response.json();
        console.log('Successfully received response from Claude API');

        res.json({ response: data.content[0].text });

    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({
            error: error.message || 'Internal server error'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`\n✅ Ad Diagnostica Server Running!`);
    console.log(`📡 Server: http://localhost:${PORT}`);
    console.log(`🏥 Open http://localhost:${PORT}/index.html in your browser\n`);
});
