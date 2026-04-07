const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Models
const Member = require('./models/Member');

// Configuration
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, './'))); // Serve static BI files

// Database Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ FitZone Intelligence Database: Connection Successful'))
  .catch(err => console.error('❌ Connection Failure:', err));

/**
 * API ENDPOINTS
 */

// 1. Global Member Discovery
app.get('/api/members', async (req, res) => {
  try {
    const members = await Member.find().limit(1000); // Limit for performance safety
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: 'Database Synchronization Error', details: err.message });
  }
});

// 2. Performance Aggregates (Optional logic for high-speed dashboarding)
app.get('/api/stats', async (req, res) => {
  try {
    const total = await Member.countDocuments();
    const active = await Member.countDocuments({ ExpiryDate: { $gte: new Date() } });
    const turnover = await Member.countDocuments({ RenewalStatus: 'At-Risk' });
    
    res.json({ total, active, turnover });
  } catch (err) {
    res.status(500).json({ error: 'Aggregate Calculation Error' });
  }
});

// 3. Executive Authentication
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  // Simple validation for the executive demo
  if (email === 'admin@fitzone.com' && password === 'fitzone123') {
    res.json({ success: true, token: 'FZ-SECURE-KEY-EXT-991' });
  } else {
    res.status(401).json({ success: false, error: 'Authorization Restricted' });
  }
});

// Root Route: Serve Login Portal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Internal Intelligence Core Error');
});

app.listen(PORT, () => {
  console.log(`🚀 FitZone BI Server: Operational on http://localhost:${PORT}`);
  console.log(`📡 Deployment Environment: ${process.env.NODE_ENV}`);
});
