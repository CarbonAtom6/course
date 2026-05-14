import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, '../../data/homework.db');

let db;
let initPromise;

// 初始化数据库
function initDb() {
  if (!initPromise) {
    initPromise = (async () => {
      const SQL = await initSqlJs({
        locateFile: file => `node_modules/sql.js/dist/${file}`
      });
      
      try {
        // 尝试读取现有数据库文件
        const dbBuffer = readFileSync(dbPath);
        db = new SQL.Database(dbBuffer);
      } catch (error) {
        // 如果文件不存在，创建新数据库
        db = new SQL.Database();
        // 保存空数据库文件
        writeFileSync(dbPath, Buffer.from(db.export()));
      }
      
      // 启用外键约束
      db.run('PRAGMA foreign_keys = ON');
      
      return db;
    })();
  }
  return initPromise;
}

// 包装 sql.js API 为 Promise 风格
const dbWrapper = {
  run: async (sql, ...params) => {
    await initDb();
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(sql);
        stmt.bind(params);
        const result = stmt.step();
        stmt.free();
        
        // 保存数据库到文件
        writeFileSync(dbPath, Buffer.from(db.export()));
        
        resolve({ lastInsertRowid: db.getRowsModified(), changes: db.getRowsModified() });
      } catch (err) {
        reject(err);
      }
    });
  },
  get: async (sql, ...params) => {
    await initDb();
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(sql);
        if (params.length > 0) {
          stmt.bind(params);
        }
        const columns = stmt.getColumnNames();
        const result = {};
        if (stmt.step()) {
          const row = stmt.get();
          columns.forEach((column, index) => {
            result[column] = row[index];
          });
        }
        stmt.free();
        resolve(result);
      } catch (err) {
        reject(err);
      }
    });
  },
  all: async (sql, ...params) => {
    await initDb();
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(sql);
        stmt.bind(params);
        const rows = [];
        const columns = stmt.getColumnNames();
        while (stmt.step()) {
          const row = stmt.get();
          const result = {};
          columns.forEach((column, index) => {
            result[column] = row[index];
          });
          rows.push(result);
        }
        stmt.free();
        resolve(rows);
      } catch (err) {
        reject(err);
      }
    });
  },
  prepare: (sql) => {
    return {
      run: (...params) => dbWrapper.run(sql, ...params),
      get: (...params) => dbWrapper.get(sql, ...params),
      all: (...params) => dbWrapper.all(sql, ...params)
    };
  }
};

export default dbWrapper;
