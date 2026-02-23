import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navigation = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">
          🐄 Farm Management
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {isAuthenticated ? (
              <>
                <Nav.Link as={Link} to="/animals">
                  Животные
                </Nav.Link>
                <Nav.Link as={Link} to="/weightings">
                  Взвешивания
                </Nav.Link>
                <Nav.Link as={Link} to="/animal-types">
                  Типы животных
                </Nav.Link>
                <Nav.Link as={Link} to="/breeds">
                  Породы
                </Nav.Link>
                {isAdmin && (
                  <Nav.Link as={Link} to="/users">
                    Пользователи
                  </Nav.Link>
                )}
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  Вход
                </Nav.Link>
                <Nav.Link as={Link} to="/register">
                  Регистрация
                </Nav.Link>
              </>
            )}
          </Nav>
          {isAuthenticated && (
            <Nav>
              <Navbar.Text className="me-3">
                {user?.username} ({user?.user_type === 'admin' ? 'Админ' : 'Пользователь'})
              </Navbar.Text>
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                Выйти
              </Button>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;