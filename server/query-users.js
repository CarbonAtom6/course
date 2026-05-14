import db from './src/database/db.js';

async function queryUsers() {
  try {
    const users = await db.prepare('SELECT * FROM users').all();
    console.log('Users:', users);
    console.log('Total users:', users.length);
  } catch (error) {
    console.error('Error querying users:', error);
  }
}

queryUsers();