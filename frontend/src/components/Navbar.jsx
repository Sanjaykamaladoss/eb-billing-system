import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Zap, LogOut, User, ShieldCheck, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navbar = ({ toggleSidebar }) => {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="top-navbar">
      <div className="d-flex align-items-center gap-3">
        <button
          className="btn btn-sm btn-outline-secondary d-md-none"
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 rounded-pill">
            <Zap size={14} className="me-1" />
            {isAdmin ? 'Utility Admin Portal' : 'Consumer Self-Service'}
          </span>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        <div className="d-none d-sm-flex align-items-center text-end">
          <div>
            <div className="fw-bold text-dark font-sans" style={{ fontSize: '0.92rem' }}>
              {user?.fullName}
            </div>
            <div className="text-muted small">
              {isAdmin ? (
                <span className="text-primary fw-semibold">
                  <ShieldCheck size={13} className="me-1 inline" />
                  EB Administrator
                </span>
              ) : (
                <span className="text-secondary font-mono">
                  {user?.customerNumber || 'Consumer'}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="vr d-none d-sm-block"></div>

        <button
          className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3 py-1.5"
          onClick={logout}
          title="Sign Out"
        >
          <LogOut size={15} />
          <span className="d-none d-sm-inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
