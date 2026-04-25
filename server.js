require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.error('ERROR: ANTHROPIC_API_KEY is not set in .env');
  process.exit(1);
}

app.use(express.json({ limit: '10mb' }));

// Serve the WAM Agent HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'WAM_Agent.html'));
});

// Proxy endpoint — keeps API key server-side
app.post('/api/generate', async (req, res) => {
  try {
    const { model, max_tokens, system, messages } = req.body;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ model, max_tokens, system, messages })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);

  } catch (err) {
    console.error('Proxy error:', err);
    res.status(500).json({ error: { message: err.message } });
  }
});

app.listen(PORT, () => {
  console.log(`WAM Agent running at http://localhost:${PORT}`);
  console.log(`Share with your team at http://YOUR_IP:${PORT}`);
});
