import React, { useState, useEffect } from 'react';
import { paymentService } from '../../services/paymentService';
import { ReceiptModal } from '../../components/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import { Receipt, Search, CreditCard, CheckCircle2, Printer } from 'lucide-react';

export const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const toast = useToast();

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const data = await paymentService.getAllPayments();
      setPayments(data);
    } catch (err) {
      toast.error('Failed to load payment transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter((p) => {
    const q = searchTerm.toLowerCase();
    return (
      p.receiptNumber.toLowerCase().includes(q) ||
      p.transactionId.toLowerCase().includes(q) ||
      p.customerName.toLowerCase().includes(q) ||
      p.billNumber.toLowerCase().includes(q) ||
      (p.razorpayPaymentId && p.razorpayPaymentId.toLowerCase().includes(q))
    );
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Payment Transactions & Audit Log</h3>
          <p className="text-muted small mb-0">Verified collections through Razorpay PG channels and counter cash payments</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="eb-card mb-4 p-3">
        <div className="row g-2 align-items-center">
          <div className="col-md-6">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light border-end-0">
                <Search size={15} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control bg-light border-start-0"
                placeholder="Search by Receipt No, Txn ID, Consumer, or Bill No..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6 text-md-end text-muted small">
            Showing {filteredPayments.length} of {payments.length} transactions
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Receipt No</th>
                <th>Transaction ID</th>
                <th>Consumer Name</th>
                <th>Bill Number</th>
                <th>Amount Paid</th>
                <th>Payment Channel</th>
                <th>Paid Timestamp</th>
                <th className="text-end">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading transactions...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-muted">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="font-mono fw-bold text-success">{payment.receiptNumber}</td>
                    <td className="font-mono small text-secondary">{payment.transactionId}</td>
                    <td>
                      <div className="fw-semibold text-dark font-sans">{payment.customerName}</div>
                      <div className="text-muted small font-mono">{payment.customerNumber}</div>
                    </td>
                    <td className="font-mono text-dark">{payment.billNumber}</td>
                    <td className="font-mono fw-bold text-dark fs-6">
                      ₹{payment.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border font-mono small">
                        {payment.paymentMethod || 'RAZORPAY_ONLINE'}
                      </span>
                    </td>
                    <td className="font-mono small text-muted">
                      {payment.paidAt ? new Date(payment.paidAt).toLocaleString('en-IN') : 'N/A'}
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-outline-primary btn-sm rounded-pill px-3"
                        onClick={() => setSelectedReceipt(payment)}
                      >
                        <Printer size={13} className="me-1 inline" />
                        <span>Print</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
};
