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
  Checkbox,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { studentApi, courseApi } from '../api/api';

const { Option } = Select;
const { Search } = Input;

interface Student {
  id: number;
  name: string;
  student_no: string;
  class_name: string;
  phone: string;
  email: string;
  status: string;
  course_ids: number[];
  created_at: string;
  updated_at: string;
}

interface Course {
  id: number;
  name: string;
}

const Students: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [classes, setClasses] = useState<string[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchStudents();
    fetchClasses();
    fetchCourses();
  }, [page, pageSize, searchKeyword, classFilter, statusFilter]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await studentApi.getStudents({
        keyword: searchKeyword,
        className: classFilter,
        status: statusFilter,
        page,
        pageSize,
      });
      setStudents(response.data.list);
      setTotal(response.data.total);
    } catch (error) {
      message.error('获取学生列表失败');
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await studentApi.getStudentClasses();
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await courseApi.getCourses({});
      setCourses(response.data.list);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleAddStudent = () => {
    setEditingStudent(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student);
    form.setFieldsValue({
      name: student.name,
      student_no: student.student_no,
      class_name: student.class_name,
      phone: student.phone,
      email: student.email,
      status: student.status,
      course_ids: student.course_ids,
    });
    setIsModalOpen(true);
  };

  const handleDeleteStudent = async (id: number) => {
    try {
      await studentApi.deleteStudent(id);
      message.success('删除成功');
      fetchStudents();
    } catch (error) {
      message.error('删除失败');
      console.error('Error deleting student:', error);
    }
  };

  const handleFormSubmit = async (values: any) => {
    try {
      console.log('Form values:', values);
      if (editingStudent) {
        await studentApi.updateStudent(editingStudent.id, values);
        message.success('更新成功');
      } else {
        await studentApi.createStudent(values);
        message.success('创建成功');
      }
      setIsModalOpen(false);
      fetchStudents();
    } catch (error: any) {
      const errorMessage = error.response?.data?.msg || '操作失败';
      message.error(errorMessage);
      console.error('Error submitting form:', error);
    }
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '学号',
      dataIndex: 'student_no',
      key: 'student_no',
    },
    {
      title: '班级',
      dataIndex: 'class_name',
      key: 'class_name',
      render: (text: string) => (
        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
          {text}
        </span>
      ),
    },
    {
      title: '联系方式',
      dataIndex: 'phone',
      key: 'phone',
      render: (text: string, record: Student) => (
        <div>
          <div>{text}</div>
          <div className="text-sm text-gray-500">{record.email}</div>
        </div>
      ),
    },
    {
      title: '已选课程',
      dataIndex: 'course_ids',
      key: 'course_ids',
      render: (courseIds: number[]) => {
        const selectedCourses = courses.filter(course => courseIds.includes(course.id));
        return (
          <div>
            {selectedCourses.slice(0, 2).map(course => (
              <div key={course.id} className="text-sm">{course.name}</div>
            ))}
            {selectedCourses.length > 2 && (
              <div className="text-sm text-gray-500">...</div>
            )}
          </div>
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (text: string) => (
        <span className={`px-2 py-1 rounded-full text-xs ${text === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
          {text === 'active' ? '活跃' : '非活跃'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Student) => (
        <div className="flex space-x-2">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditStudent(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个学生吗？"
            icon={<ExclamationCircleOutlined />}
            onConfirm={() => handleDeleteStudent(record.id)}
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
        <h1 className="text-2xl font-bold">学生管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAddStudent}
        >
          新增学生
        </Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <Search
          placeholder="搜索姓名/学号"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          onSearch={fetchStudents}
          style={{ width: 300 }}
        />
        <Select
          placeholder="全部班级"
          value={classFilter || undefined}
          onChange={setClassFilter}
          style={{ width: 150 }}
        >
          <Option value="">全部班级</Option>
          {classes.map((className) => (
            <Option key={className} value={className}>{className}</Option>
          ))}
        </Select>
        <Select
          placeholder="全部状态"
          value={statusFilter || undefined}
          onChange={setStatusFilter}
          style={{ width: 120 }}
        >
          <Option value="">全部状态</Option>
          <Option value="active">活跃</Option>
          <Option value="inactive">非活跃</Option>
        </Select>
        <Button onClick={fetchStudents}>搜索</Button>
      </div>

      <Table
        columns={columns}
        dataSource={students}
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
        title={editingStudent ? '编辑学生' : '新增学生'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFormSubmit}
          initialValues={{ status: 'active' }}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="name"
              label="姓名"
              rules={[{ required: true, message: '请输入姓名' }]}
            >
              <Input placeholder="请输入姓名" />
            </Form.Item>
            <Form.Item
              name="student_no"
              label="学号"
              rules={[{ required: true, message: '请输入学号' }]}
            >
              <Input placeholder="请输入学号" />
            </Form.Item>
            <Form.Item
              name="class_name"
              label="班级"
              rules={[{ required: true, message: '请选择班级' }]}
            >
              <Select placeholder="请选择班级">
                {classes.map((className) => (
                  <Option key={className} value={className}>{className}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="status"
              label="状态"
            >
              <Select>
                <Option value="active">活跃</Option>
                <Option value="inactive">非活跃</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="phone"
              label="手机号"
            >
              <Input placeholder="请输入手机号" />
            </Form.Item>
            <Form.Item
              name="email"
              label="邮箱"
            >
              <Input placeholder="请输入邮箱" />
            </Form.Item>
          </div>
          <Form.Item
            name="course_ids"
            label="课程"
          >
            <Checkbox.Group>
              <div className="grid grid-cols-3 gap-2">
                {courses.map((course) => (
                  <Checkbox key={course.id} value={course.id}>
                    {course.name}
                  </Checkbox>
                ))}
              </div>
            </Checkbox.Group>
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

export default Students;