import React, { useState, useEffect } from 'react';
import { meterService } from '../../services/meterService';
import { useToast } from '../../context/ToastContext';
import { Gauge, Zap, Calendar, Activity, CheckCircle2, History } from 'lucide-react';

export const MyMeters = () => {
  const [meters, setMeters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeterReadings, setSelectedMeterReadings] = useState([]);
  const [selectedMeterNumber, setSelectedMeterNumber] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const toast = useToast();

  const fetchMeters = async () => {
    setLoading(true);
    try {
      const data = await meterService.getMyMeters();
      setMeters(data);
    } catch (err) {
      toast.error('Failed to load connected meters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeters();
  }, []);

  const handleViewHistory = async (meter) => {
    try {
      const readings = await meterService.getReadingsByMeter(meter.id);
      setSelectedMeterReadings(readings);
      setSelectedMeterNumber(meter.meterNumber);
      setShowHistoryModal(true);
    } catch (err) {
      toast.error('Failed to load reading history for this meter');
    }
  };

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">My Connected Meters</h3>
          <p className="text-muted small mb-0">Installed energy meters, sanctioned capacity, and historical dial logs</p>
        </div>
      </div>

      {/* Meter Cards Grid */}
      <div className="row g-4 mb-4">
        {loading ? (
          <div className="col-12 text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : meters.length === 0 ? (
          <div className="col-12 text-center py-5 text-muted">
            No electricity meters registered under your consumer ID.
          </div>
        ) : (
          meters.map((meter) => (
            <div key={meter.id} className="col-md-6 col-lg-4">
              <div className="eb-card h-100 p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="p-3 bg-primary-subtle rounded-3 text-primary">
                    <Gauge size={28} />
                  </div>
                  <span
                    className={`badge rounded-pill ${
                      meter.status === 'ACTIVE'
                        ? 'bg-success-subtle text-success border border-success-subtle'
                        : 'bg-danger-subtle text-danger'
                    }`}
                  >
                    {meter.status}
                  </span>
                </div>

                <div className="text-muted small text-uppercase fw-semibold">Meter Serial Number</div>
                <h4 className="fw-bold font-mono text-dark mb-3">{meter.meterNumber}</h4>

                <div className="bg-light p-3 rounded-3 border mb-3 small">
                  <div className="d-flex justify-content-between mb-1.5">
                    <span className="text-muted">Tariff Category:</span>
                    <span className={`badge badge-${meter.connectionType.toLowerCase()}`}>
                      {meter.connectionType}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-1.5">
                    <span className="text-muted">Phase Setup:</span>
                    <span className="fw-semibold text-dark">
                      {meter.phaseType === 'THREE_PHASE' ? 'Three Phase (3Φ)' : 'Single Phase (1Φ)'}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-1.5">
                    <span className="text-muted">Sanctioned Load:</span>
                    <span className="font-mono fw-semibold text-dark">{meter.sanctionedLoadKw} kW</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Installation Date:</span>
                    <span className="font-mono text-muted">{meter.installationDate}</span>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                  <div>
                    <div className="text-muted small">Latest Reading:</div>
                    <div className="font-mono fw-bold text-primary fs-5">{meter.currentReading} kWh</div>
                  </div>
                  <button
                    className="btn btn-outline-primary btn-sm rounded-pill px-3"
                    onClick={() => handleViewHistory(meter)}
                  >
                    <History size={14} className="me-1 inline" />
                    <span>Logs</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reading History Modal */}
      {showHistoryModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-xl" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header bg-dark text-white border-0 py-3 px-4">
                <div className="d-flex align-items-center gap-2">
                  <Activity size={20} className="text-primary" />
                  <h5 className="modal-title font-sans fw-bold mb-0">
                    Meter Reading Log: {selectedMeterNumber}
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowHistoryModal(false)}
                ></button>
              </div>

              <div className="modal-body p-4">
                <div className="table-responsive rounded-3 border">
                  <table className="table table-sm table-striped mb-0 font-sans" style={{ fontSize: '0.9rem' }}>
                    <thead className="table-light">
                      <tr>
                        <th>Billing Cycle</th>
                        <th>Reading Date</th>
                        <th>Previous Dial</th>
                        <th>Current Dial</th>
                        <th className="text-end">Units Consumed</th>
                        <th>Inspector Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedMeterReadings.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="text-center py-4 text-muted">
                            No readings logged yet for this meter.
                          </td>
                        </tr>
                      ) : (
                        selectedMeterReadings.map((r) => (
                          <tr key={r.id}>
                            <td className="font-mono fw-bold text-primary">{r.billingMonth}</td>
                            <td className="font-mono text-muted">{r.readingDate}</td>
                            <td className="font-mono">{r.previousReading}</td>
                            <td className="font-mono fw-semibold">{r.currentReading}</td>
                            <td className="text-end font-mono fw-bold text-dark">{r.unitsConsumed} kWh</td>
                            <td className="small text-muted">{r.notes || 'Routine'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="modal-footer bg-light border-0 py-3 px-4">
                <button
                  type="button"
                  className="btn btn-secondary rounded-pill px-4"
                  onClick={() => setShowHistoryModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
