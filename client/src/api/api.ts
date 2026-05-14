import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      // 处理未授权
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 认证相关API
export const authApi = {
  login: (username: string, password: string) => {
    return api.post('/auth/login', { username, password });
  },
  getMe: () => {
    return api.get('/auth/me');
  },
};

// 仪表盘相关API
export const dashboardApi = {
  getDashboardData: () => {
    return api.get('/dashboard');
  },
};

// 课程相关API
export const courseApi = {
  getCourses: (params: any) => {
    return api.get('/courses', { params });
  },
  getCourseCategories: () => {
    return api.get('/courses/categories');
  },
  getCourse: (id: number) => {
    return api.get(`/courses/${id}`);
  },
  createCourse: (data: any) => {
    return api.post('/courses', data);
  },
  updateCourse: (id: number, data: any) => {
    return api.put(`/courses/${id}`, data);
  },
  deleteCourse: (id: number) => {
    return api.delete(`/courses/${id}`);
  },
  toggleCourseStatus: (id: number) => {
    return api.patch(`/courses/${id}/status`);
  },
};

// 学生相关API
export const studentApi = {
  getStudents: (params: any) => {
    return api.get('/students', { params });
  },
  getStudentClasses: () => {
    return api.get('/students/classes');
  },
  getStudent: (id: number) => {
    return api.get(`/students/${id}`);
  },
  createStudent: (data: any) => {
    return api.post('/students', data);
  },
  updateStudent: (id: number, data: any) => {
    return api.put(`/students/${id}`, data);
  },
  deleteStudent: (id: number) => {
    return api.delete(`/students/${id}`);
  },
};

// 学习总结相关API
export const summaryApi = {
  getSummary: () => {
    return api.get('/summary');
  },
};

export default api;