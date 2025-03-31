import React, { useState } from 'react';
import { Button, Input, Form, message } from 'antd';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Joi from 'joi';

function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // ✅ Joi validation schema
  const schema = Joi.object({
    username: Joi.string().min(3).required(),
    email: Joi.string().email({ tlds: false }).required(),
    password: Joi.string().min(6).required(),
  });

  const onFinish = async (values) => {
    const { error, value } = schema.validate(values);
    if (error) {
      message.error(error.details[0].message);
      return;
    }

    setLoading(true);
    try {
      await axios.post('https://unitcontact-cinemaoptic-3000.codio-box.uk/register', value);
      message.success('Registration successful. You can now log in.');
      navigate('/login');
    } catch (error) {
      message.error(error?.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto' }}>
      <h2>Register</h2>
      <Form form={form} onFinish={onFinish} layout="vertical">
        <Form.Item
          name="username"
          label="Username"
          rules={[{ required: true, min: 3, message: 'Username must be at least 3 characters' }]}
        >
          <Input placeholder="Username" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
        >
          <Input placeholder="Email" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, min: 6, message: 'Password must be at least 6 characters' }]}
        >
          <Input.Password placeholder="Password" />
        </Form.Item>

        <Form.Item>
          <Button loading={loading} type="primary" htmlType="submit" block>
            Register
          </Button>
        </Form.Item>
      </Form>

      <p style={{ textAlign: 'center' }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

export default RegisterPage;
