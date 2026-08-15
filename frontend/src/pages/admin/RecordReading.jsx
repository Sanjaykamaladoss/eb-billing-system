import React, { useState, useEffect } from 'react';
import { meterService } from '../../services/meterService';
import { useToast } from '../../context/ToastContext';
import { ClipboardPenLine, Gauge, Zap, CheckCircle2, Calculator, ArrowRight, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const RecordReading = () => {
  const [meters, setMeters] = useState([]);
  const [selectedMeterId, setSelectedMeterId] = useState('');
  const [selectedMeter, setSelectedMeter] = useState(null);
  const [currentReading, setCurrentReading] = useState('');
  const [billingMonth, setBillingMonth] = useState(
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
  );
  const [readingDate, setReadingDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [autoGenerateBill, setAutoGenerateBill] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMeters = async () => {
      try {
        const data = await meterService.getAllMeters();
        const activeOnly = data.filter((m) => m.status === 'ACTIVE');
        setMeters(activeOnly);
        if (activeOnly.length > 0) {
          setSelectedMeterId(activeOnly[0].id);
          setSelectedMeter(activeOnly[0]);
        }
      } catch (err) {
        toast.error('Failed to load meters');
      }
    };
    fetchMeters();
  }, []);

  const handleMeterChange = (meterId) => {
    setSelectedMeterId(meterId);
    const m = meters.find((item) => item.id === Number(meterId));
    setSelectedMeter(m || null);
    setCurrentReading('');
  };

  const prev = selectedMeter ? selectedMeter.currentReading : 0.0;
  const curr = parseFloat(currentReading) || 0.0;
  const unitsConsumed = curr >= prev ? curr - prev : 0.0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMeter) {
      toast.error('Please select a meter');
      return;
    }

    if (curr < prev) {
      toast.error(`Current reading (${curr}) cannot be less than previous reading (${prev})`);
      return;
    }

    setLoading(true);
    try {
      const reading = await meterService.recordReading({
        meterId: Number(selectedMeterId),
        currentReading: curr,
        readingDate,
        billingMonth,
        notes,
        autoGenerateBill,
      });

      toast.success(`Reading recorded! ${unitsConsumed.toFixed(1)} kWh billed for ${billingMonth}.`);
      setResult(reading);
    } catch (err) {
      toast.error(err.message || 'Failed to record meter reading');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Record Monthly Meter Reading</h3>
          <p className="text-muted small mb-0">Input live meter dial numbers to trigger automatic slab tariff bill computation</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Input Form Column */}
        <div className="col-lg-7">
          <div className="eb-card">
            <div className="eb-card-header">
              <h5 className="fw-bold text-dark font-sans mb-0 d-flex align-items-center gap-2">
                <ClipboardPenLine size={18} className="text-primary" />
                Reading Entry Form
              </h5>
            </div>

            <div className="eb-card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Select Electricity Meter *</label>
                  <select
                    className="form-select"
                    value={selectedMeterId}
                    onChange={(e) => handleMeterChange(e.target.value)}
                    required
                  >
                    {meters.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.meterNumber} — {m.customerName} ({m.customerNumber}) [{m.connectionType}]
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selected Meter Info Preview */}
                {selectedMeter && (
                  <div className="p-3 bg-light rounded-3 border mb-3">
                    <div className="row g-2">
                      <div className="col-sm-6">
                        <span className="text-muted small">Consumer:</span>
                        <div className="fw-semibold text-dark">{selectedMeter.customerName}</div>
                      </div>
                      <div className="col-sm-6">
                        <span className="text-muted small">Category:</span>
                        <div>
                          <span className={`badge badge-${selectedMeter.connectionType.toLowerCase()}`}>
                            {selectedMeter.connectionType}
                          </span>
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <span className="text-muted small">Last Meter Reading:</span>
                        <div className="font-mono fw-bold text-dark fs-6">{selectedMeter.currentReading} kWh</div>
                      </div>
                      <div className="col-sm-6">
                        <span className="text-muted small">Sanctioned Load:</span>
                        <div className="font-mono text-dark">{selectedMeter.sanctionedLoadKw} kW</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="row g-3 mb-3">
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold text-dark">Billing Cycle (Month) *</label>
                    <input
                      type="month"
                      className="form-control font-mono"
                      value={billingMonth}
                      onChange={(e) => setBillingMonth(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold text-dark">Reading Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={readingDate}
                      onChange={(e) => setReadingDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Current Dial Meter Reading (kWh) *</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <Gauge size={16} className="text-primary" />
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      className="form-control form-control-lg bg-light border-start-0 font-mono fw-bold text-primary"
                      placeholder={`Enter > ${prev}`}
                      value={currentReading}
                      onChange={(e) => setCurrentReading(e.target.value)}
                      required
                      min={prev}
                    />
                  </div>
                  <div className="form-text small">
                    Must be greater than or equal to previous reading of {prev} kWh
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Inspector Remarks / Notes</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Regular monthly cycle, seal intact"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="form-check form-switch mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="autoGenSwitch"
                    checked={autoGenerateBill}
                    onChange={(e) => setAutoGenerateBill(e.target.checked)}
                  />
                  <label className="form-check-label small fw-semibold text-dark" htmlFor="autoGenSwitch">
                    Automatically generate electricity bill & calculate slab breakdown
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-eb-primary w-100 py-2.5 fs-6 shadow-sm"
                  disabled={loading || !currentReading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Recording & Generating Bill...
                    </>
                  ) : (
                    <>
                      <span>Submit Reading & Generate Bill</span>
                      <ArrowRight size={16} className="ms-1.5 inline" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Live Calculation Preview Column */}
        <div className="col-lg-5">
          <div className="eb-card h-100">
            <div className="eb-card-header">
              <h5 className="fw-bold text-dark font-sans mb-0 d-flex align-items-center gap-2">
                <Calculator size={18} className="text-success" />
                Live Computation Summary
              </h5>
            </div>

            <div className="eb-card-body d-flex flex-column justify-content-between">
              <div>
                <div className="p-3 bg-light rounded-3 border mb-3">
                  <div className="text-muted small">PREVIOUS READING</div>
                  <div className="fs-5 font-mono text-secondary fw-semibold">{prev} kWh</div>

                  <div className="text-muted small mt-2">CURRENT READING ENTERED</div>
                  <div className="fs-5 font-mono text-dark fw-semibold">{curr > 0 ? `${curr} kWh` : '---'}</div>

                  <hr className="my-2" />

                  <div className="text-muted small">NET CONSUMPTION (UNITS)</div>
                  <div className="fs-3 font-mono text-primary fw-bold">
                    {unitsConsumed.toFixed(1)} <span className="fs-6 text-muted font-sans">kWh / Units</span>
                  </div>
                </div>

                {unitsConsumed > 0 && selectedMeter && (
                  <div className="p-3 bg-success-subtle rounded-3 border border-success-subtle mb-3">
                    <div className="d-flex align-items-center gap-2 text-success fw-bold small mb-1">
                      <Zap size={16} />
                      SLAB TARIFF CALCULATION READY
                    </div>
                    <p className="small text-muted mb-0">
                      Tiered tariff slabs for <strong>{selectedMeter.connectionType}</strong> will be applied dynamically with 5% electricity duty and applicable government subsidies.
                    </p>
                  </div>
                )}

                {result && (
                  <div className="p-3 bg-primary-subtle rounded-3 border border-primary-subtle mb-3">
                    <div className="d-flex align-items-center gap-2 text-primary fw-bold small mb-1">
                      <CheckCircle2 size={16} />
                      BILL SUCCESSFULLY GENERATED
                    </div>
                    <p className="small text-muted mb-2">
                      Reading ID #{result.id} recorded. Bill is now available in customer portal and admin bill manager.
                    </p>
                    <button
                      className="btn btn-primary btn-sm rounded-pill px-3"
                      onClick={() => navigate('/admin/bills')}
                    >
                      View in Bills Manager
                    </button>
                  </div>
                )}
              </div>

              <div className="text-muted small border-top pt-3 mt-3">
                <strong>Tariff Slabs Reference:</strong>
                <ul className="mb-0 ps-3 mt-1" style={{ fontSize: '0.82rem' }}>
                  <li>0 - 100 Units: Subsidized Free / ₹0.00</li>
                  <li>101 - 200 Units: ₹3.50 / Unit</li>
                  <li>201 - 500 Units: ₹6.00 / Unit</li>
                  <li>&gt; 500 Units: ₹8.50 / Unit</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
