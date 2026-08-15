import React, { useState, useEffect } from 'react';
import { tariffService } from '../../services/tariffService';
import { useToast } from '../../context/ToastContext';
import { Sliders, PlusCircle, Edit2, Trash2, CheckCircle2, Zap } from 'lucide-react';

export const TariffSettings = () => {
  const [tariffs, setTariffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTariff, setEditingTariff] = useState(null);
  const [formData, setFormData] = useState({
    connectionType: 'DOMESTIC',
    fromUnit: 0,
    toUnit: 100,
    ratePerUnit: 0.0,
    fixedCharge: 50.0,
    taxPercentage: 5.0,
    subsidyPerUnit: 0.0,
    description: '',
    active: true,
  });

  const toast = useToast();

  const fetchTariffs = async () => {
    setLoading(true);
    try {
      const data = await tariffService.getAllTariffs();
      setTariffs(data);
    } catch (err) {
      toast.error('Failed to load tariff slabs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTariffs();
  }, []);

  const handleOpenAdd = () => {
    setEditingTariff(null);
    setFormData({
      connectionType: 'DOMESTIC',
      fromUnit: 0,
      toUnit: 100,
      ratePerUnit: 0.0,
      fixedCharge: 50.0,
      taxPercentage: 5.0,
      subsidyPerUnit: 0.0,
      description: '',
      active: true,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (t) => {
    setEditingTariff(t);
    setFormData({
      connectionType: t.connectionType,
      fromUnit: t.fromUnit,
      toUnit: t.toUnit,
      ratePerUnit: t.ratePerUnit,
      fixedCharge: t.fixedCharge || 0.0,
      taxPercentage: t.taxPercentage || 5.0,
      subsidyPerUnit: t.subsidyPerUnit || 0.0,
      description: t.description || '',
      active: t.active,
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        fromUnit: Number(formData.fromUnit),
        toUnit: Number(formData.toUnit),
        ratePerUnit: Number(formData.ratePerUnit),
        fixedCharge: Number(formData.fixedCharge),
        taxPercentage: Number(formData.taxPercentage),
        subsidyPerUnit: Number(formData.subsidyPerUnit),
      };

      if (editingTariff) {
        await tariffService.updateTariff(editingTariff.id, payload);
        toast.success('Tariff slab updated successfully');
      } else {
        await tariffService.createTariff(payload);
        toast.success('New tariff slab created');
      }
      setShowModal(false);
      fetchTariffs();
    } catch (err) {
      toast.error(err.message || 'Failed to save tariff slab');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this tariff slab?')) return;
    try {
      await tariffService.deleteTariff(id);
      toast.success('Tariff slab deleted');
      fetchTariffs();
    } catch (err) {
      toast.error(err.message || 'Failed to delete slab');
    }
  };

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Tariff Slabs & Regulatory Rates</h3>
          <p className="text-muted small mb-0">Configure electricity price per unit tiers, fixed maintenance charges, and government subsidy schemes</p>
        </div>

        <button
          className="btn btn-eb-primary btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3.5"
          onClick={handleOpenAdd}
        >
          <PlusCircle size={16} />
          <span>Add New Slab</span>
        </button>
      </div>

      {/* Slabs Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Slab Range (Units)</th>
                <th>Rate / Unit (₹)</th>
                <th>Fixed Charge</th>
                <th>Tax %</th>
                <th>Subsidy / Unit</th>
                <th>Description</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading tariff slabs...
                  </td>
                </tr>
              ) : tariffs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-muted">
                    No tariff slabs configured.
                  </td>
                </tr>
              ) : (
                tariffs.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className={`badge badge-${t.connectionType.toLowerCase()}`}>
                        {t.connectionType}
                      </span>
                    </td>
                    <td className="font-mono fw-bold text-dark">
                      {t.fromUnit} - {t.toUnit >= 999999 ? 'Above' : t.toUnit} Units
                    </td>
                    <td className="font-mono fw-bold text-primary fs-6">
                      ₹{t.ratePerUnit?.toFixed(2)}
                    </td>
                    <td className="font-mono text-dark">₹{t.fixedCharge?.toFixed(2)}</td>
                    <td className="font-mono text-secondary">{t.taxPercentage}%</td>
                    <td className="font-mono text-success">
                      {t.subsidyPerUnit > 0 ? `₹${t.subsidyPerUnit?.toFixed(2)}` : '---'}
                    </td>
                    <td className="small text-muted">{t.description || 'Standard Slab'}</td>
                    <td className="text-end">
                      <div className="d-flex align-items-center justify-content-end gap-1.5">
                        <button
                          className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-2"
                          onClick={() => handleOpenEdit(t)}
                          title="Edit Slab"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm p-1 px-2 rounded-2"
                          onClick={() => handleDelete(t.id)}
                          title="Delete Slab"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <Sliders size={20} className="text-primary" />
                  <h5 className="modal-title font-sans fw-bold mb-0">
                    {editingTariff ? 'Edit Tariff Slab' : 'Create Tariff Slab'}
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  <div className="row g-3 mb-3">
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold text-dark">Connection Type *</label>
                      <select
                        name="connectionType"
                        className="form-select"
                        value={formData.connectionType}
                        onChange={handleChange}
                        required
                      >
                        <option value="DOMESTIC">Domestic (Residential)</option>
                        <option value="COMMERCIAL">Commercial</option>
                        <option value="INDUSTRIAL">Industrial</option>
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold text-dark">From Units *</label>
                      <input
                        type="number"
                        name="fromUnit"
                        className="form-control font-mono"
                        value={formData.fromUnit}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold text-dark">To Units (999999 for infinity) *</label>
                      <input
                        type="number"
                        name="toUnit"
                        className="form-control font-mono"
                        value={formData.toUnit}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-3">
                      <label className="form-label small fw-semibold text-dark">Rate / Unit (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        name="ratePerUnit"
                        className="form-control font-mono fw-bold text-primary"
                        value={formData.ratePerUnit}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label small fw-semibold text-dark">Fixed Charge (₹)</label>
                      <input
                        type="number"
                        step="1"
                        name="fixedCharge"
                        className="form-control font-mono"
                        value={formData.fixedCharge}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label small fw-semibold text-dark">Tax / Duty %</label>
                      <input
                        type="number"
                        step="0.1"
                        name="taxPercentage"
                        className="form-control font-mono"
                        value={formData.taxPercentage}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label small fw-semibold text-dark">Subsidy / Unit (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        name="subsidyPerUnit"
                        className="form-control font-mono text-success"
                        value={formData.subsidyPerUnit}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Description</label>
                    <input
                      type="text"
                      name="description"
                      className="form-control"
                      placeholder="e.g. Domestic Tier 1 Subsidized"
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="modal-footer bg-light border-0 py-3 px-4">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-eb-primary rounded-pill px-4">
                    {editingTariff ? 'Save Changes' : 'Create Slab'}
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
