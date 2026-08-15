import React, { useState, useEffect } from 'react';
import { paymentService } from '../../services/paymentService';
import { ReceiptModal } from '../../components/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import { Receipt, Search, Printer, Download, CheckCircle2 } from 'lucide-react';

export const MyReceipts = () => {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const toast = useToast();

  const fetchReceipts = async () => {
    setLoading(true);
    try {
      const data = await paymentService.getMyPayments();
      setReceipts(data);
    } catch (err) {
      toast.error('Failed to load payment receipts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipts();
  }, []);

  const filteredReceipts = receipts.filter((r) => {
    const q = searchTerm.toLowerCase();
    return (
      r.receiptNumber.toLowerCase().includes(q) ||
      r.billNumber.toLowerCase().includes(q) ||
      r.transactionId.toLowerCase().includes(q) ||
      (r.billingMonth && r.billingMonth.toLowerCase().includes(q))
    );
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Official Payment Receipts</h3>
          <p className="text-muted small mb-0">Download, print, and archive your official verified Electricity Board receipts</p>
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
                placeholder="Search by Receipt No, Bill No, or Month..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6 text-md-end text-muted small">
            Total {filteredReceipts.length} verified receipts found
          </div>
        </div>
      </div>

      {/* Receipts Table */}
      <div className="eb-card">
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Receipt Number</th>
                <th>Bill Reference</th>
                <th>Cycle (Month)</th>
                <th>Amount Paid</th>
                <th>Payment Mode</th>
                <th>Payment Date</th>
                <th className="text-end">Official Receipt</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading receipts...
                  </td>
                </tr>
              ) : filteredReceipts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    No payment receipts found. Pay your pending bills to generate instant official receipts.
                  </td>
                </tr>
              ) : (
                filteredReceipts.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono fw-bold text-success">{r.receiptNumber}</td>
                    <td className="font-mono text-dark fw-semibold">{r.billNumber}</td>
                    <td className="fw-medium font-mono text-dark">{r.billingMonth}</td>
                    <td className="font-mono fw-bold text-dark fs-6">
                      ₹{r.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border font-mono small">
                        {r.paymentMethod || 'RAZORPAY'}
                      </span>
                    </td>
                    <td className="font-mono small text-muted">
                      {r.paidAt ? new Date(r.paidAt).toLocaleDateString('en-IN') : 'N/A'}
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-outline-primary btn-sm rounded-pill px-3"
                        onClick={() => setSelectedReceipt(r)}
                      >
                        <Receipt size={14} className="me-1 inline" />
                        <span>View / Print</span>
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
