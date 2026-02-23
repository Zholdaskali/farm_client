import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Badge } from 'react-bootstrap';
import api from '../services/api';

const UsersPage = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users/');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const toggleUserActive = async (userId, currentStatus) => {
    try {
      await api.post(`/users/${userId}/toggle_active/`);
      fetchUsers();
    } catch (error) {
      alert('Ошибка при изменении статуса пользователя');
    }
  };

  return (
    <Container>
      <h2 className="my-4">Управление пользователями</h2>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Логин</th>
            <th>Email</th>
            <th>Тип</th>
            <th>Статус</th>
            <th>Дата регистрации</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>
                <Badge bg={user.user_type === 'admin' ? 'danger' : 'primary'}>
                  {user.user_type === 'admin' ? 'Админ' : 'Пользователь'}
                </Badge>
              </td>
              <td>
                <Badge bg={user.is_active ? 'success' : 'secondary'}>
                  {user.is_active ? 'Активен' : 'Неактивен'}
                </Badge>
              </td>
              <td>{new Date(user.date_joined).toLocaleDateString()}</td>
              <td>
                <Button
                  variant={user.is_active ? 'warning' : 'success'}
                  size="sm"
                  onClick={() => toggleUserActive(user.id, user.is_active)}
                >
                  {user.is_active ? 'Деактивировать' : 'Активировать'}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
};

export default UsersPage;