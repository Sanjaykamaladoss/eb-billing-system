import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';

// Public Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageCustomers } from './pages/admin/ManageCustomers';
import { ManageMeters } from './pages/admin/ManageMeters';
import { RecordReading } from './pages/admin/RecordReading';
import { ManageBills } from './pages/admin/ManageBills';
import { PaymentHistory } from './pages/admin/PaymentHistory';
import { TariffSettings } from './pages/admin/TariffSettings';
import { AdminComplaints } from './pages/admin/AdminComplaints';

// Customer Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { MyBills } from './pages/customer/MyBills';
import { MyReceipts } from './pages/customer/MyReceipts';
import { MyMeters } from './pages/customer/MyMeters';
import { CustomerComplaints } from './pages/customer/CustomerComplaints';
import { Profile } from './pages/customer/Profile';

// App Layout with Sidebar and Navbar
const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-container">
      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Navbar toggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <main className="content-wrapper">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Root Index Redirect
const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/customer/dashboard'} replace />;
};

export const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<RootRedirect />} />

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
              <Route element={<AppLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/customers" element={<ManageCustomers />} />
                <Route path="/admin/meters" element={<ManageMeters />} />
                <Route path="/admin/record-reading" element={<RecordReading />} />
                <Route path="/admin/bills" element={<ManageBills />} />
                <Route path="/admin/payments" element={<PaymentHistory />} />
                <Route path="/admin/tariffs" element={<TariffSettings />} />
                <Route path="/admin/complaints" element={<AdminComplaints />} />
              </Route>
            </Route>

            {/* Customer Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_CUSTOMER']} />}>
              <Route element={<AppLayout />}>
                <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                <Route path="/customer/bills" element={<MyBills />} />
                <Route path="/customer/receipts" element={<MyReceipts />} />
                <Route path="/customer/meters" element={<MyMeters />} />
                <Route path="/customer/complaints" element={<CustomerComplaints />} />
                <Route path="/customer/profile" element={<Profile />} />
              </Route>
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
