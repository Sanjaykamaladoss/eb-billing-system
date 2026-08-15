import React, { useRef } from 'react';
import { Printer, Download, X, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const ReceiptModal = ({ receipt, onClose }) => {
  const receiptRef = useRef(null);

  if (!receipt) return null;

  const handleDownloadPdf = async () => {
    if (!receiptRef.current) return;
    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 10, 15, imgWidth, imgHeight);
      pdf.save(`EB_Receipt_${receipt.receiptNumber}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      window.print();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = receipt.paidAt
    ? new Date(receipt.paidAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('en-IN');

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          {/* Top Bar Actions */}
          <div className="modal-header bg-dark text-white border-0 py-3 px-4 no-print">
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={20} className="text-success" />
              <h5 className="modal-title font-sans fw-bold mb-0">Official Payment Receipt</h5>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 rounded-pill px-3"
                onClick={handlePrint}
              >
                <Printer size={15} />
                <span>Print</span>
              </button>
              <button
                className="btn btn-success btn-sm d-flex align-items-center gap-1 rounded-pill px-3"
                onClick={handleDownloadPdf}
              >
                <Download size={15} />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                className="btn-close btn-close-white ms-2"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>
          </div>

          {/* Printable Document Sheet */}
          <div className="modal-body p-4 bg-light overflow-auto" style={{ maxHeight: '80vh' }}>
            <div className="receipt-paper" ref={receiptRef}>
              <div className="receipt-watermark">PAID</div>

              {/* Receipt Header */}
              <div className="d-flex justify-content-between align-items-start border-bottom pb-4 mb-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="brand-icon" style={{ width: '48px', height: '48px' }}>
                    <Zap size={28} />
                  </div>
                  <div>
                    <h4 className="fw-bold text-dark font-sans mb-0">STATE ELECTRICITY BOARD</h4>
                    <p className="text-muted small mb-0">Official Consumer Payment Acknowledgement</p>
                    <span className="badge bg-light text-dark border font-mono small mt-1">
                      GSTIN: 33AAACE2026E1Z5
                    </span>
                  </div>
                </div>

                <div className="text-end">
                  <div className="receipt-stamp">PAID & VERIFIED</div>
                  <div className="mt-2 text-muted small font-mono">
                    Receipt Date: {formattedDate}
                  </div>
                </div>
              </div>

              {/* Meta Grid */}
              <div className="row g-3 mb-4 p-3 bg-light rounded-3 border">
                <div className="col-sm-6">
                  <div className="text-muted small text-uppercase fw-semibold">Receipt Number:</div>
                  <div className="fw-bold font-mono text-dark fs-6">{receipt.receiptNumber}</div>

                  <div className="text-muted small text-uppercase fw-semibold mt-2">Transaction ID:</div>
                  <div className="font-mono text-secondary small">{receipt.transactionId}</div>

                  {receipt.razorpayPaymentId && (
                    <>
                      <div className="text-muted small text-uppercase fw-semibold mt-2">Gateway Ref:</div>
                      <div className="font-mono text-muted small">{receipt.razorpayPaymentId}</div>
                    </>
                  )}
                </div>

                <div className="col-sm-6">
                  <div className="text-muted small text-uppercase fw-semibold">Consumer Details:</div>
                  <div className="fw-bold text-dark">{receipt.customerName}</div>
                  <div className="font-mono text-muted small">ID: {receipt.customerNumber}</div>
                  <div className="text-muted small">{receipt.customerAddress}</div>
                  <div className="font-mono text-muted small">{receipt.customerPhone}</div>
                </div>
              </div>

              {/* Bill & Meter Details */}
              <div className="table-responsive mb-4">
                <table className="table table-bordered font-sans mb-0" style={{ fontSize: '0.9rem' }}>
                  <thead className="table-light">
                    <tr>
                      <th>Bill Number</th>
                      <th>Meter Number</th>
                      <th>Tariff Type</th>
                      <th>Billing Month</th>
                      <th className="text-end">Units Consumed</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-mono fw-semibold">{receipt.billNumber}</td>
                      <td className="font-mono">{receipt.meterNumber}</td>
                      <td>
                        <span className="badge bg-primary-subtle text-primary">
                          {receipt.connectionType || 'DOMESTIC'}
                        </span>
                      </td>
                      <td className="fw-medium">{receipt.billingMonth}</td>
                      <td className="text-end font-mono fw-bold">{receipt.unitsConsumed || 0} kWh</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Amount Breakdown Table */}
              <div className="row justify-content-end mb-4">
                <div className="col-sm-7">
                  <table className="table table-sm table-borderless mb-0" style={{ fontSize: '0.92rem' }}>
                    <tbody>
                      <tr>
                        <td className="text-muted">Energy Charges:</td>
                        <td className="text-end font-mono text-dark">₹{receipt.energyCharges?.toFixed(2) || receipt.amount?.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">Fixed Charges & Sanctioned Load:</td>
                        <td className="text-end font-mono text-dark">₹{receipt.fixedCharges?.toFixed(2) || '0.00'}</td>
                      </tr>
                      {receipt.subsidyAmount > 0 && (
                        <tr>
                          <td className="text-success">Govt Subsidy:</td>
                          <td className="text-end font-mono text-success">-₹{receipt.subsidyAmount?.toFixed(2)}</td>
                        </tr>
                      )}
                      <tr>
                        <td className="text-muted">Electricity Duty / Tax:</td>
                        <td className="text-end font-mono text-dark">₹{receipt.taxAmount?.toFixed(2) || '0.00'}</td>
                      </tr>
                      <tr className="border-top border-bottom border-dark">
                        <td className="fw-bold text-dark fs-6 py-2">Total Amount Paid:</td>
                        <td className="text-end font-mono fw-bold text-primary fs-5 py-2">
                          ₹{receipt.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer Note and Security Seal */}
              <div className="border-top pt-4 mt-3 d-flex justify-content-between align-items-center text-muted small">
                <div className="d-flex align-items-center gap-2">
                  <ShieldCheck size={28} className="text-success" />
                  <div>
                    <div className="fw-semibold text-dark">Digitally Signed & Validated</div>
                    <div style={{ fontSize: '0.75rem' }}>This is a computer generated official receipt. No physical signature required.</div>
                  </div>
                </div>

                <div className="text-end font-mono" style={{ fontSize: '0.75rem' }}>
                  Channel: {receipt.paymentMethod || 'RAZORPAY_ONLINE'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
