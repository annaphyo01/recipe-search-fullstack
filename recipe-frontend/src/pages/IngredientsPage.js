import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Popconfirm, message } from 'antd';
import { jwtDecode } from 'jwt-decode';

const IngredientsPage = () => {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form] = Form.useForm();
  const token = localStorage.getItem('token');
  const decoded = token ? jwtDecode(token) : {};
  const isAdmin = decoded.role === 'admin';

  const fetchIngredients = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://unitcontact-cinemaoptic-3000.codio-box.uk/ingredients', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setIngredients(data);
    } catch (err) {
      message.error('Failed to fetch ingredients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIngredients();
  }, []);

  const openModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(record || { name: '', unit: '', calories: 0 });
    setIsModalOpen(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const method = editing ? 'PUT' : 'POST';
      const url = editing
        ? `https://unitcontact-cinemaoptic-3000.codio-box.uk/ingredients/${editing.id}`
        : 'https://unitcontact-cinemaoptic-3000.codio-box.uk/ingredients';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      if (!res.ok) throw new Error();

      message.success(editing ? 'Ingredient updated' : 'Ingredient added');
      setIsModalOpen(false);
      fetchIngredients();
    } catch (err) {
      message.error('Operation failed');
    }
  };

  const deleteIngredient = async (id) => {
    try {
      const res = await fetch(
        `https://unitcontact-cinemaoptic-3000.codio-box.uk/ingredients/${id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error();

      message.success('Ingredient deleted');
      fetchIngredients();
    } catch (err) {
      message.error('Delete failed');
    }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Unit', dataIndex: 'unit', key: 'unit' },
    { title: 'Calories', dataIndex: 'calories', key: 'calories' },
  ];

  if (isAdmin) {
    columns.push({
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => openModal(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Are you sure to delete this ingredient?"
            onConfirm={() => deleteIngredient(record.id)}
          >
            <Button type="link" danger>
              Delete
            </Button>
          </Popconfirm>
        </>
      ),
    });
  }

  return (
    <div>
      <h2>Ingredients</h2>
      {isAdmin && (
        <Button type="primary" onClick={() => openModal()} style={{ marginBottom: '1rem' }}>
          Add Ingredient
        </Button>
      )}
      <Table
        dataSource={ingredients}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={false}
      />

      <Modal
        title={editing ? 'Edit Ingredient' : 'Add Ingredient'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleModalOk}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="unit" label="Unit" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="calories"
            label="Calories"
            rules={[{ required: true, type: 'number', min: 0 }]}
          >
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default IngredientsPage;
