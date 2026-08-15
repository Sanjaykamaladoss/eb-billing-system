import React, { useState, useEffect } from 'react';
import { billService } from '../../services/billService';
import { meterService } from '../../services/meterService';
import { paymentService } from '../../services/paymentService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BillBreakdownModal } from '../../components/BillBreakdownModal';
import { PaymentModal } from '../../components/PaymentModal';
import { ReceiptModal } from '../../components/ReceiptModal';
import {
  Zap,
  CreditCard,
  Layers,
  Receipt,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Gauge,
  ArrowRight,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const CustomerDashboard = () => {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [meters, setMeters] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedBillForBreakdown, setSelectedBillForBreakdown] = useState(null);
  const [selectedBillForPay, setSelectedBillForPay] = useState(null);
  const [receiptToShow, setReceiptToShow] = useState(null);

  const toast = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [billsData, metersData, paymentsData] = await Promise.all([
        billService.getMyBills(),
        meterService.getMyMeters(),
        paymentService.getMyPayments(),
      ]);
      setBills(billsData);
      setMeters(metersData);
      setRecentPayments(paymentsData.slice(0, 5));
    } catch (err) {
      toast.error('Failed to load consumer dashboard details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const activeUnpaidBill = bills.find((b) => b.status === 'PENDING' || b.status === 'OVERDUE');

  // Chart data: Monthly energy consumption trend
  const sortedBills = [...bills].reverse();
  const chartLabels = sortedBills.map((b) => b.billingMonth);
  const chartUnits = sortedBills.map((b) => b.unitsConsumed);

  const lineChartData = {
    labels: chartLabels.length > 0 ? chartLabels : ['2026-06', '2026-07', '2026-08'],
    datasets: [
      {
        label: 'Monthly Consumption (kWh)',
        data: chartUnits.length > 0 ? chartUnits : [310, 350, 290],
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, 0.12)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#0284c7',
        pointRadius: 5,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        title: { display: true, text: 'Units (kWh)' },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="container-fluid p-0">
      {/* Welcome Banner */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Welcome, {user?.fullName}</h3>
          <p className="text-muted small mb-0">
            Consumer Account: <span className="font-mono fw-bold text-primary">{user?.customerNumber}</span>
          </p>
        </div>
      </div>

      {/* Active Unpaid Bill Hero Alert */}
      {activeUnpaidBill ? (
        <div
          className="card border-0 shadow-md text-white mb-4 position-relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #0369a1 100%)',
            borderRadius: '16px',
          }}
        >
          <div className="card-body p-4">
            <div className="row align-items-center g-3">
              <div className="col-md-7">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="badge bg-warning text-dark px-2.5 py-1 rounded-pill fw-semibold">
                    <Clock size={13} className="me-1 inline" />
                    Due for Payment
                  </span>
                  <span className="font-mono text-white-50 small">
                    Bill No: {activeUnpaidBill.billNumber} ({activeUnpaidBill.billingMonth})
                  </span>
                </div>

                <h2 className="fw-bold font-mono mb-1 text-white">
                  ₹{activeUnpaidBill.totalAmount?.toLocaleString('en-IN')}
                </h2>

                <p className="text-white-50 small mb-3">
                  Meter <span className="text-white font-mono">{activeUnpaidBill.meterNumber}</span> consumed{' '}
                  <strong className="text-white">{activeUnpaidBill.unitsConsumed} Units (kWh)</strong>. Due date is{' '}
                  <strong className="text-warning">{activeUnpaidBill.dueDate}</strong>.
                </p>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <button
                    className="btn btn-warning fw-bold text-dark rounded-pill px-4 py-2 d-flex align-items-center gap-2 shadow-sm"
                    onClick={() => setSelectedBillForPay(activeUnpaidBill)}
                  >
                    <CreditCard size={18} />
                    <span>Pay with Razorpay Instant</span>
                  </button>

                  <button
                    className="btn btn-outline-light rounded-pill px-3.5 py-2 d-flex align-items-center gap-1.5 small"
                    onClick={() => setSelectedBillForBreakdown(activeUnpaidBill)}
                  >
                    <Layers size={16} />
                    <span>View Slab Breakdown</span>
                  </button>
                </div>
              </div>

              <div className="col-md-5 text-md-end d-none d-md-block">
                <div className="p-3 bg-white bg-opacity-10 rounded-3 border border-white border-opacity-10 d-inline-block text-start">
                  <div className="text-white-50 small">Quick Breakdown</div>
                  <div className="text-white small py-1">Energy Charges: ₹{activeUnpaidBill.energyCharges}</div>
                  <div className="text-white small py-1">Fixed Load: ₹{activeUnpaidBill.fixedCharges}</div>
                  {activeUnpaidBill.subsidyAmount > 0 && (
                    <div className="text-warning small py-1">Subsidy Discount: -₹{activeUnpaidBill.subsidyAmount}</div>
                  )}
                  <div className="text-white small py-1">Duty / Tax (5%): ₹{activeUnpaidBill.taxAmount}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="eb-card p-4 mb-4 bg-success-subtle border-success-subtle">
          <div className="d-flex align-items-center gap-3">
            <div className="p-3 bg-success rounded-circle text-white">
              <CheckCircle2 size={28} />
            </div>
            <div>
              <h5 className="fw-bold text-success font-sans mb-1">All Bills Settled!</h5>
              <p className="text-muted small mb-0">
                You have no outstanding electricity dues. Thank you for paying on time!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grid: Trend Chart and Connected Meters */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="eb-card h-100">
            <div className="eb-card-header">
              <h5 className="fw-bold text-dark font-sans mb-0 d-flex align-items-center gap-2">
                <TrendingUp size={18} className="text-primary" />
                6-Month Energy Consumption Trend (kWh)
              </h5>
            </div>
            <div className="eb-card-body" style={{ height: '300px' }}>
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="eb-card h-100">
            <div className="eb-card-header">
              <h5 className="fw-bold text-dark font-sans mb-0 d-flex align-items-center gap-2">
                <Gauge size={18} className="text-primary" />
                Linked Meters
              </h5>
            </div>
            <div className="eb-card-body">
              {meters.map((meter) => (
                <div key={meter.id} className="p-3 bg-light rounded-3 border mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="font-mono fw-bold text-primary">{meter.meterNumber}</span>
                    <span className={`badge badge-${meter.connectionType.toLowerCase()}`}>
                      {meter.connectionType}
                    </span>
                  </div>
                  <div className="text-muted small">Sanctioned Load: {meter.sanctionedLoadKw} kW ({meter.phaseType === 'THREE_PHASE' ? '3-Phase' : '1-Phase'})</div>
                  <div className="text-muted small mt-1">Current Meter Reading: <strong className="font-mono text-dark">{meter.currentReading} kWh</strong></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Payments & Receipts */}
      <div className="eb-card">
        <div className="eb-card-header">
          <h5 className="fw-bold text-dark font-sans mb-0 d-flex align-items-center gap-2">
            <Receipt size={18} className="text-success" />
            Recent Payment Receipts
          </h5>
        </div>
        <div className="table-responsive eb-table-responsive">
          <table className="eb-table">
            <thead>
              <tr>
                <th>Receipt No</th>
                <th>Bill Cycle</th>
                <th>Amount Paid</th>
                <th>Channel</th>
                <th>Date & Time</th>
                <th className="text-end">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No payment receipts yet.
                  </td>
                </tr>
              ) : (
                recentPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="font-mono fw-bold text-success">{p.receiptNumber}</td>
                    <td className="fw-medium font-mono text-dark">{p.billingMonth}</td>
                    <td className="font-mono fw-bold text-dark fs-6">
                      ₹{p.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border font-mono small">
                        {p.paymentMethod || 'RAZORPAY'}
                      </span>
                    </td>
                    <td className="font-mono small text-muted">
                      {p.paidAt ? new Date(p.paidAt).toLocaleDateString('en-IN') : 'N/A'}
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-outline-primary btn-sm rounded-pill px-3"
                        onClick={() => setReceiptToShow(p)}
                      >
                        <Receipt size={13} className="me-1 inline" />
                        <span>View / Download</span>
                      </button>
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
            fetchData();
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
