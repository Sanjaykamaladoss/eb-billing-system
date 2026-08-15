import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Zap, Lock, Mail, User, Phone, MapPin, Gauge, ArrowRight } from 'lucide-react';

export const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    meterNumber: '',
    connectionType: 'DOMESTIC',
    phaseType: 'SINGLE_PHASE',
    sanctionedLoadKw: 2.5,
  });

  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await register(formData);
      toast.success(`Registration successful! Welcome to EB Portal, ${res.fullName}`);
      navigate('/customer/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5 px-3">
      <div className="card border-0 shadow-lg" style={{ maxWidth: '650px', width: '100%', borderRadius: '16px', overflow: 'hidden' }}>
        <div className="p-4 text-center bg-dark text-white" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #0369a1 100%)' }}>
          <div className="brand-icon mx-auto mb-2" style={{ width: '44px', height: '44px' }}>
            <Zap size={24} />
          </div>
          <h4 className="fw-bold font-sans mb-1">New Consumer Registration</h4>
          <p className="text-white-50 small mb-0">Create an Electricity Board consumer profile and register your meter</p>
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <h6 className="fw-bold text-primary mb-3 text-uppercase small tracking-wide">
              1. Personal & Contact Details
            </h6>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold text-dark">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  className="form-control"
                  placeholder="e.g. Ramesh Chandra"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold text-dark">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  placeholder="e.g. 9841099887"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold text-dark">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="ramesh@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold text-dark">Account Password</label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <h6 className="fw-bold text-primary mb-3 mt-4 text-uppercase small tracking-wide">
              2. Service Connection Address
            </h6>

            <div className="row g-3 mb-3">
              <div className="col-12">
                <label className="form-label small fw-semibold text-dark">Street / Door Address</label>
                <input
                  type="text"
                  name="address"
                  className="form-control"
                  placeholder="Plot 12, Anna Nagar West"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold text-dark">City</label>
                <input
                  type="text"
                  name="city"
                  className="form-control"
                  placeholder="Chennai"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold text-dark">State</label>
                <input
                  type="text"
                  name="state"
                  className="form-control"
                  placeholder="Tamil Nadu"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold text-dark">Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  className="form-control"
                  placeholder="600040"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <h6 className="fw-bold text-primary mb-3 mt-4 text-uppercase small tracking-wide">
              3. Electricity Meter Specification
            </h6>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label small fw-semibold text-dark">Meter Number</label>
                <input
                  type="text"
                  name="meterNumber"
                  className="form-control font-mono text-uppercase"
                  placeholder="MTR-88219 (or blank)"
                  value={formData.meterNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold text-dark">Connection Type</label>
                <select
                  name="connectionType"
                  className="form-select"
                  value={formData.connectionType}
                  onChange={handleChange}
                >
                  <option value="DOMESTIC">Domestic (Residential)</option>
                  <option value="COMMERCIAL">Commercial (Offices / Shops)</option>
                  <option value="INDUSTRIAL">Industrial (Factory / HT)</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold text-dark">Phase Type</label>
                <select
                  name="phaseType"
                  className="form-select"
                  value={formData.phaseType}
                  onChange={handleChange}
                >
                  <option value="SINGLE_PHASE">Single Phase (1Φ)</option>
                  <option value="THREE_PHASE">Three Phase (3Φ)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-eb-primary w-100 py-2.5 fs-6 shadow-sm"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Registering Account...
                </>
              ) : (
                'Complete Registration & Get Customer ID'
              )}
            </button>
          </form>

          <div className="text-center mt-3 text-muted small">
            Already registered with Electricity Board?{' '}
            <Link to="/login" className="text-primary fw-semibold text-decoration-none">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
