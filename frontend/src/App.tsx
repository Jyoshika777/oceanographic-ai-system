import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import UserManagement from './components/Admin/UserManagement';
import Dashboard from './components/Dashboard/Dashboard';
import OceanographicModule from './components/Oceanographic/OceanographicModule';
import FisheriesModule from './components/Fisheries/FisheriesModule';
import TaxonomyModule from './components/Taxonomy/TaxonomyModule';
import OtolithModule from './components/Otolith/OtolithModule';
import EDnaModule from './components/eDNA/EDnaModule';
import AnalyticsModule from './components/Analytics/AnalyticsModule';
import Layout from './components/common/Layout';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/admin/users"
        element={
          <PrivateRoute>
            <Layout>
              <UserManagement />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/oceanographic"
        element={
          <PrivateRoute>
            <Layout>
              <OceanographicModule />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/fisheries"
        element={
          <PrivateRoute>
            <Layout>
              <FisheriesModule />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/taxonomy"
        element={
          <PrivateRoute>
            <Layout>
              <TaxonomyModule />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/otolith"
        element={
          <PrivateRoute>
            <Layout>
              <OtolithModule />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/edna"
        element={
          <PrivateRoute>
            <Layout>
              <EDnaModule />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <PrivateRoute>
            <Layout>
              <AnalyticsModule />
            </Layout>
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;

