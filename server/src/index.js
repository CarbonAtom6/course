import Koa from 'koa';
import Router from '@koa/router';
import cors from '@koa/cors';
import bodyParser from 'koa-bodyparser';
import serve from 'koa-static';
import send from 'koa-send';
import path from 'path';
import { initDatabase } from './database/init.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import courseRoutes from './routes/courses.js';
import studentRoutes from './routes/students.js';
import summaryRoutes from './routes/summary.js';
import staticRoutes from './routes/static.js';

async function startServer() {
  const app = new Koa();
  const router = new Router();

  await initDatabase();

  app.use(cors({ credentials: true }));
  app.use(bodyParser());

  // 托管静态资源
  const distPath = path.resolve('../client/dist');
  app.use(serve(distPath));

  app.use(async (ctx, next) => {
    try {
      await next();
    } catch (err) {
      const status = err.status || 500;
      ctx.status = status;
      ctx.body = { code: status, msg: err.message || '服务器内部错误', data: null };
      console.error(`[${new Date().toISOString()}] ${err.message}`);
    }
  });

  router.use('/api/auth', authRoutes.routes());
  router.use('/api/dashboard', dashboardRoutes.routes());
  router.use('/api/courses', courseRoutes.routes());
  router.use('/api/students', studentRoutes.routes());
  router.use('/api/summary', summaryRoutes.routes());
  router.use('/api/static', staticRoutes.routes());

  // 处理 SPA 路由
  app.use(async (ctx, next) => {
    if (ctx.path.startsWith('/api')) {
      await next();
    } else {
      await send(ctx, 'index.html', { root: distPath });
    }
  });

  app.use(router.routes());
  app.use(router.allowedMethods());

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`服务端已启动: http://localhost:${PORT}`);
  });
}

startServer();
