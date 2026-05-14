# 课程管理系统

## 项目简介

本项目是一个课程管理系统，用于管理课程、学生和学习记录。系统采用前后端分离架构，前端使用 React + TypeScript + Ant Design + Tailwind CSS，后端使用 Node.js + Koa + better-sqlite3。

## 技术栈

### 前端
- **框架**：React 18
- **语言**：TypeScript
- **构建工具**：Vite
- **UI 库**：Ant Design
- **样式**：Tailwind CSS
- **图表**：Chart.js、react-chartjs-2
- **HTTP 客户端**：Axios

### 后端
- **运行环境**：Node.js
- **Web 框架**：Koa
- **路由**：@koa/router
- **数据库**：better-sqlite3
- **认证**：jsonwebtoken
- **密码加密**：bcryptjs
- **CORS**：@koa/cors

## 项目结构

```
week03/homework/
├── course/
│   ├── client/          # 前端项目
│   │   ├── public/      # 静态资源
│   │   ├── src/         # 源代码
│   │   │   ├── api/     # API 调用
│   │   │   ├── components/  # 组件
│   │   │   ├── context/     # 上下文
│   │   │   ├── pages/       # 页面
│   │   │   ├── App.tsx      # 应用入口
│   │   │   ├── index.css    # 全局样式
│   │   │   └── main.tsx     # 主入口
│   │   ├── package.json     # 前端依赖
│   │   └── vite.config.ts   # Vite 配置
│   ├── server/          # 后端项目
│   │   ├── data/        # 数据文件
│   │   ├── src/         # 源代码
│   │   │   ├── database/    # 数据库操作
│   │   │   ├── middleware/  # 中间件
│   │   │   ├── routes/      # 路由
│   │   │   ├── utils/       # 工具函数
│   │   │   └── index.js     # 服务入口
│   │   └── package.json     # 后端依赖
│   └── README.md        # 项目说明
└── README.md            # 作业说明
```

## 快速开始

### 1. 安装依赖

#### 前端依赖
```bash
cd course/client
npm install
```

#### 后端依赖
```bash
cd course/server
npm install
```

### 2. 启动服务

#### 启动后端服务
```bash
cd course/server
npm run dev
```

后端服务将在 http://localhost:3000 启动。

#### 启动前端开发服务器
```bash
cd course/client
npm run dev
```

前端开发服务器将在 http://localhost:5173 启动。

### 3. 构建前端

```bash
cd course/client
npm run build
```

构建完成后，前端静态文件将位于 `client/dist` 目录，后端服务器会自动托管这些文件。

## 功能说明

### 1. 登录
- 使用账号 `admin` 和密码 `admin123` 登录系统
- 登录成功后，系统会生成 JWT token 并存储在本地存储中

### 2. 工作台
- 显示课程总数、学生总数、课程发布率和学生活跃率
- 显示最近7天学习时长和活跃学生数的图表

### 3. 课程管理
- 查看课程列表
- 添加、编辑、删除课程
- 发布/草稿课程状态切换

### 4. 学生管理
- 查看学生列表
- 添加、编辑、删除学生
- 为学生分配课程

### 5. 学习总结
- 查看学生学习情况
- 查看课程学习情况

## 数据库设计

### 1. 用户表 (users)
- id: 主键，自增
- username: 用户名，唯一
- password: 密码（哈希值）
- name: 姓名
- role: 角色
- avatar: 头像
- created_at: 创建时间

### 2. 课程表 (courses)
- id: 主键，自增
- name: 课程名称
- description: 课程描述
- instructor: 讲师
- cover: 封面
- category: 分类
- status: 状态（published/draft）
- student_count: 学生数量
- lesson_count: 课时数量
- created_at: 创建时间
- updated_at: 更新时间

### 3. 学生表 (students)
- id: 主键，自增
- name: 姓名
- student_no: 学号，唯一
- class_name: 班级
- phone: 电话
- email: 邮箱
- status: 状态（active/inactive）
- course_ids: 课程 ID 数组（JSON 字符串）
- created_at: 创建时间
- updated_at: 更新时间

### 4. 学习记录表 (learning_records)
- id: 主键，自增
- student_id: 学生 ID
- course_id: 课程 ID
- date: 学习日期
- duration: 学习时长（分钟）

## API 接口

### 认证接口
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户信息

### 仪表盘接口
- `GET /api/dashboard` - 获取仪表盘数据

### 课程接口
- `GET /api/courses` - 获取课程列表
- `GET /api/courses/categories` - 获取课程分类
- `GET /api/courses/:id` - 获取课程详情
- `POST /api/courses` - 创建课程
- `PUT /api/courses/:id` - 更新课程
- `DELETE /api/courses/:id` - 删除课程
- `PATCH /api/courses/:id/status` - 切换课程状态

### 学生接口
- `GET /api/students` - 获取学生列表
- `GET /api/students/classes` - 获取学生班级
- `GET /api/students/:id` - 获取学生详情
- `POST /api/students` - 创建学生
- `PUT /api/students/:id` - 更新学生
- `DELETE /api/students/:id` - 删除学生

### 学习总结接口
- `GET /api/summary` - 获取学习总结数据

## 注意事项

1. 后端使用 SQLite 数据库，数据文件位于 `server/data/homework.db`
2. 系统启动时会自动初始化数据库并填充测试数据
3. 前端构建产物会被后端服务器托管，可通过 http://localhost:3000 访问
4. 前端开发服务器通过代理将 API 请求转发到后端服务器

## 许可证

MIT