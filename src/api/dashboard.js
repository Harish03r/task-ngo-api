const express = require('express');
const router = express.Router();
const db = require('../database/client');

// GET /dashboard
router.get('/', async (req, res) => {
  try {
    const { month } = req.query;
    let query = `
      SELECT 
        COUNT(DISTINCT ngo_id) as total_ngos,
        SUM(people_helped) as total_people_helped,
        SUM(events_conducted) as total_events_conducted,
        SUM(funds_utilized) as total_funds_utilized
      FROM reports
    `;
    
    const params = [];
    if (month) {
      query += ` WHERE month = $1`;
      params.push(month);
    }

    const result = await db.query(query, params);
    const stats = result.rows[0];

    res.json({
      totalReports: parseInt(stats.total_ngos || 0), // Using total_ngos as proxy for reports in this context
      totalPeopleHelped: parseInt(stats.total_people_helped || 0),
      totalEventsConducted: parseInt(stats.total_events_conducted || 0),
      totalFundsUtilized: parseFloat(stats.total_funds_utilized || 0),
      month: month || 'All Time'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
