import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Zap, Lock, Mail, ArrowRight, ShieldCheck, User } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      toast.success(`Welcome back, ${res.fullName}!`);
      if (res.role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (userEmail, userPass) => {
    setEmail(userEmail);
    setPassword(userPass);
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5 px-3">
      <div className="card border-0 shadow-lg" style={{ maxWidth: '440px', width: '100%', borderRadius: '16px', overflow: 'hidden' }}>
        {/* Top Gradient Banner */}
        <div className="p-4 text-center bg-dark text-white position-relative" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #0369a1 100%)' }}>
          <div className="brand-icon mx-auto mb-3" style={{ width: '48px', height: '48px' }}>
            <Zap size={28} />
          </div>
          <h4 className="fw-bold font-sans mb-1">PowerPay EB Portal</h4>
          <p className="text-white-50 small mb-0">Sign in to your Electricity Board account</p>
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-dark fw-semibold small">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <Mail size={16} className="text-muted" />
                </span>
                <input
                  type="email"
                  className="form-control bg-light border-start-0"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label text-dark fw-semibold small">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <Lock size={16} className="text-muted" />
                </span>
                <input
                  type="password"
                  className="form-control bg-light border-start-0"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-eb-primary w-100 py-2.5 d-flex align-items-center justify-content-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status"></span>
                  Signing in...
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Demo Quick Logins */}
          <div className="mt-4 pt-3 border-top">
            <div className="text-muted small fw-semibold text-center mb-2">QUICK DEMO ACCESS</div>
            <div className="d-grid gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center justify-content-between px-3"
                onClick={() => fillCredentials('admin@eb.gov.in', 'Admin@123')}
              >
                <span className="d-flex align-items-center gap-1.5 font-sans">
                  <ShieldCheck size={15} />
                  <strong>Admin Login</strong> (Utility Manager)
                </span>
                <span className="font-mono text-muted small">admin@eb.gov.in</span>
              </button>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-flex align-items-center justify-content-between px-3"
                onClick={() => fillCredentials('customer1@gmail.com', 'Customer@123')}
              >
                <span className="d-flex align-items-center gap-1.5 font-sans">
                  <User size={15} />
                  <strong>Customer Login</strong> (Rajesh Kumar)
                </span>
                <span className="font-mono text-muted small">customer1@gmail.com</span>
              </button>
            </div>
          </div>

          <div className="text-center mt-4 text-muted small">
            Don't have an electricity connection registered?{' '}
            <Link to="/register" className="text-primary fw-semibold text-decoration-none">
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
