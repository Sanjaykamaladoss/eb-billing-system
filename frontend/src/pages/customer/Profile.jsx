import React, { useState, useEffect } from 'react';
import { customerService } from '../../services/customerService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UserCheck, MapPin, Phone, Mail, Save, Building, ShieldCheck } from 'lucide-react';

export const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const toast = useToast();

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await customerService.getMyProfile();
      setProfile(data);
      setFormData({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
      });
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    try {
      await customerService.updateCustomer(profile.id, formData);
      toast.success('Consumer profile updated successfully');
      fetchProfile();
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Consumer Profile & Account Settings</h3>
          <p className="text-muted small mb-0">Manage registered contact details, billing correspondence address, and notification preferences</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="eb-card p-4 text-center">
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3 shadow-md fw-bold"
              style={{ width: '80px', height: '80px', fontSize: '2rem' }}
            >
              {profile?.fullName?.charAt(0) || 'C'}
            </div>

            <h5 className="fw-bold text-dark font-sans mb-1">{profile?.fullName}</h5>
            <span className="badge bg-primary-subtle text-primary px-3 py-1.5 rounded-pill font-mono mb-3">
              {profile?.customerNumber}
            </span>

            <div className="text-start border-top pt-3 mt-2 small">
              <div className="text-muted py-1 d-flex align-items-center gap-2">
                <Mail size={15} className="text-primary" />
                <span className="font-mono text-dark">{profile?.email}</span>
              </div>
              <div className="text-muted py-1 d-flex align-items-center gap-2">
                <Phone size={15} className="text-primary" />
                <span className="font-mono text-dark">{profile?.phone}</span>
              </div>
              <div className="text-muted py-1 d-flex align-items-center gap-2">
                <MapPin size={15} className="text-primary" />
                <span className="text-dark">{profile?.city}, {profile?.state}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="eb-card">
            <div className="eb-card-header">
              <h5 className="fw-bold text-dark font-sans mb-0">Edit Contact & Address</h5>
            </div>

            <div className="eb-card-body">
              <form onSubmit={handleUpdate}>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      className="form-control"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control font-mono"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold text-dark">Email Address (Read-only)</label>
                    <input
                      type="email"
                      className="form-control bg-light font-mono"
                      value={formData.email}
                      disabled
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold text-dark">Service Address *</label>
                    <input
                      type="text"
                      name="address"
                      className="form-control"
                      value={formData.address}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold text-dark">City *</label>
                    <input
                      type="text"
                      name="city"
                      className="form-control"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold text-dark">State *</label>
                    <input
                      type="text"
                      name="state"
                      className="form-control"
                      value={formData.state}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold text-dark">Pincode *</label>
                    <input
                      type="text"
                      name="pincode"
                      className="form-control font-mono"
                      value={formData.pincode}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="text-end pt-3 border-top">
                  <button
                    type="submit"
                    className="btn btn-eb-primary rounded-pill px-4"
                    disabled={saving}
                  >
                    <Save size={15} className="me-1.5 inline" />
                    {saving ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
