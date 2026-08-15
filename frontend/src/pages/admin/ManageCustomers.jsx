import React, { useState, useEffect } from 'react';
import { customerService } from '../../services/customerService';
import { useToast } from '../../context/ToastContext';
import { Users, UserPlus, Search, Edit2, Trash2, Gauge, X, MapPin, Mail, Phone } from 'lucide-react';

export const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const toast = useToast();

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await customerService.getAllCustomers();
      setCustomers(data);
    } catch (err) {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      await customerService.createCustomer(formData);
      toast.success('Customer profile created successfully');
      setShowAddModal(false);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
      });
      fetchCustomers();
    } catch (err) {
      toast.error(err.message || 'Failed to create customer');
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer? This will also remove their meters and bills.')) return;
    try {
      await customerService.deleteCustomer(id);
      toast.success('Customer deleted successfully');
      fetchCustomers();
    } catch (err) {
      toast.error(err.message || 'Failed to delete customer');
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.customerNumber.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Customer Management</h3>
          <p className="text-muted small mb-0">Registry of all consumer connections, service addresses, and contact info</p>
        </div>

        <button
          className="btn btn-eb-primary btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3.5"
          onClick={() => setShowAddModal(true)}
        >
          <UserPlus size={16} />
          <span>Add New Customer</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="eb-card mb-4 p-3">
        <div className="row g-2 align-items-center">
          <div className="col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light border-end-0">
                <Search size={15} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control bg-light border-start-0"
                placeholder="Search by name, ID, email, phone, or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-7 text-md-end text-muted small">
            Showing {filteredCustomers.length} of {customers.length} registered customers
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Consumer ID</th>
                <th>Full Name</th>
                <th>Contact</th>
                <th>Address & City</th>
                <th>Linked Meters</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading customer data...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    No customers found matching your search.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id}>
                    <td className="font-mono fw-bold text-primary">{cust.customerNumber}</td>
                    <td>
                      <div className="fw-semibold text-dark font-sans">{cust.fullName}</div>
                      <div className="text-muted small font-mono">{cust.email}</div>
                    </td>
                    <td>
                      <div className="text-dark small d-flex align-items-center gap-1">
                        <Phone size={13} className="text-muted" />
                        {cust.phone}
                      </div>
                    </td>
                    <td>
                      <div className="text-dark small text-truncate" style={{ maxWidth: '220px' }}>
                        {cust.address}
                      </div>
                      <div className="text-muted small font-mono">{cust.city}, {cust.pincode}</div>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border font-mono">
                        <Gauge size={13} className="me-1 inline text-primary" />
                        {cust.meterCount || cust.meters?.length || 0} Meter(s)
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-outline-danger btn-sm p-1 px-2 rounded-2"
                        onClick={() => handleDeleteCustomer(cust.id)}
                        title="Delete Customer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <UserPlus size={20} className="text-primary" />
                  <h5 className="modal-title font-sans fw-bold mb-0">Register New Consumer</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowAddModal(false)}
                ></button>
              </div>

              <form onSubmit={handleCreateCustomer}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">Full Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        className="form-control"
                        placeholder="e.g. Anand Sundaram"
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
                        className="form-control"
                        placeholder="e.g. 9840123456"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        placeholder="anand@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">Default Password</label>
                      <input
                        type="password"
                        name="password"
                        className="form-control"
                        placeholder="Leave blank for auto-generated"
                        value={formData.password}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">Street Address *</label>
                      <input
                        type="text"
                        name="address"
                        className="form-control"
                        placeholder="Door 10, 2nd Main Road"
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
                        placeholder="Chennai"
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
                        placeholder="Tamil Nadu"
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
                        className="form-control"
                        placeholder="600001"
                        value={formData.pincode}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer bg-light border-0 py-3 px-4">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-eb-primary rounded-pill px-4">
                    Save Customer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
