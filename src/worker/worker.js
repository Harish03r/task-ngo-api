require('dotenv').config();
const { Worker } = require('bullmq');
const { connection } = require('../utils/queue');
const jobProcessor = require('./jobProcessor');

const worker = new Worker('reports-queue', jobProcessor, { connection });

worker.on('completed', job => {
  console.log(`Job ${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
  console.log(`Job ${job.id} has failed with ${err.message}`);
});

console.log('Worker started...');
