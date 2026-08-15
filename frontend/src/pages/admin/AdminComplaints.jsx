import React, { useState, useEffect } from 'react';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../context/ToastContext';
import { LifeBuoy, Search, Filter, MessageSquare, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [actionStatus, setActionStatus] = useState('IN_PROGRESS');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const data = await complaintService.getAllComplaints();
      setComplaints(data);
    } catch (err) {
      toast.error('Failed to load consumer complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleOpenAction = (c) => {
    setSelectedComplaint(c);
    setActionStatus(c.status === 'OPEN' ? 'IN_PROGRESS' : c.status);
    setAdminRemarks(c.adminRemarks || '');
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setSubmitting(true);
    try {
      await complaintService.updateComplaintStatus(selectedComplaint.id, {
        status: actionStatus,
        adminRemarks,
      });
      toast.success('Complaint status and remarks updated');
      setSelectedComplaint(null);
      fetchComplaints();
    } catch (err) {
      toast.error(err.message || 'Failed to update complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      c.ticketNumber.toLowerCase().includes(q) ||
      c.customerName.toLowerCase().includes(q) ||
      c.subject.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Consumer Grievance Desk</h3>
          <p className="text-muted small mb-0">Manage service tickets, meter fault reports, and billing discrepancy resolutions</p>
        </div>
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
                placeholder="Search ticket number, consumer, or issue..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-4">
            <div className="d-flex align-items-center gap-2">
              <span className="small text-muted fw-semibold text-nowrap">Status:</span>
              <select
                className="form-select form-select-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Tickets</option>
                <option value="OPEN">Open (Action Required)</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>
          </div>

          <div className="col-md-3 text-md-end text-muted small">
            Showing {filteredComplaints.length} of {complaints.length} tickets
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Ticket No</th>
                <th>Consumer & Meter</th>
                <th>Category</th>
                <th>Subject & Description</th>
                <th>Priority</th>
                <th>Status</th>
                <th className="text-end">Action</th>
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
              ) : filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    No support tickets found.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c) => (
                  <tr key={c.id}>
                    <td className="font-mono fw-bold text-primary">{c.ticketNumber}</td>
                    <td>
                      <div className="fw-semibold text-dark font-sans">{c.customerName}</div>
                      <div className="text-muted small font-mono">{c.meterNumber || c.customerNumber}</div>
                    </td>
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
                    <td className="text-end">
                      <button
                        className="btn btn-outline-primary btn-sm rounded-pill px-3"
                        onClick={() => handleOpenAction(c)}
                      >
                        <MessageSquare size={13} className="me-1 inline" />
                        <span>Respond</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Response Modal */}
      {selectedComplaint && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <LifeBuoy size={20} className="text-primary" />
                  <h5 className="modal-title font-sans fw-bold mb-0">
                    Resolve Grievance: {selectedComplaint.ticketNumber}
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedComplaint(null)}
                ></button>
              </div>

              <form onSubmit={handleUpdateStatus}>
                <div className="modal-body p-4">
                  <div className="p-3 bg-light rounded-3 border mb-3">
                    <div className="fw-bold text-dark font-sans fs-6 mb-1">{selectedComplaint.subject}</div>
                    <div className="text-muted small mb-2">{selectedComplaint.description}</div>
                    <div className="d-flex gap-3 text-muted small font-mono">
                      <span>Consumer: {selectedComplaint.customerName}</span>
                      <span>Meter: {selectedComplaint.meterNumber}</span>
                      <span>Category: {selectedComplaint.category}</span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Update Ticket Status *</label>
                    <select
                      className="form-select"
                      value={actionStatus}
                      onChange={(e) => setActionStatus(e.target.value)}
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress (Technician Dispatched / Investigating)</option>
                      <option value="RESOLVED">Resolved (Issue Fixed / Clarified)</option>
                      <option value="REJECTED">Rejected (Invalid Request)</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Admin Resolution Notes / Remarks *</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="Enter resolution details communicated to consumer..."
                      value={adminRemarks}
                      onChange={(e) => setAdminRemarks(e.target.value)}
                      required
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer bg-light border-0 py-3 px-4">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setSelectedComplaint(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-eb-primary rounded-pill px-4"
                    disabled={submitting}
                  >
                    {submitting ? 'Saving...' : 'Save Resolution'}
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
