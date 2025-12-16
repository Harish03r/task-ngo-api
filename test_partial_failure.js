const jobProcessor = require('./src/worker/jobProcessor');
const path = require('path');

// Mock Job Object
const mockJob = {
  id: 'test-job-1',
  data: {
    filePath: path.resolve(__dirname, 'test_data.csv')
  },
  updateProgress: async (progress) => {
    console.log(`[Job Progress]: ${progress}%`);
  }
};

async function runTest() {
  console.log('--- Starting Partial Failure Test ---');
  
  try {
    const result = await jobProcessor(mockJob);
    
    console.log('\n--- Test Complete ---');
    console.log('Result Summary:', result);
    
    if (result.processed === 2 && result.failed === 2) {
      console.log('\nSUCCESS: Correctly handled partial failures.');
    } else {
      console.log('\nFAILURE: Unexpected results.');
    }

  } catch (error) {
    console.error('Test script failed:', error);
  }
}

runTest();
