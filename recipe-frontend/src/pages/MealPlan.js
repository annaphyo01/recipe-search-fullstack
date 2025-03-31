import React, { useEffect, useState } from 'react';
import { List, Card, message, Button, Modal, Form, Input, DatePicker, Popconfirm } from 'antd';
import dayjs from 'dayjs';

function MealPlan() {
  const [mealPlans, setMealPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchMealPlans = async () => {
      setLoading(true);
      try {
        const res = await fetch('/mealplans', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setMealPlans(data);
      } catch (err) {
        message.error('Failed to fetch meal plans');
      } finally {
        setLoading(false);
      }
    };

    fetchMealPlans();
  }, [token]);

  const openModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(record ? {
      ...record,
      start_date: dayjs(record.start_date),
      end_date: dayjs(record.end_date)
    } : {});
    setIsModalOpen(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        start_date: values.start_date.format('YYYY-MM-DD'),
        end_date: values.end_date.format('YYYY-MM-DD'),
      };

      const method = editing ? 'PUT' : 'POST';
      const url = editing
        ? `/mealplans/${editing.id}`
        : '/mealplans';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error();

      message.success(editing ? 'Meal plan updated' : 'Meal plan added');
      setIsModalOpen(false);
      form.resetFields();

      // Refresh the list
      const updated = await fetch('/mealplans', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updatedData = await updated.json();
      setMealPlans(updatedData);

    } catch (err) {
      message.error('Failed to save meal plan');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/mealplans/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error();

      message.success('Meal plan deleted');
      setMealPlans(mealPlans.filter(plan => plan.id !== id));
    } catch (err) {
      message.error('Failed to delete meal plan');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Meal Plans</h2>
      <Button type="primary" onClick={() => openModal()} style={{ marginBottom: 16 }}>
        Add Meal Plan
      </Button>

      <List
        loading={loading}
        grid={{ gutter: 16, column: 1 }}
        dataSource={mealPlans}
        renderItem={(plan) => (
          <List.Item>
            <Card
              title={plan.name}
              extra={
                <>
                  <Button type="link" onClick={() => openModal(plan)}>Edit</Button>
                  <Popconfirm
                    title="Are you sure you want to delete this meal plan?"
                    onConfirm={() => handleDelete(plan.id)}
                  >
                    <Button type="link" danger>Delete</Button>
                  </Popconfirm>
                </>
              }
            >
              <p><strong>Start Date:</strong> {plan.start_date}</p>
              <p><strong>End Date:</strong> {plan.end_date}</p>
              <p><strong>Notes:</strong> {plan.notes}</p>
            </Card>
          </List.Item>
        )}
      />

      <Modal
        title={editing ? 'Edit Meal Plan' : 'Add Meal Plan'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleModalOk}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Meal Plan Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="start_date" label="Start Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="end_date" label="End Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default MealPlan;
