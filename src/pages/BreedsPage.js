import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const BreedsPage = () => {
  const [breeds, setBreeds] = useState([]);
  const [animalTypes, setAnimalTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBreed, setEditingBreed] = useState(null);
  const [formData, setFormData] = useState({ name: '', animal_type: '', description: '' });
  const [error, setError] = useState('');
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchBreeds();
    fetchAnimalTypes();
  }, []);

  const fetchBreeds = async () => {
    try {
      const response = await api.get('/breeds/');
      setBreeds(response.data);
    } catch (error) {
      console.error('Error fetching breeds:', error);
    }
  };

  const fetchAnimalTypes = async () => {
    try {
      const response = await api.get('/animal-types/');
      setAnimalTypes(response.data);
    } catch (error) {
      console.error('Error fetching animal types:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openCreateModal = () => {
    setEditingBreed(null);
    setFormData({ name: '', animal_type: '', description: '' });
    setShowModal(true);
  };

  const openEditModal = (breed) => {
    setEditingBreed(breed);
    setFormData({ 
      name: breed.name, 
      animal_type: breed.animal_type,
      description: breed.description || '' 
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingBreed) {
        await api.put(`/breeds/${editingBreed.id}/`, formData);
      } else {
        await api.post('/breeds/', formData);
      }
      setShowModal(false);
      fetchBreeds();
    } catch (error) {
      setError(error.response?.data?.message || 'Ошибка сохранения');
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (window.confirm('Удалить породу?')) {
      try {
        await api.delete(`/breeds/${id}/`);
        fetchBreeds();
      } catch (error) {
        alert('Ошибка удаления');
      }
    }
  };

  return (
    <Container>
      <h2 className="my-4">Породы</h2>
      
      {isAdmin && (
        <Button variant="primary" onClick={openCreateModal} className="mb-3">
          Добавить породу
        </Button>
      )}

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>Тип животного</th>
            {isAdmin && <th>Действия</th>}
          </tr>
        </thead>
        <tbody>
          {breeds.map(breed => (
            <tr key={breed.id}>
              <td>{breed.id}</td>
              <td>{breed.name}</td>
              <td>{breed.animal_type_name}</td>
              {isAdmin && (
                <td>
                  <Button 
                    variant="warning" 
                    size="sm" 
                    onClick={() => openEditModal(breed)}
                    className="me-2"
                  >
                    ✏️
                  </Button>
                  <Button 
                    variant="danger" 
                    size="sm" 
                    onClick={() => handleDelete(breed.id)}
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
            {editingBreed ? 'Редактировать породу' : 'Новая порода'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form.Group className="mb-3">
              <Form.Label>Название породы</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Тип животного</Form.Label>
              <Form.Select
                name="animal_type"
                value={formData.animal_type}
                onChange={handleInputChange}
                required
              >
                <option value="">Выберите тип</option>
                {animalTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              {editingBreed ? 'Сохранить' : 'Создать'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default BreedsPage;