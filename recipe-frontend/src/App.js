// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from 'antd';
import NavigationMenu from './components/NavigationMenu';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RecipesPage from './pages/RecipePage';
import MealPlan from './pages/MealPlan';
import IngredientsPage from './pages/IngredientsPage';
import AddRecipe from './pages/AddRecipePage';

const { Content } = Layout;

// ✅ Auth-protected route wrapper
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

// ✅ Wrapper to conditionally show NavigationMenu
const AppLayout = ({ children }) => {
  const location = useLocation();
  const hideNav = location.pathname === '/login' || location.pathname === '/register';
  return (
    <Layout style={{ minHeight: '100vh' }}>
      {!hideNav && <NavigationMenu />}
      <Content style={{ padding: '2rem' }}>{children}</Content>
    </Layout>
  );
};

function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route path="/recipes" element={<PrivateRoute><RecipesPage /></PrivateRoute>} />
          <Route path="/add-recipe" element={<PrivateRoute><AddRecipe /></PrivateRoute>} />
          <Route path="/ingredients" element={<PrivateRoute><IngredientsPage /></PrivateRoute>} />
          <Route path="/mealplans" element={<PrivateRoute><MealPlan /></PrivateRoute>} />

          {/* Default Redirect */}
          <Route path="*" element={<Navigate to="/recipes" />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}

export default App;
