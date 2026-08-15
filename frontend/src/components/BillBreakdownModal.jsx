import React from 'react';
import { X, Layers, Calculator, ShieldCheck } from 'lucide-react';

export const BillBreakdownModal = ({ bill, onClose }) => {
  if (!bill) return null;

  const breakdown = bill.breakdown || {
    unitsConsumed: bill.unitsConsumed,
    slabBreakdown: [],
    energyCharges: bill.energyCharges,
    fixedCharges: bill.fixedCharges,
    taxRatePercent: 5.0,
    taxAmount: bill.taxAmount,
    subsidyAmount: bill.subsidyAmount,
    lateFee: bill.lateFee || 0,
    totalAmount: bill.totalAmount,
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <div className="modal-header bg-dark text-white border-0 py-3 px-4">
            <div className="d-flex align-items-center gap-2">
              <div className="p-2 bg-primary rounded-3 text-white">
                <Calculator size={20} />
              </div>
              <div>
                <h5 className="modal-title font-sans fw-bold mb-0">Electricity Bill Tariff Breakdown</h5>
                <span className="small text-white-50 font-mono">Bill No: {bill.billNumber} | {bill.billingMonth}</span>
              </div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body p-4">
            {/* Header info cards */}
            <div className="row g-3 mb-4">
              <div className="col-sm-4">
                <div className="p-3 bg-light rounded-3 border">
                  <div className="text-muted small fw-semibold">CONSUMER & METER</div>
                  <div className="fw-bold text-dark font-sans">{bill.customerName}</div>
                  <div className="small font-mono text-muted">{bill.meterNumber} ({bill.connectionType})</div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 bg-light rounded-3 border">
                  <div className="text-muted small fw-semibold">METER READINGS</div>
                  <div className="fw-bold text-dark font-mono">{bill.currentReading} - {bill.previousReading}</div>
                  <div className="small text-primary fw-semibold">{bill.unitsConsumed} kWh Consumed</div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 bg-primary-subtle rounded-3 border border-primary-subtle">
                  <div className="text-primary small fw-semibold">TOTAL PAYABLE</div>
                  <div className="fs-4 fw-bold text-primary font-sans">₹{bill.totalAmount?.toLocaleString('en-IN')}</div>
                  <div className="small text-muted">Due Date: {bill.dueDate}</div>
                </div>
              </div>
            </div>

            {/* Slab breakdown table */}
            <h6 className="fw-bold text-dark mb-2 d-flex align-items-center gap-1.5">
              <Layers size={16} className="text-primary" />
              Slab-wise Energy Charges Calculation
            </h6>

            <div className="table-responsive rounded-3 border mb-3">
              <table className="table table-sm table-striped mb-0 font-sans" style={{ fontSize: '0.9rem' }}>
                <thead className="table-light">
                  <tr>
                    <th>Consumption Slab</th>
                    <th className="text-center">Units in Tier</th>
                    <th className="text-end">Rate / Unit</th>
                    <th className="text-end">Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {breakdown.slabBreakdown && breakdown.slabBreakdown.length > 0 ? (
                    breakdown.slabBreakdown.map((slab, idx) => (
                      <tr key={idx}>
                        <td className="fw-medium">{slab.slabRange}</td>
                        <td className="text-center font-mono">{slab.unitsInSlab} kWh</td>
                        <td className="text-end font-mono">₹{slab.rate.toFixed(2)}</td>
                        <td className="text-end font-mono fw-semibold">₹{slab.amount.toFixed(2)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-2 text-muted">
                        Flat energy rate applied: ₹{bill.energyCharges?.toFixed(2)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Cost Summary Breakdown */}
            <div className="bg-light p-3 rounded-3 border">
              <div className="d-flex justify-content-between py-1 text-muted small">
                <span>Energy Charges (Subtotal):</span>
                <span className="font-mono text-dark fw-medium">₹{bill.energyCharges?.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between py-1 text-muted small">
                <span>Fixed Meter & Sanctioned Load Charges:</span>
                <span className="font-mono text-dark fw-medium">₹{bill.fixedCharges?.toFixed(2)}</span>
              </div>
              {bill.subsidyAmount > 0 && (
                <div className="d-flex justify-content-between py-1 text-success small">
                  <span>State Government Subsidy Discount:</span>
                  <span className="font-mono fw-semibold">-₹{bill.subsidyAmount?.toFixed(2)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between py-1 text-muted small">
                <span>Electricity Duty / Tax (5%):</span>
                <span className="font-mono text-dark fw-medium">₹{bill.taxAmount?.toFixed(2)}</span>
              </div>
              {bill.lateFee > 0 && (
                <div className="d-flex justify-content-between py-1 text-danger small">
                  <span>Late Payment Surcharge / Penalty:</span>
                  <span className="font-mono fw-semibold">+₹{bill.lateFee?.toFixed(2)}</span>
                </div>
              )}
              <hr className="my-2" />
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-bold text-dark fs-6">Net Billed Amount:</span>
                <span className="fs-5 fw-bold text-primary font-mono">
                  ₹{bill.totalAmount?.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="modal-footer bg-light border-0 py-3 px-4">
            <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
