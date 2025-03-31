import React from 'react';
import { Menu, Layout } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const { Header } = Layout;

function NavigationMenu() {
  const navigate = useNavigate();
  const location = useLocation();

  // 🔐 Decode JWT to check user role
  const token = localStorage.getItem('token');
  let userRole = null;

  if (token) {
    try {
      const decoded = jwtDecode(token);
      userRole = decoded.role;
    } catch (err) {
      console.error('Invalid token');
    }
  }

  // 👇 Dynamically build menu items
  const menuItems = [
    { label: 'Recipes', key: '/recipes' },
    // ✅ Only show to admins
    ...(userRole === 'admin' ? [{ label: 'Add Recipe', key: '/add-recipe' }] : []),
    { label: 'Ingredients', key: '/ingredients' },
    { label: 'Meal Plans', key: '/mealplans' },
    { label: 'Logout', key: 'logout' },
  ];

  const handleClick = (e) => {
    if (e.key === 'logout') {
      localStorage.clear();
      navigate('/login');
    } else {
      navigate(e.key);
    }
  };

  return (
    <Header>
      <Menu
        theme="dark"
        mode="horizontal"
        selectedKeys={[location.pathname]}
        onClick={handleClick}
        items={menuItems}
      />
    </Header>
  );
}

export default NavigationMenu;
