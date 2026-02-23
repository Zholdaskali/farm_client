import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const AnimalTypesPage = () => {
  const [types, setTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchTypes = async () => {
    try {
      const response = await api.get('/animal-types/');
      setTypes(response.data);
    } catch (error) {
      console.error('Error fetching types:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openCreateModal = () => {
    setEditingType(null);
    setFormData({ name: '', description: '' });
    setShowModal(true);
  };

  const openEditModal = (type) => {
    setEditingType(type);
    setFormData({ 
      name: type.name, 
      description: type.description || '' 
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingType) {
        await api.put(`/animal-types/${editingType.id}/`, formData);
      } else {
        await api.post('/animal-types/', formData);
      }
      setShowModal(false);
      fetchTypes();
    } catch (error) {
      setError(error.response?.data?.message || 'Ошибка сохранения');
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (window.confirm('Удалить тип животного?')) {
      try {
        await api.delete(`/animal-types/${id}/`);
        fetchTypes();
      } catch (error) {
        alert('Ошибка удаления');
      }
    }
  };

  return (
    <Container>
      <h2 className="my-4">Типы животных</h2>
      
      {isAdmin && (
        <Button variant="primary" onClick={openCreateModal} className="mb-3">
          Добавить тип
        </Button>
      )}

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            {isAdmin && <th>Действия</th>}
          </tr>
        </thead>
        <tbody>
          {types.map(type => (
            <tr key={type.id}>
              <td>{type.id}</td>
              <td>{type.name}</td>
              {isAdmin && (
                <td>
                  <Button 
                    variant="warning" 
                    size="sm" 
                    onClick={() => openEditModal(type)}
                    className="me-2"
                  >
                    ✏️
                  </Button>
                  <Button 
                    variant="danger" 
                    size="sm" 
                    onClick={() => handleDelete(type.id)}
                  >
                    🗑️
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingType ? 'Редактировать тип' : 'Новый тип животного'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form.Group className="mb-3">
              <Form.Label>Название</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Описание</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleInputChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              {editingType ? 'Сохранить' : 'Создать'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default AnimalTypesPage;