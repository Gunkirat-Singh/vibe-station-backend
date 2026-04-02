const express = require('express');
const cors = require('cors');
const ytdl = require('@distube/ytdl-core');
const axios = require('axios');

const app = express();

// Allow your GitHub Pages site to talk to this server
app.use(cors({
    origin: '*' 
}));

// --- 1. SPOTUBE STRATEGY: Get Audio without Video/Ads ---
app.get('/api/stream/:videoId', (req, res) => {
    const videoId = req.params.videoId;
    try {
        const stream = ytdl(`https://www.youtube.com/watch?v=${videoId}`, {
            filter: 'audioonly', // Only grab audio, saves data and skips video ads
            quality: 'highestaudio'
        });
        
        res.setHeader('Content-Type', 'audio/mpeg');
        stream.pipe(res);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error streaming audio');
    }
});

// --- 2. METADATA STRATEGY: Fetch High-Res Album Art ---
app.get('/api/spotify/metadata', async (req, res) => {
    const query = req.query.q;
    try {
        // We use the iTunes API here because it is completely open and requires NO passwords or secret keys.
        const response = await axios.get(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&limit=1&entity=song`);
        
        if (response.data.results.length > 0) {
            // Get the high quality 600x600 artwork
            const artwork = response.data.results[0].artworkUrl100.replace('100x100bb', '600x600bb');
            res.json({ image: artwork });
        } else {
            res.json({ image: null });
        }
    } catch (err) {
        res.json({ image: null });
    }
});

// Health check to let your frontend know the server is alive
app.get('/api/health', (req, res) => {
    res.json({ ok: true, spotify: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Vibe Station Backend running on port ${PORT}`);
});
