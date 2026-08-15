import React, { useState, useEffect } from 'react';
import { billService } from '../../services/billService';
import { paymentService } from '../../services/paymentService';
import { BillBreakdownModal } from '../../components/BillBreakdownModal';
import { ReceiptModal } from '../../components/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import {
  FileText,
  Search,
  Filter,
  Layers,
  CheckCircle,
  Clock,
  AlertTriangle,
  CreditCard,
  Zap,
  Calendar,
  DollarSign,
} from 'lucide-react';

export const ManageBills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedBillForBreakdown, setSelectedBillForBreakdown] = useState(null);
  const [selectedBillForCash, setSelectedBillForCash] = useState(null);
  const [receiptToShow, setReceiptToShow] = useState(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchMonth, setBatchMonth] = useState(
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
  );
  const [cashRemarks, setCashRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const toast = useToast();

  const fetchBills = async () => {
    setLoading(true);
    try {
      const data = await billService.getAllBills();
      setBills(data);
    } catch (err) {
      toast.error('Failed to load electricity bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleBatchGenerate = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await billService.batchGenerateBills(batchMonth);
      toast.success(`Batch generation complete! Generated ${res.length} bills.`);
      setShowBatchModal(false);
      fetchBills();
    } catch (err) {
      toast.error(err.message || 'Batch generation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordOfflineCash = async (e) => {
    e.preventDefault();
    if (!selectedBillForCash) return;

    setActionLoading(true);
    try {
      const receipt = await paymentService.recordOfflinePayment(
        selectedBillForCash.id,
        selectedBillForCash.totalAmount,
        cashRemarks || 'EB Cash Counter Collection'
      );
      toast.success('Offline counter cash payment recorded. Bill marked as PAID.');
      setSelectedBillForCash(null);
      setCashRemarks('');
      setReceiptToShow(receipt);
      fetchBills();
    } catch (err) {
      toast.error(err.message || 'Failed to record cash payment');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredBills = bills.filter((b) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      b.billNumber.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerNumber.toLowerCase().includes(q) ||
      b.meterNumber.toLowerCase().includes(q) ||
      b.billingMonth.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Electricity Bills Master Ledger</h3>
          <p className="text-muted small mb-0">Generated monthly invoices, tariff calculations, due dates, and settlement records</p>
        </div>

        <button
          className="btn btn-eb-primary btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3.5"
          onClick={() => setShowBatchModal(true)}
        >
          <Zap size={16} />
          <span>Batch Monthly Billing</span>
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
                placeholder="Search by Bill No, Consumer, Meter, or Month..."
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
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending Payment</option>
                <option value="PAID">Paid / Settled</option>
                <option value="OVERDUE">Overdue Dues</option>
              </select>
            </div>
          </div>

          <div className="col-md-3 text-md-end text-muted small">
            Showing {filteredBills.length} of {bills.length} bills
          </div>
        </div>
      </div>

      {/* Bills Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Consumer & Meter</th>
                <th>Cycle (Month)</th>
                <th>Units (kWh)</th>
                <th>Total Billed</th>
                <th>Due Date</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading bills...
                  </td>
                </tr>
              ) : filteredBills.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-muted">
                    No electricity bills found.
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill) => (
                  <tr key={bill.id}>
                    <td className="font-mono fw-bold text-primary">{bill.billNumber}</td>
                    <td>
                      <div className="fw-semibold text-dark font-sans">{bill.customerName}</div>
                      <div className="text-muted small font-mono">
                        {bill.meterNumber} ({bill.connectionType})
                      </div>
                    </td>
                    <td className="fw-medium font-mono text-dark">{bill.billingMonth}</td>
                    <td className="font-mono fw-semibold text-dark">{bill.unitsConsumed} kWh</td>
                    <td>
                      <div className="font-mono fw-bold text-dark fs-6">
                        ₹{bill.totalAmount?.toLocaleString('en-IN')}
                      </div>
                      {bill.subsidyAmount > 0 && (
                        <div className="text-success small font-mono">-₹{bill.subsidyAmount} subsidy</div>
                      )}
                    </td>
                    <td>
                      <div className={`small font-mono ${bill.overdue ? 'text-danger fw-bold' : 'text-muted'}`}>
                        {bill.dueDate}
                      </div>
                      {bill.status === 'PENDING' && bill.overdue && (
                        <span className="badge bg-danger-subtle text-danger small">Overdue</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge badge-${bill.status.toLowerCase()}`}>
                        {bill.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex align-items-center justify-content-end gap-1.5">
                        <button
                          className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-2"
                          onClick={() => setSelectedBillForBreakdown(bill)}
                          title="View Slab Calculation Breakdown"
                        >
                          <Layers size={14} className="me-1 inline" />
                          <span className="small">Breakdown</span>
                        </button>

                        {bill.status !== 'PAID' && (
                          <button
                            className="btn btn-outline-success btn-sm p-1 px-2 rounded-2"
                            onClick={() => setSelectedBillForCash(bill)}
                            title="Collect Counter Cash Payment"
                          >
                            <DollarSign size={14} className="me-1 inline" />
                            <span className="small">Pay Cash</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slab Breakdown Modal */}
      {selectedBillForBreakdown && (
        <BillBreakdownModal
          bill={selectedBillForBreakdown}
          onClose={() => setSelectedBillForBreakdown(null)}
        />
      )}

      {/* Cash Payment Collection Modal */}
      {selectedBillForCash && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-success text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <DollarSign size={22} />
                  <h5 className="modal-title font-sans fw-bold mb-0">Record Counter Cash Payment</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedBillForCash(null)}
                ></button>
              </div>

              <form onSubmit={handleRecordOfflineCash}>
                <div className="modal-body p-4">
                  <div className="p-3 bg-light rounded-3 border mb-3">
                    <div className="text-muted small">BILL NUMBER</div>
                    <div className="font-mono fw-bold text-dark">{selectedBillForCash.billNumber}</div>

                    <div className="text-muted small mt-2">CONSUMER</div>
                    <div className="fw-semibold text-dark">{selectedBillForCash.customerName}</div>

                    <hr className="my-2" />
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold">Amount to Collect:</span>
                      <span className="fs-4 font-mono fw-bold text-success">
                        ₹{selectedBillForCash.totalAmount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Cashier Remarks / Counter Tag</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Counter 3 - Received Cash by Officer"
                      value={cashRemarks}
                      onChange={(e) => setCashRemarks(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-footer bg-light border-0 py-3 px-4">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setSelectedBillForCash(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-success rounded-pill px-4"
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Recording...' : 'Confirm Cash Received'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Batch Generation Modal */}
      {showBatchModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <Zap size={20} className="text-primary" />
                  <h5 className="modal-title font-sans fw-bold mb-0">Batch Monthly Bill Generation</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowBatchModal(false)}
                ></button>
              </div>

              <form onSubmit={handleBatchGenerate}>
                <div className="modal-body p-4">
                  <p className="text-muted small">
                    This automated utility task will scan all active electricity meters with recorded readings for the selected billing month and generate individual customer invoices with slab tariff breakdowns.
                  </p>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">Target Billing Cycle (Month) *</label>
                    <input
                      type="month"
                      className="form-control font-mono"
                      value={batchMonth}
                      onChange={(e) => setBatchMonth(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer bg-light border-0 py-3 px-4">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setShowBatchModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-eb-primary rounded-pill px-4"
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Generating Batch...' : 'Start Batch Generation'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptToShow && (
        <ReceiptModal
          receipt={receiptToShow}
          onClose={() => setReceiptToShow(null)}
        />
      )}
    </div>
  );
};
