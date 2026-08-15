import React, { useState, useEffect } from 'react';
import { billService } from '../../services/billService';
import { BillBreakdownModal } from '../../components/BillBreakdownModal';
import { PaymentModal } from '../../components/PaymentModal';
import { ReceiptModal } from '../../components/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import { FileText, Layers, CreditCard, Clock, CheckCircle2, Search, Filter } from 'lucide-react';

export const MyBills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedBillForBreakdown, setSelectedBillForBreakdown] = useState(null);
  const [selectedBillForPay, setSelectedBillForPay] = useState(null);
  const [receiptToShow, setReceiptToShow] = useState(null);

  const toast = useToast();

  const fetchBills = async () => {
    setLoading(true);
    try {
      const data = await billService.getMyBills();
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

  const filteredBills = bills.filter((b) => {
    if (statusFilter === 'ALL') return true;
    return b.status === statusFilter;
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">My Electricity Bills</h3>
          <p className="text-muted small mb-0">Review billing statements, slab charge breakdowns, and pay outstanding balances online</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="eb-card mb-4 p-3">
        <div className="d-flex flex-wrap gap-2">
          {['ALL', 'PENDING', 'PAID', 'OVERDUE'].map((status) => (
            <button
              key={status}
              className={`btn btn-sm rounded-pill px-3.5 ${
                statusFilter === status ? 'btn-primary' : 'btn-outline-secondary'
              }`}
              onClick={() => setStatusFilter(status)}
            >
              {status === 'ALL' ? 'All Bills' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Bills Cards / Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Meter & Type</th>
                <th>Billing Cycle</th>
                <th>Units Consumed</th>
                <th>Billed Amount</th>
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
                    No bills found under this filter.
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill) => (
                  <tr key={bill.id}>
                    <td className="font-mono fw-bold text-primary">{bill.billNumber}</td>
                    <td>
                      <div className="font-mono text-dark fw-semibold">{bill.meterNumber}</div>
                      <span className={`badge badge-${bill.connectionType?.toLowerCase() || 'domestic'}`}>
                        {bill.connectionType || 'DOMESTIC'}
                      </span>
                    </td>
                    <td className="fw-semibold font-mono text-dark">{bill.billingMonth}</td>
                    <td className="font-mono fw-bold text-dark">{bill.unitsConsumed} kWh</td>
                    <td>
                      <div className="font-mono fw-bold text-dark fs-6">
                        ₹{bill.totalAmount?.toLocaleString('en-IN')}
                      </div>
                      {bill.subsidyAmount > 0 && (
                        <div className="text-success small font-mono">-₹{bill.subsidyAmount} subsidy</div>
                      )}
                    </td>
                    <td>
                      <div className={`font-mono small ${bill.overdue ? 'text-danger fw-bold' : 'text-muted'}`}>
                        {bill.dueDate}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${bill.status.toLowerCase()}`}>
                        {bill.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex align-items-center justify-content-end gap-1.5">
                        <button
                          className="btn btn-outline-secondary btn-sm p-1 px-2.5 rounded-2"
                          onClick={() => setSelectedBillForBreakdown(bill)}
                          title="View Slab Breakdown"
                        >
                          <Layers size={14} className="me-1 inline" />
                          <span className="small">Breakdown</span>
                        </button>

                        {bill.status !== 'PAID' ? (
                          <button
                            className="btn btn-success btn-sm p-1 px-3 rounded-2 fw-semibold"
                            onClick={() => setSelectedBillForPay(bill)}
                          >
                            <CreditCard size={14} className="me-1 inline" />
                            <span>Pay Now</span>
                          </button>
                        ) : (
                          <span className="badge bg-success-subtle text-success small py-1 px-2">
                            <CheckCircle2 size={12} className="me-1 inline" /> Paid
                          </span>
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

      {/* Breakdown Modal */}
      {selectedBillForBreakdown && (
        <BillBreakdownModal
          bill={selectedBillForBreakdown}
          onClose={() => setSelectedBillForBreakdown(null)}
        />
      )}

      {/* Payment Modal */}
      {selectedBillForPay && (
        <PaymentModal
          bill={selectedBillForPay}
          onClose={() => setSelectedBillForPay(null)}
          onPaymentSuccess={(receipt) => {
            setSelectedBillForPay(null);
            setReceiptToShow(receipt);
            fetchBills();
          }}
        />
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
