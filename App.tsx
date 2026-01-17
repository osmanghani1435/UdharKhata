import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CustomerDetail from './pages/CustomerDetail';
import Reports from './pages/Reports';

const AppContent = () => {
  return (
    <Routes>
      <Route path="/" element={
          <Layout>
            <Dashboard />
          </Layout>
      } />
      
      <Route path="/customer/:id" element={
          <Layout>
            <CustomerDetail />
          </Layout>
      } />
      
      <Route path="/reports" element={
          <Layout>
            <Reports />
          </Layout>
      } />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}