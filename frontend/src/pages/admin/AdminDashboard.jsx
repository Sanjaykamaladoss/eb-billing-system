import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { billService } from '../../services/billService';
import { StatCard } from '../../components/StatCard';
import { useToast } from '../../context/ToastContext';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  Zap,
  Users,
  Gauge,
  FileCheck,
  AlertTriangle,
  Clock,
  PlusCircle,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingOverdue, setCheckingOverdue] = useState(false);
  const toast = useToast();

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await adminService.getDashboardStats();
      setStats(data);
    } catch (err) {
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleCheckOverdue = async () => {
    setCheckingOverdue(true);
    try {
      await adminService.checkOverdue();
      toast.success('Overdue bills checked and late fines updated');
      fetchStats();
    } catch (err) {
      toast.error(err.message || 'Failed to update overdue fines');
    } finally {
      setCheckingOverdue(false);
    }
  };

  // Chart 1: Monthly Consumption & Revenue Bar Chart
  const months = stats?.monthlyTrends?.map((m) => m.month) || ['2026-06', '2026-07', '2026-08'];
  const unitsData = stats?.monthlyTrends?.map((m) => m.unitsConsumed) || [1200, 2150, 1850];
  const revenueData = stats?.monthlyTrends?.map((m) => m.billedAmount) || [9500, 16800, 14200];

  const barChartData = {
    labels: months,
    datasets: [
      {
        label: 'Energy Consumed (kWh)',
        data: unitsData,
        backgroundColor: 'rgba(2, 132, 199, 0.85)',
        borderRadius: 6,
        yAxisID: 'y',
      },
      {
        label: 'Billed Amount (₹)',
        data: revenueData,
        backgroundColor: 'rgba(16, 185, 129, 0.85)',
        borderRadius: 6,
        yAxisID: 'y1',
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: { display: true, text: 'Units (kWh)' },
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: { drawOnChartArea: false },
        title: { display: true, text: 'Revenue (₹)' },
      },
    },
  };

  // Chart 2: Connection Type Doughnut
  const connKeys = Object.keys(stats?.connectionTypeCounts || { DOMESTIC: 2, COMMERCIAL: 1 });
  const connValues = Object.values(stats?.connectionTypeCounts || { DOMESTIC: 2, COMMERCIAL: 1 });

  const doughnutData = {
    labels: connKeys,
    datasets: [
      {
        data: connValues,
        backgroundColor: ['#0284c7', '#8b5cf6', '#f97316'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  if (loading && !stats) {
    return (
      <div className="d-flex align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-0">
      {/* Header & Quick Action Buttons */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold text-dark font-sans mb-1">Utility Operations Command Center</h3>
          <p className="text-muted small mb-0">Live billing metrics, revenue collections, and load analytics</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3"
            onClick={fetchStats}
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>

          <button
            className="btn btn-outline-warning btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3"
            onClick={handleCheckOverdue}
            disabled={checkingOverdue}
          >
            <Clock size={14} />
            <span>{checkingOverdue ? 'Checking...' : 'Check Overdue Fines'}</span>
          </button>

          <Link
            to="/admin/record-reading"
            className="btn btn-eb-primary btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3.5"
          >
            <PlusCircle size={15} />
            <span>Record Meter Reading</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Revenue Collected"
            value={stats?.totalCollectedRevenue || 0}
            isCurrency={true}
            color="success"
            icon={DollarSign}
            subtitle="Verified Online & Cash Collections"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Outstanding Dues"
            value={stats?.totalOutstandingDues || 0}
            isCurrency={true}
            color="danger"
            icon={AlertTriangle}
            subtitle={`${stats?.pendingBillsCount || 0} Pending / ${stats?.overdueBillsCount || 0} Overdue`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Energy Supplied"
            value={`${(stats?.totalUnitsConsumed || 0).toLocaleString('en-IN')} kWh`}
            color="primary"
            icon={Zap}
            subtitle="Cumulative Active Consumption"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Active Connections"
            value={`${stats?.activeMeters || 0} / ${stats?.totalMeters || 0}`}
            color="info"
            icon={Gauge}
            subtitle={`${stats?.totalCustomers || 0} Registered Consumers`}
          />
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <div className="eb-card h-100">
            <div className="eb-card-header">
              <h5 className="fw-bold text-dark font-sans mb-0 d-flex align-items-center gap-2">
                <TrendingUp size={18} className="text-primary" />
                Monthly Consumption vs Revenue Trends
              </h5>
            </div>
            <div className="eb-card-body" style={{ height: '320px' }}>
              <Bar data={barChartData} options={barChartOptions} />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="eb-card h-100">
            <div className="eb-card-header">
              <h5 className="fw-bold text-dark font-sans mb-0">Connection Types</h5>
            </div>
            <div className="eb-card-body d-flex flex-column align-items-center justify-content-center" style={{ height: '320px' }}>
              <div style={{ width: '220px', height: '220px' }}>
                <Doughnut data={doughnutData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Panels */}
      <div className="row g-3">
        <div className="col-md-4">
          <div className="eb-card p-3 d-flex align-items-center gap-3">
            <div className="p-3 bg-primary-subtle rounded-3 text-primary">
              <Users size={24} />
            </div>
            <div className="flex-grow-1">
              <h6 className="fw-bold mb-0">Consumers Registry</h6>
              <span className="text-muted small">Manage accounts & connection records</span>
            </div>
            <Link to="/admin/customers" className="btn btn-outline-primary btn-sm rounded-pill">
              View
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="eb-card p-3 d-flex align-items-center gap-3">
            <div className="p-3 bg-success-subtle rounded-3 text-success">
              <FileCheck size={24} />
            </div>
            <div className="flex-grow-1">
              <h6 className="fw-bold mb-0">Bill Generation Hub</h6>
              <span className="text-muted small">Single & Batch Monthly Billing</span>
            </div>
            <Link to="/admin/bills" className="btn btn-outline-success btn-sm rounded-pill">
              Manage
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="eb-card p-3 d-flex align-items-center gap-3">
            <div className="p-3 bg-warning-subtle rounded-3 text-warning">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-grow-1">
              <h6 className="fw-bold mb-0">Consumer Grievances</h6>
              <span className="text-muted small">{stats?.openComplaintsCount || 0} Open Tickets</span>
            </div>
            <Link to="/admin/complaints" className="btn btn-outline-warning btn-sm rounded-pill">
              Resolve
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
