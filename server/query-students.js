import db from './src/database/db.js';

async function queryStudents() {
  try {
    const students = await db.prepare('SELECT id, student_no FROM students').all();
    console.log(students);
  } catch (error) {
    console.error('Error querying students:', error);
  }
}

queryStudents();
