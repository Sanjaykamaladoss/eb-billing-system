import React, { useState } from 'react';
import { paymentService } from '../services/paymentService';
import { useToast } from '../context/ToastContext';
import confetti from 'canvas-confetti';
import {
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Zap,
  Smartphone,
  Building,
  Wallet,
  X,
} from 'lucide-react';

export const PaymentModal = ({ bill, onClose, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('RAZORPAY_UPI');
  const [showSimulator, setShowSimulator] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const toast = useToast();

  if (!bill) return null;

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleInitiatePayment = async () => {
    setLoading(true);
    try {
      const order = await paymentService.createRazorpayOrder(bill.id);
      setOrderData(order);

      // Check if Razorpay SDK is available and not strictly in mock test
      if (window.Razorpay && !order.mockMode && !order.razorpayKeyId.includes('mock')) {
        const options = {
          key: order.razorpayKeyId,
          amount: order.amountInPaise,
          currency: order.currency,
          name: 'Electricity Board (EB)',
          description: `Bill Payment for ${order.billNumber} (${bill.billingMonth})`,
          order_id: order.orderId,
          handler: async function (response) {
            await verifyPayment({
              billId: bill.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentMethod: selectedMethod,
            });
          },
          prefill: {
            name: order.customerName,
            email: order.customerEmail,
            contact: order.customerPhone,
          },
          theme: {
            color: '#0284c7',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response) {
          toast.error(`Payment failed: ${response.error.description}`);
          setLoading(false);
        });
        rzp.open();
        setLoading(false);
      } else {
        // Show interactive Razorpay Gateway Simulation modal
        setShowSimulator(true);
        setLoading(false);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to initialize payment');
      setLoading(false);
    }
  };

  const handleSimulatedPayment = async () => {
    setLoading(true);
    try {
      const mockPaymentId = 'pay_' + Math.random().toString(36).substring(2, 14);
      const mockSignature = 'sig_' + Math.random().toString(36).substring(2, 16);

      await verifyPayment({
        billId: bill.id,
        razorpayOrderId: orderData?.orderId || 'order_mock_' + bill.id,
        razorpayPaymentId: mockPaymentId,
        razorpaySignature: mockSignature,
        paymentMethod: selectedMethod,
      });
    } catch (err) {
      toast.error(err.message || 'Payment simulation failed');
      setLoading(false);
    }
  };

  const verifyPayment = async (verifyData) => {
    setLoading(true);
    try {
      const paymentReceipt = await paymentService.verifyPayment(verifyData);
      triggerConfetti();
      toast.success('Payment verified successfully! Receipt generated.');
      onPaymentSuccess(paymentReceipt);
    } catch (err) {
      toast.error(err.message || 'Payment verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          {/* Header */}
          <div className="modal-header bg-primary text-white border-0 py-3 px-4">
            <div className="d-flex align-items-center gap-2">
              <Zap size={22} className="text-warning" />
              <div>
                <h5 className="modal-title font-sans fw-bold mb-0">Secure Bill Payment</h5>
                <span className="small text-white-50">Powered by Razorpay PG Gateway</span>
              </div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              aria-label="Close"
              disabled={loading}
            ></button>
          </div>

          <div className="modal-body p-4">
            {!showSimulator ? (
              <>
                {/* Bill Summary Box */}
                <div className="p-3 bg-light rounded-3 border mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted small fw-semibold">BILL NUMBER</span>
                    <span className="font-mono text-dark fw-bold">{bill.billNumber}</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted small fw-semibold">METER & CONSUMER</span>
                    <span className="font-sans text-dark">{bill.meterNumber} ({bill.customerName})</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted small fw-semibold">BILLING CYCLE</span>
                    <span className="text-dark fw-medium">{bill.billingMonth}</span>
                  </div>
                  <hr className="my-2" />
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-dark fs-6">Payable Amount:</span>
                    <span className="fs-4 fw-bold text-primary font-mono">
                      ₹{bill.totalAmount?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Payment Methods Selection */}
                <label className="form-label fw-bold text-dark small text-uppercase tracking-wide mb-2">
                  Select Payment Option
                </label>
                <div className="d-grid gap-2 mb-4">
                  <div
                    className={`p-3 rounded-3 border d-flex align-items-center justify-content-between cursor-pointer transition ${
                      selectedMethod === 'RAZORPAY_UPI' ? 'border-primary bg-primary-subtle' : 'bg-white'
                    }`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedMethod('RAZORPAY_UPI')}
                  >
                    <div className="d-flex align-items-center gap-2.5">
                      <Smartphone size={20} className="text-primary" />
                      <div>
                        <div className="fw-semibold text-dark font-sans" style={{ fontSize: '0.92rem' }}>UPI / QR Code (Instant)</div>
                        <div className="text-muted small" style={{ fontSize: '0.78rem' }}>GPay, PhonePe, Paytm, BHIM</div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedMethod === 'RAZORPAY_UPI'}
                      onChange={() => setSelectedMethod('RAZORPAY_UPI')}
                      className="form-check-input"
                    />
                  </div>

                  <div
                    className={`p-3 rounded-3 border d-flex align-items-center justify-content-between cursor-pointer transition ${
                      selectedMethod === 'RAZORPAY_CARD' ? 'border-primary bg-primary-subtle' : 'bg-white'
                    }`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedMethod('RAZORPAY_CARD')}
                  >
                    <div className="d-flex align-items-center gap-2.5">
                      <CreditCard size={20} className="text-primary" />
                      <div>
                        <div className="fw-semibold text-dark font-sans" style={{ fontSize: '0.92rem' }}>Debit / Credit Cards</div>
                        <div className="text-muted small" style={{ fontSize: '0.78rem' }}>Visa, Mastercard, RuPay</div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedMethod === 'RAZORPAY_CARD'}
                      onChange={() => setSelectedMethod('RAZORPAY_CARD')}
                      className="form-check-input"
                    />
                  </div>

                  <div
                    className={`p-3 rounded-3 border d-flex align-items-center justify-content-between cursor-pointer transition ${
                      selectedMethod === 'RAZORPAY_NETBANKING' ? 'border-primary bg-primary-subtle' : 'bg-white'
                    }`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedMethod('RAZORPAY_NETBANKING')}
                  >
                    <div className="d-flex align-items-center gap-2.5">
                      <Building size={20} className="text-primary" />
                      <div>
                        <div className="fw-semibold text-dark font-sans" style={{ fontSize: '0.92rem' }}>Net Banking</div>
                        <div className="text-muted small" style={{ fontSize: '0.78rem' }}>All major Indian Banks</div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedMethod === 'RAZORPAY_NETBANKING'}
                      onChange={() => setSelectedMethod('RAZORPAY_NETBANKING')}
                      className="form-check-input"
                    />
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 justify-content-center text-muted small mb-3">
                  <Lock size={14} className="text-success" />
                  <span>256-Bit SSL Bank Grade Encryption & RBI Compliant</span>
                </div>

                <button
                  className="btn btn-eb-primary w-100 py-2.5 fs-6 shadow-sm"
                  onClick={handleInitiatePayment}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Connecting Gateway...
                    </>
                  ) : (
                    `Proceed to Pay ₹${bill.totalAmount?.toLocaleString('en-IN')}`
                  )}
                </button>
              </>
            ) : (
              /* Simulated Razorpay Test Checkout Screen */
              <div className="text-center py-2">
                <div className="mb-3">
                  <span className="badge bg-warning text-dark px-3 py-1.5 rounded-pill fw-semibold">
                    <ShieldCheck size={14} className="me-1 inline" />
                    Razorpay Sandbox / Test Mode Checkout
                  </span>
                </div>

                <h4 className="fw-bold text-dark font-sans mb-1">
                  ₹{bill.totalAmount?.toLocaleString('en-IN')}
                </h4>
                <p className="text-muted small font-mono mb-4">
                  Order ID: {orderData?.orderId}
                </p>

                <div className="p-3 bg-light rounded-3 border mb-4 text-start small">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Paying to:</span>
                    <span className="fw-semibold">Electricity Board Billing Dept</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Consumer:</span>
                    <span className="fw-semibold">{bill.customerName}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Method:</span>
                    <span className="badge bg-primary-subtle text-primary">{selectedMethod}</span>
                  </div>
                </div>

                <button
                  className="btn btn-success w-100 py-2.5 fs-6 fw-bold shadow-sm mb-2"
                  onClick={handleSimulatedPayment}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Verifying Signature...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} className="me-1.5 inline" />
                      Approve & Complete Payment (Success)
                    </>
                  )}
                </button>

                <button
                  className="btn btn-link text-muted btn-sm text-decoration-none"
                  onClick={() => setShowSimulator(false)}
                  disabled={loading}
                >
                  Cancel / Choose another method
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
