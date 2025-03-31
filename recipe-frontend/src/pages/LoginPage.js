import React, { useState } from 'react';
import { Button, Input, Form, message } from 'antd';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Joi from 'joi';

function LoginPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // ✅ Joi schema
  const schema = Joi.object({
    email: Joi.string().email({ tlds: false }).required(),
    password: Joi.string().min(6).required(),
  });

  // ✅ Custom onFinish
  const onFinish = async (values) => {
    const { error, value } = schema.validate(values);
    if (error) {
      message.error(error.details[0].message);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('https://unitcontact-cinemaoptic-3000.codio-box.uk/login', value);
      localStorage.setItem('token', res.data.token);
      message.success('Login successful');
      navigate('/recipes');
    } catch (error) {
      message.error(error?.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto' }}>
      <h2>Login</h2>
      <Form form={form} onFinish={onFinish} layout="vertical">
        <Form.Item name="email" label="Email">
          <Input placeholder="Email" />
        </Form.Item>
        <Form.Item name="password" label="Password">
          <Input.Password placeholder="Password" />
        </Form.Item>
        <Form.Item>
          <Button loading={loading} type="primary" htmlType="submit" block>
            Login
          </Button>
        </Form.Item>
      </Form>

      <p style={{ textAlign: 'center' }}>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}

export default LoginPage;
