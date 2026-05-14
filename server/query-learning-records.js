import db from './src/database/db.js';

async function queryLearningRecords() {
  try {
    const records = await db.prepare('SELECT * FROM learning_records').all();
    console.log('Learning records:', records);
    console.log('Total learning records:', records.length);
  } catch (error) {
    console.error('Error querying learning records:', error);
  }
}

queryLearningRecords();
