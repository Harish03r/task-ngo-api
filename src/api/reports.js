const express = require('express');
const router = express.Router();
const multer = require('multer');
const { reportsQueue } = require('../utils/queue');
const db = require('../database/client'); // Ensure DB client is imported

const upload = multer({ dest: 'uploads/' });

// POST /report
router.post('/', async (req, res) => {
  try {
    const { ngoId, month, peopleHelped, eventsConducted, fundsUtilized } = req.body;

    // Basic validation
    if (!ngoId || !month) {
      return res.status(400).json({ error: 'NGO ID and Month are required' });
    }

    // Upsert logic (Insert or Update if exists)
    const query = `
      INSERT INTO reports (ngo_id, month, people_helped, events_conducted, funds_utilized)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (ngo_id, month) 
      DO UPDATE SET 
        people_helped = EXCLUDED.people_helped,
        events_conducted = EXCLUDED.events_conducted,
        funds_utilized = EXCLUDED.funds_utilized;
    `;

    const values = [ngoId, month, peopleHelped || 0, eventsConducted || 0, fundsUtilized || 0];
    
    // Assuming db is imported correctly at the top. 
    // Note: In the previous setup, db was imported as const db = require('../database/client');
    // We need to make sure we use that.
    const db = require('../database/client');
    await db.query(query, values);

    res.status(201).json({ message: 'Report submitted successfully', data: req.body });
  } catch (error) {
    console.error('Error submitting report:', error);
    res.status(500).json({ error: 'Failed to submit report' });
  }
});

// POST /reports/upload
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const job = await reportsQueue.add('process-csv', {
      filePath: req.file.path,
      originalName: req.file.originalname
    });

    res.json({ message: 'File uploaded and processing started', jobId: job.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// GET /job-status/:id
router.get('/job-status/:id', async (req, res) => {
  try {
    const job = await reportsQueue.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    const state = await job.getState();
    const progress = job.progress;
    res.json({ id: job.id, state, progress });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching job status' });
  }
});

module.exports = router;
