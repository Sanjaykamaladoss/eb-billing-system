import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Gauge,
  FileText,
  CreditCard,
  Sliders,
  LifeBuoy,
  ClipboardPenLine,
  Receipt,
  UserCheck,
  Zap,
} from 'lucide-react';

export const Sidebar = ({ isOpen, closeSidebar }) => {
  const { isAdmin, isCustomer, user } = useAuth();

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/meters', label: 'Meters & Connections', icon: Gauge },
    { to: '/admin/record-reading', label: 'Record Reading', icon: ClipboardPenLine },
    { to: '/admin/bills', label: 'Manage Bills', icon: FileText },
    { to: '/admin/payments', label: 'Payment Logs', icon: CreditCard },
    { to: '/admin/tariffs', label: 'Tariff Slabs', icon: Sliders },
    { to: '/admin/complaints', label: 'Complaints & Help', icon: LifeBuoy },
  ];

  const customerLinks = [
    { to: '/customer/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { to: '/customer/bills', label: 'My Bills', icon: FileText },
    { to: '/customer/receipts', label: 'Payment Receipts', icon: Receipt },
    { to: '/customer/meters', label: 'My Meters', icon: Gauge },
    { to: '/customer/complaints', label: 'Support & Tickets', icon: LifeBuoy },
    { to: '/customer/profile', label: 'My Profile', icon: UserCheck },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  return (
    <aside className={`sidebar ${isOpen ? 'show' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Zap size={22} />
        </div>
        <div>
          <div className="fw-bold text-white fs-5 font-sans lh-1">PowerPay EB</div>
          <div className="text-white-50 small mt-1" style={{ fontSize: '0.72rem' }}>
            Electricity Board Billing
          </div>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section-title">
          {isAdmin ? 'Administration' : 'Consumer Services'}
        </div>

        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <Icon size={18} />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="sidebar-user">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
            style={{ width: '34px', height: '34px', fontSize: '0.85rem' }}
          >
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <div className="text-white fw-semibold text-truncate small">
              {user?.fullName}
            </div>
            <div className="text-white-50 text-truncate font-mono" style={{ fontSize: '0.72rem' }}>
              {user?.email}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
