import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navigation from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AnimalsPage from './pages/AnimalsPage';
import WeightingsPage from './pages/WeightingsPage';
import AnimalTypesPage from './pages/AnimalTypesPage';
import BreedsPage from './pages/BreedsPage';
import UsersPage from './pages/UsersPage';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navigation />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          <Route path="/animals" element={
            <PrivateRoute>
              <AnimalsPage />
            </PrivateRoute>
          } />
          
          <Route path="/weightings" element={
            <PrivateRoute>
              <WeightingsPage />
            </PrivateRoute>
          } />
          
          <Route path="/animal-types" element={
            <PrivateRoute>
              <AnimalTypesPage />
            </PrivateRoute>
          } />
          
          <Route path="/breeds" element={
            <PrivateRoute>
              <BreedsPage />
            </PrivateRoute>
          } />
          
          <Route path="/users" element={
            <PrivateRoute adminOnly={true}>
              <UsersPage />
            </PrivateRoute>
          } />
          
          <Route path="/" element={<Navigate to="/animals" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;