import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const AnimalsPage = () => {
  const [animals, setAnimals] = useState([]);
  const [breeds, setBreeds] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [formData, setFormData] = useState({
    inventory_number: '',
    gender: 'F',
    name: '',
    arrival_date: '',
    arrival_age_months: '',
    breed: '',
    parent: ''
  });
  const [error, setError] = useState('');
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnimals();
    fetchBreeds();
  }, []);

  const fetchAnimals = async () => {
    try {
      const response = await api.get('/animals/');
      setAnimals(response.data);
    } catch (error) {
      console.error('Error fetching animals:', error);
    }
  };

  const fetchBreeds = async () => {
    try {
      const response = await api.get('/breeds/');
      setBreeds(response.data);
    } catch (error) {
      console.error('Error fetching breeds:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openCreateModal = () => {
    setEditingAnimal(null);
    setFormData({
      inventory_number: '',
      gender: 'F',
      name: '',
      arrival_date: '',
      arrival_age_months: '',
      breed: '',
      parent: ''
    });
    setShowModal(true);
  };

  const openEditModal = (animal) => {
    setEditingAnimal(animal);
    setFormData({
      inventory_number: animal.inventory_number,
      gender: animal.gender,
      name: animal.name || '',
      arrival_date: animal.arrival_date,
      arrival_age_months: animal.arrival_age_months,
      breed: animal.breed,
      parent: animal.parent || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingAnimal) {
        await api.put(`/animals/${editingAnimal.id}/`, formData);
      } else {
        await api.post('/animals/', formData);
      }
      setShowModal(false);
      fetchAnimals();
    } catch (error) {
      setError(error.response?.data?.message || 'Ошибка сохранения');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Удалить животное?')) {
      try {
        await api.delete(`/animals/${id}/`);
        fetchAnimals();
      } catch (error) {
        alert('Ошибка удаления');
      }
    }
  };

  const viewWeightings = (animalId) => {
    navigate(`/weightings?animal=${animalId}`);
  };

  const getGenderName = (gender) => {
    return gender === 'M' ? 'Самец' : 'Самка';
  };

  return (
    <Container>
      <h2 className="my-4">Животные</h2>
      
      <Button variant="primary" onClick={openCreateModal} className="mb-3">
        Добавить животное
      </Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>№</th>
            <th>Инв. номер</th>
            <th>Кличка</th>
            <th>Пол</th>
            <th>Порода</th>
            <th>Тип</th>
            <th>Дата прибытия</th>
            <th>Возраст</th>
            <th>Взвешивания</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {animals.map(animal => (
            <tr key={animal.id}>
              <td>{animal.id}</td>
              <td>{animal.inventory_number}</td>
              <td>{animal.name}</td>
              <td>{getGenderName(animal.gender)}</td>
              <td>{animal.breed_name}</td>
              <td>{animal.animal_type}</td>
              <td>{animal.arrival_date}</td>
              <td>{animal.arrival_age_months} мес</td>
              <td>
                <Button 
                  variant="info" 
                  size="sm" 
                  onClick={() => viewWeightings(animal.id)}
                >
                  📊 ({animal.weightings?.length || 0})
                </Button>
              </td>
              <td>
                <Button 
                  variant="warning" 
                  size="sm" 
                  onClick={() => openEditModal(animal)}
                  className="me-2"
                >
                  ✏️
                </Button>
                <Button 
                  variant="danger" 
                  size="sm" 
                  onClick={() => handleDelete(animal.id)}
                >
                  🗑️
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Модальное окно для создания/редактирования */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingAnimal ? 'Редактировать животное' : 'Новое животное'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form.Group className="mb-3">
              <Form.Label>Инвентарный номер</Form.Label>
              <Form.Control
                type="text"
                name="inventory_number"
                value={formData.inventory_number}
                onChange={handleInputChange}
                placeholder="CO-2024-001"
                required
              />
              <Form.Text className="text-muted">
                Формат: AA-ГГГГ-001 (где AA - код животного)
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Кличка</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Пол</Form.Label>
              <Form.Select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                required
              >
                <option value="F">Самка</option>
                <option value="M">Самец</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Порода</Form.Label>
              <Form.Select
                name="breed"
                value={formData.breed}
                onChange={handleInputChange}
                required
              >
                <option value="">Выберите породу</option>
                {breeds.map(breed => (
                  <option key={breed.id} value={breed.id}>
                    {breed.name} ({breed.animal_type_name})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Дата прибытия</Form.Label>
              <Form.Control
                type="date"
                name="arrival_date"
                value={formData.arrival_date}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Возраст при прибытии (месяцев)</Form.Label>
              <Form.Control
                type="number"
                name="arrival_age_months"
                value={formData.arrival_age_months}
                onChange={handleInputChange}
                required
                min="1"
                max="1200"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Родитель (инвентарный номер)</Form.Label>
              <Form.Control
                type="text"
                name="parent"
                value={formData.parent}
                onChange={handleInputChange}
                placeholder="CO-2020-001 (необязательно)"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              {editingAnimal ? 'Сохранить' : 'Создать'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default AnimalsPage;