import React, { useState, useEffect } from 'react';
import { meterService } from '../../services/meterService';
import { customerService } from '../../services/customerService';
import { useToast } from '../../context/ToastContext';
import { Gauge, PlusCircle, Search, Filter, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

export const ManageMeters = () => {
  const [meters, setMeters] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    customerId: '',
    meterNumber: '',
    connectionType: 'DOMESTIC',
    phaseType: 'SINGLE_PHASE',
    sanctionedLoadKw: 2.5,
    initialReading: 0.0,
    installationDate: new Date().toISOString().split('T')[0],
  });

  const toast = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [metersData, customersData] = await Promise.all([
        meterService.getAllMeters(),
        customerService.getAllCustomers(),
      ]);
      setMeters(metersData);
      setCustomers(customersData);
    } catch (err) {
      toast.error('Failed to load meters data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateMeter = async (e) => {
    e.preventDefault();
    if (!formData.customerId) {
      toast.error('Please select a customer');
      return;
    }

    try {
      await meterService.createMeter({
        ...formData,
        customerId: Number(formData.customerId),
        sanctionedLoadKw: Number(formData.sanctionedLoadKw),
        initialReading: Number(formData.initialReading),
      });
      toast.success('Meter installed successfully');
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to install meter');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await meterService.updateMeterStatus(id, nextStatus);
      toast.success(`Meter status changed to ${nextStatus}`);
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to update meter status');
    }
  };

  const filteredMeters = meters.filter((m) => {
    const matchesSearch =
      m.meterNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.customerNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'ALL' || m.connectionType === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Meters & Service Connections</h3>
          <p className="text-muted small mb-0">Track physical electricity meters, sanctioned loads, and operational statuses</p>
        </div>

        <button
          className="btn btn-eb-primary btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3.5"
          onClick={() => setShowAddModal(true)}
        >
          <PlusCircle size={16} />
          <span>Install New Meter</span>
        </button>
      </div>

      {/* Filter Bar */}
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
                placeholder="Search meter number, consumer name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-4">
            <div className="d-flex align-items-center gap-2">
              <span className="small text-muted fw-semibold text-nowrap">Filter Type:</span>
              <select
                className="form-select form-select-sm"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="ALL">All Connection Types</option>
                <option value="DOMESTIC">Domestic (Residential)</option>
                <option value="COMMERCIAL">Commercial</option>
                <option value="INDUSTRIAL">Industrial</option>
              </select>
            </div>
          </div>

          <div className="col-md-3 text-md-end text-muted small">
            Showing {filteredMeters.length} of {meters.length} meters
          </div>
        </div>
      </div>

      {/* Meters Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Meter Number</th>
                <th>Consumer Name</th>
                <th>Category</th>
                <th>Phase & Load</th>
                <th>Latest Reading</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading meter data...
                  </td>
                </tr>
              ) : filteredMeters.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    No meters found.
                  </td>
                </tr>
              ) : (
                filteredMeters.map((meter) => (
                  <tr key={meter.id}>
                    <td className="font-mono fw-bold text-primary">{meter.meterNumber}</td>
                    <td>
                      <div className="fw-semibold text-dark font-sans">{meter.customerName}</div>
                      <div className="text-muted small font-mono">{meter.customerNumber}</div>
                    </td>
                    <td>
                      <span className={`badge badge-${meter.connectionType.toLowerCase()}`}>
                        {meter.connectionType}
                      </span>
                    </td>
                    <td>
                      <div className="small text-dark font-sans">
                        {meter.phaseType === 'THREE_PHASE' ? '3-Phase' : '1-Phase'}
                      </div>
                      <div className="text-muted small font-mono">{meter.sanctionedLoadKw} kW Load</div>
                    </td>
                    <td className="font-mono fw-semibold text-dark">
                      {meter.currentReading} kWh
                    </td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          meter.status === 'ACTIVE' ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-danger-subtle text-danger'
                        }`}
                      >
                        {meter.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        className={`btn btn-sm rounded-pill px-3 ${
                          meter.status === 'ACTIVE' ? 'btn-outline-danger' : 'btn-outline-success'
                        }`}
                        onClick={() => handleToggleStatus(meter.id, meter.status)}
                      >
                        {meter.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Meter Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <Gauge size={20} className="text-primary" />
                  <h5 className="modal-title font-sans fw-bold mb-0">Install New Meter</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowAddModal(false)}
                ></button>
              </div>

              <form onSubmit={handleCreateMeter}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Assign to Consumer *</label>
                    <select
                      name="customerId"
                      className="form-select"
                      value={formData.customerId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Choose Consumer --</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.fullName} ({c.customerNumber}) - {c.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Meter Serial Number *</label>
                    <input
                      type="text"
                      name="meterNumber"
                      className="form-control font-mono text-uppercase"
                      placeholder="e.g. MTR-90411"
                      value={formData.meterNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-dark">Connection Type *</label>
                      <select
                        name="connectionType"
                        className="form-select"
                        value={formData.connectionType}
                        onChange={handleChange}
                      >
                        <option value="DOMESTIC">Domestic</option>
                        <option value="COMMERCIAL">Commercial</option>
                        <option value="INDUSTRIAL">Industrial</option>
                      </select>
                    </div>

                    <div className="col-6">
                      <label className="form-label small fw-semibold text-dark">Phase *</label>
                      <select
                        name="phaseType"
                        className="form-select"
                        value={formData.phaseType}
                        onChange={handleChange}
                      >
                        <option value="SINGLE_PHASE">Single Phase</option>
                        <option value="THREE_PHASE">Three Phase</option>
                      </select>
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-dark">Sanctioned Load (kW) *</label>
                      <input
                        type="number"
                        step="0.1"
                        name="sanctionedLoadKw"
                        className="form-control font-mono"
                        value={formData.sanctionedLoadKw}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label small fw-semibold text-dark">Initial Reading (kWh)</label>
                      <input
                        type="number"
                        step="1"
                        name="initialReading"
                        className="form-control font-mono"
                        value={formData.initialReading}
                        onChange={handleChange}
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
                    Install Meter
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
