import React, { useState, useEffect } from 'react';
import { complaintService } from '../../services/complaintService';
import { meterService } from '../../services/meterService';
import { useToast } from '../../context/ToastContext';
import { LifeBuoy, PlusCircle, MessageSquare, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export const CustomerComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [meters, setMeters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    meterId: '',
    category: 'BILL_DISCREPANCY',
    subject: '',
    description: '',
    priority: 'MEDIUM',
  });
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [complaintsData, metersData] = await Promise.all([
        complaintService.getMyComplaints(),
        meterService.getMyMeters(),
      ]);
      setComplaints(complaintsData);
      setMeters(metersData);
      if (metersData.length > 0) {
        setFormData((prev) => ({ ...prev, meterId: metersData[0].id }));
      }
    } catch (err) {
      toast.error('Failed to load support complaints');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await complaintService.createComplaint({
        ...formData,
        meterId: formData.meterId ? Number(formData.meterId) : null,
      });
      toast.success('Complaint registered successfully! Ticket created.');
      setShowModal(false);
      setFormData({
        meterId: meters[0]?.id || '',
        category: 'BILL_DISCREPANCY',
        subject: '',
        description: '',
        priority: 'MEDIUM',
      });
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Consumer Helpdesk & Support Tickets</h3>
          <p className="text-muted small mb-0">Report meter defects, power outages, tariff questions, and track resolution timeline</p>
        </div>

        <button
          className="btn btn-eb-primary btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3.5"
          onClick={() => setShowModal(true)}
        >
          <PlusCircle size={16} />
          <span>Raise New Ticket</span>
        </button>
      </div>

      {/* Tickets List */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Ticket No</th>
                <th>Category</th>
                <th>Subject & Description</th>
                <th>Linked Meter</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Resolution Remarks</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading tickets...
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    You have no active support tickets or complaints.
                  </td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c.id}>
                    <td className="font-mono fw-bold text-primary">{c.ticketNumber}</td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        {c.category?.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark font-sans small">{c.subject}</div>
                      <div className="text-muted small text-truncate" style={{ maxWidth: '280px' }}>
                        {c.description}
                      </div>
                    </td>
                    <td className="font-mono text-muted small">{c.meterNumber || 'General'}</td>
                    <td>
                      <span
                        className={`badge ${
                          c.priority === 'HIGH' || c.priority === 'URGENT'
                            ? 'bg-danger text-white'
                            : 'bg-secondary text-white'
                        }`}
                      >
                        {c.priority}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          c.status === 'RESOLVED'
                            ? 'bg-success-subtle text-success'
                            : c.status === 'IN_PROGRESS'
                            ? 'bg-warning-subtle text-warning'
                            : 'bg-danger-subtle text-danger'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td>
                      {c.adminRemarks ? (
                        <div className="p-2 bg-light rounded-2 border small font-sans text-dark" style={{ maxWidth: '250px' }}>
                          {c.adminRemarks}
                        </div>
                      ) : (
                        <span className="text-muted small italic">Awaiting response</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Raise Ticket Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <LifeBuoy size={20} className="text-primary" />
                  <h5 className="modal-title font-sans fw-bold mb-0">Submit Service Grievance</h5>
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
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">Issue Category *</label>
                      <select
                        name="category"
                        className="form-select"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="BILL_DISCREPANCY">Billing Discrepancy / High Bill</option>
                        <option value="METER_FAULT">Meter Fault / Display Issue</option>
                        <option value="WRONG_READING">Incorrect Meter Reading Recorded</option>
                        <option value="POWER_OUTAGE">Frequent Power Outage / Low Voltage</option>
                        <option value="NEW_CONNECTION">Load Enhancement / Tariff Change</option>
                        <option value="OTHER">Other Query</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">Select Meter</label>
                      <select
                        name="meterId"
                        className="form-select font-mono"
                        value={formData.meterId}
                        onChange={handleChange}
                      >
                        <option value="">General Account (No Specific Meter)</option>
                        {meters.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.meterNumber} ({m.connectionType})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Subject / Title *</label>
                    <input
                      type="text"
                      name="subject"
                      className="form-control"
                      placeholder="e.g. Current reading is 20 units higher than actual meter dial"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Detailed Description *</label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows="4"
                      placeholder="Please provide full details including dial numbers or date of incident..."
                      value={formData.description}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Priority</label>
                    <select
                      name="priority"
                      className="form-select"
                      value={formData.priority}
                      onChange={handleChange}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High (Urgent Attention)</option>
                    </select>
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
                  <button
                    type="submit"
                    className="btn btn-eb-primary rounded-pill px-4"
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting...' : 'Submit Grievance'}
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
