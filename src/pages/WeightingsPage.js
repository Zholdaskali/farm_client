import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { useSearchParams } from 'react-router-dom';

const WeightingsPage = () => {
  const [weightings, setWeightings] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingWeighting, setEditingWeighting] = useState(null);
  const [formData, setFormData] = useState({
    animal: '',
    date: '',
    weight_kg: '',
    notes: ''
  });
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const animalFilter = searchParams.get('animal');

  useEffect(() => {
    fetchWeightings();
    fetchAnimals();
  }, [animalFilter]);

  const fetchWeightings = async () => {
    try {
      let url = '/weightings/';
      if (animalFilter) {
        url += `?animal=${animalFilter}`;
      }
      const response = await api.get(url);
      setWeightings(response.data);
    } catch (error) {
      console.error('Error fetching weightings:', error);
    }
  };

  const fetchAnimals = async () => {
    try {
      const response = await api.get('/animals/');
      setAnimals(response.data);
    } catch (error) {
      console.error('Error fetching animals:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openCreateModal = () => {
    setEditingWeighting(null);
    setFormData({
      animal: animalFilter || '',
      date: new Date().toISOString().split('T')[0],
      weight_kg: '',
      notes: ''
    });
    setShowModal(true);
  };

  const openEditModal = (weighting) => {
    setEditingWeighting(weighting);
    setFormData({
      animal: weighting.animal,
      date: weighting.date,
      weight_kg: weighting.weight_kg,
      notes: weighting.notes || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingWeighting) {
        await api.put(`/weightings/${editingWeighting.id}/`, formData);
      } else {
        await api.post('/weightings/', formData);
      }
      setShowModal(false);
      fetchWeightings();
    } catch (error) {
      setError(error.response?.data?.message || 'Ошибка сохранения');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Удалить взвешивание?')) {
      try {
        await api.delete(`/weightings/${id}/`);
        fetchWeightings();
      } catch (error) {
        alert('Ошибка удаления');
      }
    }
  };

  const canEdit = (weighting) => {
    return user?.user_type === 'admin' || weighting.created_by === user?.id;
  };

  return (
    <Container>
      <h2 className="my-4">Взвешивания</h2>
      
      <Button variant="primary" onClick={openCreateModal} className="mb-3">
        Добавить взвешивание
      </Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Животное</th>
            <th>Вес (кг)</th>
            <th>Кто записал</th>
            <th>Примечания</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {weightings.map(weighting => (
            <tr key={weighting.id}>
              <td>{weighting.date}</td>
              <td>
                {weighting.animal_inventory} - {weighting.animal_name}
              </td>
              <td>{weighting.weight_kg}</td>
              <td>{weighting.created_by_username}</td>
              <td>{weighting.notes}</td>
              <td>
                {canEdit(weighting) && (
                  <>
                    <Button 
                      variant="warning" 
                      size="sm" 
                      onClick={() => openEditModal(weighting)}
                      className="me-2"
                    >
                      ✏️
                    </Button>
                    <Button 
                      variant="danger" 
                      size="sm" 
                      onClick={() => handleDelete(weighting.id)}
                    >
                      🗑️
                    </Button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Модальное окно */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingWeighting ? 'Редактировать взвешивание' : 'Новое взвешивание'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form.Group className="mb-3">
              <Form.Label>Животное</Form.Label>
              <Form.Select
                name="animal"
                value={formData.animal}
                onChange={handleInputChange}
                required
                disabled={!!animalFilter}
              >
                <option value="">Выберите животное</option>
                {animals.map(animal => (
                  <option key={animal.id} value={animal.id}>
                    {animal.inventory_number} - {animal.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Дата</Form.Label>
              <Form.Control
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Вес (кг)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                name="weight_kg"
                value={formData.weight_kg}
                onChange={handleInputChange}
                required
                min="0.1"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Примечания</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              {editingWeighting ? 'Сохранить' : 'Создать'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default WeightingsPage;