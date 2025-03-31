import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Layout, Input, Spin, message, Button, Space } from 'antd';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import NavigationMenu from '../components/NavigationMenu';

const { Content } = Layout;
const { Meta } = Card;

const imageMap = {
  'Chicken Tacos': 'https://plus.unsplash.com/premium_photo-1661730314652-911662c0d86e?q=80&w=800',
  'Pasta Carbonara': 'https://images.unsplash.com/photo-1560434019-4558f9a9e2a1?q=80&w=800',
  'Chicken Curry': 'https://plus.unsplash.com/premium_photo-1723708871094-2c02cf5f5394?q=80&w=800',
  'Chocolate Cake': 'https://plus.unsplash.com/premium_photo-1715015439764-1e8d37d5c6c9?q=80&w=800',
  'Pizza': 'https://media.istockphoto.com/id/1817450196/photo/a-slice-of-hot-italian-pizza.jpg?s=1024x1024'
};

function RecipePage() {
  const [recipes, setRecipes] = useState([]);
  const [images, setImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const res = await axios.get('https://unitcontact-cinemaoptic-3000.codio-box.uk/recipes', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
        setRecipes(res.data);
        await preloadImages(res.data);
      } catch (error) {
        message.error('Failed to load recipes');
      } finally {
        setLoading(false);
      }
    };

    const preloadImages = async (recipeList) => {
      const newImages = {};
      for (const recipe of recipeList) {
        const url = imageMap[recipe.name] || 'https://source.unsplash.com/400x300/?food';
        try {
          const response = await fetch(url);
          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);
          newImages[recipe.name] = objectUrl;
        } catch (err) {
          console.error(`Error loading image for ${recipe.name}`, err);
        }
      }
      setImages(newImages);
    };

    const checkAdmin = () => {
      const token = localStorage.getItem('token');
      if (token) {
        const decoded = token ? jwtDecode(token) : {};
        setIsAdmin(decoded.role === 'admin');
      }
    };

    fetchRecipes();
    checkAdmin();
  }, []);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`https://unitcontact-cinemaoptic-3000.codio-box.uk/recipes/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      message.success('Recipe deleted');
      setRecipes(recipes.filter(r => r.id !== id));
    } catch (error) {
      message.error('Delete failed');
    }
  };

  const filteredRecipes = recipes.filter((r) =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <Content style={{ padding: '20px 40px' }}>
        <Input.Search
          placeholder="Search recipes..."
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ maxWidth: 300, marginBottom: 20 }}
        />

        {loading ? (
          <Spin />
        ) : (
          <Row gutter={[24, 24]}>
            {filteredRecipes.map((recipe) => (
              <Col xs={24} sm={12} md={8} lg={6} key={recipe.id}>
                <Card
                  hoverable
                  cover={
                    <img
                      alt={recipe.name}
                      src={images[recipe.name]}
                      style={{ height: 200, objectFit: 'cover' }}
                    />
                  }
                >
                  <Meta
                    title={recipe.name}
                    description={
                      <>
                        <p><strong>Ingredients:</strong> {recipe.ingredients}</p>
                        <p><strong>Instructions:</strong> {recipe.instructions}</p>
                        {isAdmin && (
                          <Space>
                            <Button
                              size="small"
                              danger
                              onClick={() => handleDelete(recipe.id)}
                            >
                              Delete
                            </Button>
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => message.info('Edit feature coming soon!')}
                            >
                              Edit
                            </Button>
                          </Space>
                        )}
                      </>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Content>
    </Layout>
  );
}

export default RecipePage;
