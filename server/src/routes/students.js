import Router from '@koa/router';
import db from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { success, fail } from '../utils/response.js';

const router = new Router();

router.get('/', authenticateToken, async (ctx) => {
  const { keyword = '', className = '', status = '', courseId = '', page = 1, pageSize = 10 } = ctx.query;
  const offset = (Number(page) - 1) * Number(pageSize);

  let where = 'WHERE 1=1';
  const params = [];

  if (keyword) {
    where += ' AND (name LIKE ? OR student_no LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  if (className) {
    where += ' AND class_name = ?';
    params.push(className);
  }
  if (status) {
    where += ' AND status = ?';
    params.push(status);
  }

  let rows = await db.prepare(`SELECT * FROM students ${where} ORDER BY created_at DESC`).all(...params);

  if (courseId) {
    rows = rows.filter(s => {
      const ids = JSON.parse(s.course_ids || '[]');
      return ids.includes(Number(courseId));
    });
  }

  const total = rows.length;
  const list = rows.slice(offset, offset + Number(pageSize)).map(s => ({
    ...s,
    course_ids: JSON.parse(s.course_ids || '[]'),
  }));

  success(ctx, { list, total, page: Number(page), pageSize: Number(pageSize) });
});

router.get('/classes', authenticateToken, async (ctx) => {
  const classes = (await db.prepare("SELECT DISTINCT class_name FROM students WHERE class_name != '' ORDER BY class_name")
    .all())
    .map(r => r.class_name);
  success(ctx, classes);
});

router.get('/:id', authenticateToken, async (ctx) => {
  const student = await db.prepare('SELECT * FROM students WHERE id = ?').get(ctx.params.id);
  if (!student) {
    return fail(ctx, 404, '学生不存在');
  }
  student.course_ids = JSON.parse(student.course_ids || '[]');

  const courses = await db.prepare('SELECT id, name FROM courses').all();
  const enrolledCourses = courses.filter(c => student.course_ids.includes(c.id));

  success(ctx, { ...student, enrolledCourses });
});

router.post('/', authenticateToken, async (ctx) => {
  const { name, student_no, class_name, phone, email, status, course_ids = [] } = ctx.request.body;

  if (!name || !student_no) {
    return fail(ctx, 400, '姓名和学号不能为空');
  }

  const existing = await db.prepare('SELECT * FROM students WHERE student_no = ?').get(student_no);
  if (existing) {
    return fail(ctx, 400, '学号已存在');
  }

  const result = await db.prepare(`
    INSERT INTO students (name, student_no, class_name, phone, email, status, course_ids)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(name, student_no, class_name || '', phone || '', email || '', status || 'active', JSON.stringify(course_ids));

  const student = await db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid);
  student.course_ids = JSON.parse(student.course_ids || '[]');

  await updateCourseCounts();
  ctx.status = 201;
  success(ctx, student);
});

router.put('/:id', authenticateToken, async (ctx) => {
  const existing = await db.prepare('SELECT * FROM students WHERE id = ?').get(Number(ctx.params.id));
  if (!existing) {
    return fail(ctx, 404, '学生不存在');
  }

  const { name, student_no, class_name, phone, email, status, course_ids = [] } = ctx.request.body;

  const studentNoToCheck = student_no ?? existing.student_no;

  if (!name || !studentNoToCheck) {
    return fail(ctx, 400, '姓名和学号不能为空');
  }

  console.log('Checking duplicate for student_no:', studentNoToCheck, 'and id:', Number(ctx.params.id));
  const duplicate = await db.prepare('SELECT * FROM students WHERE student_no = ? AND id != ?').get(studentNoToCheck, Number(ctx.params.id));
  console.log('Duplicate found:', duplicate);
  if (duplicate && Object.keys(duplicate).length > 0) {
    return fail(ctx, 400, '学号已存在');
  }

  await db.prepare(`
    UPDATE students SET name = ?, student_no = ?, class_name = ?, phone = ?, email = ?, status = ?, course_ids = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    name ?? existing.name,
    student_no ?? existing.student_no,
    class_name ?? existing.class_name,
    phone ?? existing.phone,
    email ?? existing.email,
    status ?? existing.status,
    JSON.stringify(course_ids ?? JSON.parse(existing.course_ids || '[]')),
    Number(ctx.params.id)
  );

  const student = await db.prepare('SELECT * FROM students WHERE id = ?').get(ctx.params.id);
  student.course_ids = JSON.parse(student.course_ids || '[]');

  await updateCourseCounts();
  success(ctx, student);
});

router.delete('/:id', authenticateToken, async (ctx) => {
  const existing = await db.prepare('SELECT * FROM students WHERE id = ?').get(Number(ctx.params.id));
  if (!existing) {
    return fail(ctx, 404, '学生不存在');
  }

  await db.prepare('DELETE FROM students WHERE id = ?').run(ctx.params.id);
  await updateCourseCounts();
  success(ctx, null, '删除成功');
});

async function updateCourseCounts() {
  const courses = await db.prepare('SELECT id FROM courses').all();
  const students = await db.prepare('SELECT course_ids FROM students').all();

  for (const course of courses) {
    const count = students.filter(s => {
      const ids = JSON.parse(s.course_ids || '[]');
      return ids.includes(course.id);
    }).length;
    await db.prepare('UPDATE courses SET student_count = ? WHERE id = ?').run(count, course.id);
  }
}

export default router;
