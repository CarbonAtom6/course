import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Modal,
  Form,
  message,

  Popconfirm,
} from 'antd';
import type { ColumnType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { courseApi } from '../api/api';

const { Option } = Select;
const { Search } = Input;

interface Course {
  id: number;
  name: string;
  description: string;
  instructor: string;
  category: string;
  status: string;
  student_count: number;
  lesson_count: number;
  created_at: string;
  updated_at: string;
}

const Courses: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, [page, pageSize, searchKeyword, statusFilter, categoryFilter, sortField, sortOrder]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await courseApi.getCourses({
        keyword: searchKeyword,
        status: statusFilter,
        category: categoryFilter,
        page,
        pageSize,
        sortField,
        sortOrder,
      });
      setCourses(response.data.list);
      setTotal(response.data.total);
    } catch (error) {
      message.error('获取课程列表失败');
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await courseApi.getCourseCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleAddCourse = () => {
    setEditingCourse(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    form.setFieldsValue({
      name: course.name,
      description: course.description,
      instructor: course.instructor,
      category: course.category,
      status: course.status,
      lesson_count: course.lesson_count,
    });
    setIsModalOpen(true);
  };

  const handleDeleteCourse = async (id: number) => {
    try {
      await courseApi.deleteCourse(id);
      message.success('删除成功');
      fetchCourses();
    } catch (error) {
      message.error('删除失败');
      console.error('Error deleting course:', error);
    }
  };

  const handleToggleStatus = async (course: Course) => {
    try {
      await courseApi.toggleCourseStatus(course.id);
      message.success('状态更新成功');
      fetchCourses();
    } catch (error) {
      message.error('状态更新失败');
      console.error('Error toggling course status:', error);
    }
  };

  const handleFormSubmit = async (values: any) => {
    try {
      if (editingCourse) {
        await courseApi.updateCourse(editingCourse.id, values);
        message.success('更新成功');
      } else {
        await courseApi.createCourse(values);
        message.success('创建成功');
      }
      setIsModalOpen(false);
      fetchCourses();
    } catch (error) {
      message.error('操作失败');
      console.error('Error submitting form:', error);
    }
  };

  const columns: ColumnType<Course>[] = [
    {
      title: '课程名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Course) => (
        <div>
          <div className="font-medium">{text}</div>
          <div className="text-sm text-gray-500 truncate w-48">{record.description}</div>
        </div>
      ),
    },
    {
      title: '讲师',
      dataIndex: 'instructor',
      key: 'instructor',
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (text: string) => (
        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
          {text}
        </span>
      ),
    },
    {
      title: '课时',
      dataIndex: 'lesson_count',
      key: 'lesson_count',
    },
    {
      title: '选课人数',
      dataIndex: 'student_count',
      key: 'student_count',
      sorter: true,
      sortDirections: ['ascend', 'descend'],
      onHeaderCell: (_column: any) => ({
        onClick: () => {
          if (sortField === 'student_count' && sortOrder === 'ascend') {
            setSortField('student_count');
            setSortOrder('descend');
          } else {
            setSortField('student_count');
            setSortOrder('ascend');
          }
        },
      }),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (text: string) => (
        <span className={`px-2 py-1 rounded-full text-xs ${text === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
          {text === 'published' ? '已发布' : '草稿'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Course) => (
        <div className="flex space-x-2">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditCourse(record)}
          >
            编辑
          </Button>
          <Button
            size="small"
            onClick={() => handleToggleStatus(record)}
          >
            {record.status === 'published' ? '下架' : '发布'}
          </Button>
          <Popconfirm
            title="确定要删除这个课程吗？"
            icon={<ExclamationCircleOutlined />}
            onConfirm={() => handleDeleteCourse(record.id)}
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              size="small"
            >
              删除
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">课程管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAddCourse}
        >
          新增课程
        </Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <Search
          placeholder="搜索课程名/讲师"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          onSearch={fetchCourses}
          style={{ width: 300 }}
        />
        <Select
          placeholder="全部状态"
          value={statusFilter || undefined}
          onChange={setStatusFilter}
          style={{ width: 120 }}
        >
          <Option value="">全部状态</Option>
          <Option value="published">已发布</Option>
          <Option value="draft">草稿</Option>
        </Select>
        <Select
          placeholder="全部分类"
          value={categoryFilter || undefined}
          onChange={setCategoryFilter}
          style={{ width: 150 }}
        >
          <Option value="">全部分类</Option>
          {categories.map((category) => (
            <Option key={category} value={category}>{category}</Option>
          ))}
        </Select>
        <Button onClick={fetchCourses}>搜索</Button>
      </div>

      <Table
        columns={columns}
        dataSource={courses}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          onChange: (page, pageSize) => {
            setPage(page);
            setPageSize(pageSize);
          },
        }}
      />

      <Modal
        title={editingCourse ? '编辑课程' : '新增课程'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFormSubmit}
        >
          <Form.Item
            name="name"
            label="课程名称"
            rules={[{ required: true, message: '请输入课程名称' }]}
          >
            <Input placeholder="请输入课程名称" />
          </Form.Item>
          <Form.Item
            name="description"
            label="课程描述"
          >
            <Input.TextArea placeholder="请输入课程描述" rows={3} />
          </Form.Item>
          <Form.Item
            name="instructor"
            label="讲师"
          >
            <Input placeholder="请输入讲师" />
          </Form.Item>
          <Form.Item
            name="category"
            label="分类"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="请选择分类">
              {categories.map((category) => (
                <Option key={category} value={category}>{category}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="lesson_count"
            label="课时数"
            rules={[{ required: true, message: '请输入课时数' }]}
          >
            <Input type="number" placeholder="0" />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
          >
            <Select defaultValue="draft">
              <Option value="draft">草稿</Option>
              <Option value="published">已发布</Option>
            </Select>
          </Form.Item>
          <Form.Item className="flex justify-end space-x-2">
            <Button onClick={() => setIsModalOpen(false)}>取消</Button>
            <Button type="primary" htmlType="submit">保存</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Courses;