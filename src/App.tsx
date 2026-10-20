import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Employees from './pages/Employees';
import POS from './pages/POS';
import Sessions from './pages/Sessions';
import Reports from './pages/Reports';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import Deliveries from './pages/Deliveries';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="pos" element={<POS />} />
          <Route path="sessions" element={<Sessions />} />
          <Route
            path="categories"
            element={<ProtectedRoute adminOnly><Categories /></ProtectedRoute>}
          />
          <Route
            path="products"
            element={<ProtectedRoute adminOnly><Products /></ProtectedRoute>}
          />
          <Route
            path="employees"
            element={<ProtectedRoute adminOnly><Employees /></ProtectedRoute>}
          />
          <Route
            path="reports"
            element={<ProtectedRoute adminOnly><Reports /></ProtectedRoute>}
          />
          <Route
            path="customers"
            element={<ProtectedRoute adminOnly><Customers /></ProtectedRoute>}
          />
          <Route
            path="suppliers"
            element={<ProtectedRoute adminOnly><Suppliers /></ProtectedRoute>}
          />
          <Route
            path="deliveries"
            element={<ProtectedRoute adminOnly><Deliveries /></ProtectedRoute>}
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
