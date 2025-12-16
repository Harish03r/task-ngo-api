const express = require('express');
const router = express.Router();
const dashboardRoutes = require('./dashboard');
const reportsRoutes = require('./reports');

router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportsRoutes);

module.exports = router;
