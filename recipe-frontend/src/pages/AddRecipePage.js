import React, { useState, useEffect } from 'react';
import { Form, Input, Button, message, Layout } from 'antd';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import Joi from 'joi';

const { Content } = Layout;

function AddRecipePage() {
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // ✅ Joi validation schema
  const schema = Joi.object({
    name: Joi.string().min(3).required(),
    ingredients: Joi.string().min(5).required(),
    instructions: Joi.string().min(10).required()
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      message.error('Login required');
      navigate('/login');
      return;
    }

    try {
      const decoded = token ? jwtDecode(token) : {};
      if (decoded.role !== 'admin') {
        message.warning('Only admins can access the Add Recipe page.');
        navigate('/recipes');
      } else {
        setIsAdmin(true);
      }
    } catch (err) {
      message.error('Invalid token');
      navigate('/login');
    }
  }, [navigate]);

  const onFinish = async (values) => {
    // ✅ Validate using Joi first
    const { error, value } = schema.validate(values);
    if (error) {
      message.error(error.details[0].message);
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        'https://unitcontact-cinemaoptic-3000.codio-box.uk/recipes',
        value,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      message.success('Recipe added!');
      form.resetFields();
    } catch (error) {
      if (error.response?.status === 403) {
        message.error('Only admins can add recipes.');
      } else {
        message.error('Failed to add recipe.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Content style={{ padding: '40px 20px' }}>
        {isAdmin && (
          <div style={{
            maxWidth: 600,
            margin: '0 auto',
            background: '#fff',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ textAlign: 'center' }}>Add New Recipe</h2>
            <Form form={form} layout="vertical" onFinish={onFinish}>
              <Form.Item label="Name" name="name" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item label="Ingredients" name="ingredients" rules={[{ required: true }]}>
                <Input.TextArea rows={3} />
              </Form.Item>
              <Form.Item label="Instructions" name="instructions" rules={[{ required: true }]}>
                <Input.TextArea rows={4} />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} block>
                  Add Recipe
                </Button>
              </Form.Item>
            </Form>
          </div>
        )}
      </Content>
    </Layout>
  );

}

export default AddRecipePage;
