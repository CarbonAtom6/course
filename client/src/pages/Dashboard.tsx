import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Spin, Statistic, message } from 'antd';
import { 
  BookOutlined, 
  UserOutlined, 
  FieldTimeOutlined, 
  FireOutlined 
} from '@ant-design/icons';
import { dashboardApi } from '../api/api';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

// 注册 Chart.js 组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        console.log('Fetching dashboard data...');
        try {
          const data = await dashboardApi.getDashboardData();
          console.log('Dashboard data:', data);
          setDashboardData(data.data);
        } catch (error) {
          console.error('Error fetching dashboard data:', error);
          message.error('获取仪表盘数据失败');
        }
      } catch (error) {
        message.error('获取仪表盘数据失败');
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (!dashboardData) {
    return <div className="text-center text-gray-500">暂无数据</div>;
  }

  if (!dashboardData.charts || !dashboardData.charts.activity || !Array.isArray(dashboardData.charts.activity)) {
    return <div className="text-center text-gray-500">暂无学习数据</div>;
  }

  const { stats } = dashboardData;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">工作台</h1>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic
              title="课程总数"
              value={stats.totalCourses}
              suffix={`/已发布 ${stats.publishedCourses}`}
              prefix={<BookOutlined />}
              styles={{ content: { color: '#1890ff' } }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="学生总数"
              value={stats.totalStudents}
              suffix={`/活跃 ${stats.activeStudents}`}
              prefix={<UserOutlined />}
              styles={{ content: { color: '#52c41a' } }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="课程发布率"
              value={((stats.publishedCourses / stats.totalCourses) * 100).toFixed(0)}
              suffix="%"
              prefix={<FieldTimeOutlined />}
              styles={{ content: { color: '#faad14' } }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="学生活跃率"
              value={((stats.activeStudents / stats.totalStudents) * 100).toFixed(0)}
              suffix="%"
              prefix={<FireOutlined />}
              styles={{ content: { color: '#fa8c16' } }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mt-6">
        <Col span={12}>
          <Card title="课程选课人数排行">
            <Bar
              data={{
                labels: dashboardData.charts.enrollment.map((item: any) => item.name),
                datasets: [
                  {
                    label: '选课人数',
                    data: dashboardData.charts.enrollment.map((item: any) => item.value),
                    backgroundColor: 'rgba(59, 130, 246, 0.6)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: '课程选课人数排行',
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: '人数',
                    },
                  },
                  x: {
                    title: {
                      display: true,
                      text: '课程名称',
                    },
                  },
                },
              }}
              height={300}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="近7天学习活跃度">
            <Line
              data={{
                labels: dashboardData.charts.activity.map((item: any) => item.date),
                datasets: [
                  {
                    label: '活跃学生数',
                    data: dashboardData.charts.activity.map((item: any) => item.students),
                    borderColor: 'rgba(59, 130, 246, 1)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.1,
                    yAxisID: 'y',
                  },
                  {
                    label: '学习时长（小时）',
                    data: dashboardData.charts.activity.map((item: any) => item.duration),
                    borderColor: 'rgba(82, 196, 26, 1)',
                    backgroundColor: 'rgba(82, 196, 26, 0.1)',
                    tension: 0.1,
                    yAxisID: 'y1',
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: '近7天学习活跃度',
                  },
                },
                scales: {
                  y: {
                    type: 'linear' as const,
                    display: true,
                    position: 'left' as const,
                    title: {
                      display: true,
                      text: '学生数',
                    },
                  },
                  y1: {
                    type: 'linear' as const,
                    display: true,
                    position: 'right' as const,
                    title: {
                      display: true,
                      text: '小时',
                    },
                    grid: {
                      drawOnChartArea: false,
                    },
                  },
                  x: {
                    title: {
                      display: true,
                      text: '日期',
                    },
                  },
                },
              }}
              height={300}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mt-6">
        <Col span={12}>
          <Card title="学生状态分布">
            <Pie
              data={{
                labels: dashboardData.charts.statusDist.map((item: any) => item.name),
                datasets: [
                  {
                    data: dashboardData.charts.statusDist.map((item: any) => item.value),
                    backgroundColor: ['rgba(59, 130, 246, 0.6)', 'rgba(156, 163, 175, 0.6)'],
                    borderColor: ['rgba(59, 130, 246, 1)', 'rgba(156, 163, 175, 1)'],
                    borderWidth: 1,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: '学生状态分布',
                  },
                },
              }}
              height={300}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="课程分类分布">
            <Pie
              data={{
                labels: dashboardData.charts.categoryDist.map((item: any) => item.name),
                datasets: [
                  {
                    data: dashboardData.charts.categoryDist.map((item: any) => item.value),
                    backgroundColor: [
                      'rgba(59, 130, 246, 0.6)',
                      'rgba(82, 196, 26, 0.6)',
                      'rgba(250, 173, 20, 0.6)',
                      'rgba(250, 140, 22, 0.6)',
                      'rgba(239, 68, 68, 0.6)',
                      'rgba(139, 92, 246, 0.6)',
                    ],
                    borderColor: [
                      'rgba(59, 130, 246, 1)',
                      'rgba(82, 196, 26, 1)',
                      'rgba(250, 173, 20, 1)',
                      'rgba(250, 140, 22, 1)',
                      'rgba(239, 68, 68, 1)',
                      'rgba(139, 92, 246, 1)',
                    ],
                    borderWidth: 1,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: '课程分类分布',
                  },
                },
              }}
              height={300}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;