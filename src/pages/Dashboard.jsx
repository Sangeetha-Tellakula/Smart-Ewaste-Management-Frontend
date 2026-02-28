import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../config/api";

import { 
  Recycle, 
  FileText, 
  CheckCircle, 
  Plus, 
  List,
  TrendingUp,
  Calendar,
  Weight,
  Package,
  Leaf,
  TreePine,
  Droplets,
  Zap,
  ArrowRight,
  Clock,
  MapPin,
  ChevronRight,
  Sparkles,
  Globe,
  Award,
  Target,
  RefreshCw,
  Battery,
  Cpu,
  Monitor,
  Smartphone
} from "lucide-react";



export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    latest: [],
  });
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
    
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
  try {
    setLoading(true);

    // apiFetch already returns JSON data
    const data = await apiFetch("/pickup/my-requests?page=0&size=100");

    const list = data.content || [];

    setStats({
      total: list.length,
      pending: list.filter((r) => r.status === "PENDING").length,
      completed: list.filter((r) => r.status === "COMPLETED").length,
      latest: list.slice(0, 5),
    });

  } catch (error) {
    console.error("Dashboard Load Error:", error.message);
  } finally {
    setLoading(false);
  }
};


  const getStatusConfig = (status) => {
    const configs = {
      PENDING: { color: "#d97706", bg: "#fef3c7", label: "Pending", icon: Clock },
      COMPLETED: { color: "#059669", bg: "#d1fae5", label: "Completed", icon: CheckCircle },
      CANCELLED: { color: "#dc2626", bg: "#fee2e2", label: "Cancelled", icon: RefreshCw },
      ASSIGNED: { color: "#2563eb", bg: "#dbeafe", label: "Assigned", icon: Package },
      IN_PROGRESS: { color: "#0f6486ff", bg: "#dbeafe", label: "IN_PROGRESS", icon: Package },

    };
    return configs[status] || { color: "#6b7280", bg: "#f3f4f6", label: status, icon: Clock };
  };

  const calculateImpact = () => {
    const totalWeight = stats.latest.reduce((acc, req) => acc + (req.weight || 0), 0);
    return {
      co2Saved: (totalWeight * 2.5).toFixed(1),
      treesEquivalent: Math.floor(totalWeight * 0.1) || 0,
      waterSaved: Math.floor(totalWeight * 50),
    };
  };

  const impact = calculateImpact();

  const getWasteIcon = (type) => {
    const icons = {
      'Laptop': Monitor,
      'Phone': Smartphone,
      'Battery': Battery,
      'Computer': Cpu,
    };
    return icons[type] || Package;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .dashboard-container {
          min-height: 100vh;
          background: #f8fafc;
          position: relative;
        }

        .dashboard-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 32px 24px;
        }

        /* Header */
        .dashboard-header {
          margin-bottom: 32px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 20px;
        }

        .header-left {
          flex: 1;
        }

        .greeting-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border-radius: 20px;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #92400e;
          margin-bottom: 12px;
        }

        .dashboard-title {
          font-size: 2rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 6px;
          letter-spacing: -0.02em;
        }

        .dashboard-subtitle {
          font-size: 0.9375rem;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .header-right {
          display: flex;
          gap: 12px;
        }

        .icon-btn {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          color: #64748b;
        }

        .icon-btn:hover {
          border-color: #10b981;
          color: #10b981;
          background: #f0fdf4;
        }

        .icon-btn.spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Environmental Impact Banner - New Blue Theme */
        .impact-banner {
          background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3b7cb8 100%);
          border-radius: 24px;
          padding: 28px 32px;
          margin-bottom: 28px;
          position: relative;
          overflow: hidden;
          box-shadow: 0 10px 40px rgba(30, 58, 95, 0.25);
        }

        .impact-banner::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -10%;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%);
          border-radius: 50%;
        }

        .impact-banner::after {
          content: '';
          position: absolute;
          bottom: -30%;
          left: 10%;
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%);
          border-radius: 50%;
        }

        .impact-content {
          position: relative;
          z-index: 1;
        }

        .impact-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .impact-title-group {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .impact-icon {
          width: 52px;
          height: 52px;
          background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
        }

        .impact-title {
          color: white;
          font-size: 1.375rem;
          font-weight: 700;
        }

        .impact-subtitle {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.875rem;
          margin-top: 2px;
        }

        .impact-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: rgba(16, 185, 129, 0.2);
          border: 1px solid rgba(16, 185, 129, 0.3);
          border-radius: 20px;
          color: #6ee7b7;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .impact-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .impact-card {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 18px;
          padding: 24px;
          text-align: center;
          transition: all 0.3s;
        }

        .impact-card:hover {
          background: rgba(255, 255, 255, 0.15);
          transform: translateY(-4px);
        }

        .impact-card-icon {
          width: 56px;
          height: 56px;
          margin: 0 auto 14px;
          background: rgba(255, 255, 255, 0.15);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .impact-card-icon.green {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.3) 0%, rgba(52, 211, 153, 0.3) 100%);
        }

        .impact-card-icon.blue {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.3) 0%, rgba(96, 165, 250, 0.3) 100%);
        }

        .impact-card-icon.cyan {
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.3) 0%, rgba(34, 211, 238, 0.3) 100%);
        }

        .impact-card-value {
          font-size: 2.25rem;
          font-weight: 800;
          color: white;
          margin-bottom: 4px;
          line-height: 1;
        }

        .impact-card-label {
          color: rgba(255, 255, 255, 0.75);
          font-size: 0.8125rem;
          font-weight: 500;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 28px;
        }

        .stat-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
          border-color: transparent;
        }

        .stat-card::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 4px;
        }

        .stat-card.total::after {
          background: linear-gradient(90deg, #10b981, #34d399);
        }

        .stat-card.pending::after {
          background: linear-gradient(90deg, #f59e0b, #fbbf24);
        }

        .stat-card.completed::after {
          background: linear-gradient(90deg, #6366f1, #818cf8);
        }

        .stat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .stat-icon-box {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-card.total .stat-icon-box {
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          color: #059669;
        }

        .stat-card.pending .stat-icon-box {
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          color: #d97706;
        }

        .stat-card.completed .stat-icon-box {
          background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
          color: #4f46e5;
        }

        .stat-percentage {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          color: #10b981;
          background: #ecfdf5;
          padding: 4px 10px;
          border-radius: 12px;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1;
          margin-bottom: 6px;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 500;
        }

        .stat-bar {
          margin-top: 16px;
          height: 6px;
          background: #f1f5f9;
          border-radius: 3px;
          overflow: hidden;
        }

        .stat-bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.8s ease;
        }

        .stat-card.total .stat-bar-fill {
          background: linear-gradient(90deg, #10b981, #34d399);
        }

        .stat-card.pending .stat-bar-fill {
          background: linear-gradient(90deg, #f59e0b, #fbbf24);
        }

        .stat-card.completed .stat-bar-fill {
          background: linear-gradient(90deg, #6366f1, #818cf8);
        }

        /* Main Layout */
        .main-layout {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 24px;
        }

        /* Requests Section */
        .requests-section {
          background: white;
          border-radius: 24px;
          padding: 28px;
          border: 1px solid #e2e8f0;
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .section-title-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .section-icon-box {
          width: 42px;
          height: 42px;
          background: linear-gradient(135deg, #dbeafe, #bfdbfe);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2563eb;
        }

        .section-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: #0f172a;
        }

        .section-subtitle {
          font-size: 0.8125rem;
          color: #94a3b8;
          margin-top: 2px;
        }

        .view-all-link {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #2563eb;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px 14px;
          border-radius: 10px;
          transition: all 0.2s;
        }

        .view-all-link:hover {
          background: #eff6ff;
        }

        /* Request Items */
        .requests-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .request-item {
          display: flex;
          align-items: center;
          padding: 16px 18px;
          background: #f8fafc;
          border-radius: 14px;
          border: 1px solid transparent;
          cursor: pointer;
          transition: all 0.2s;
        }

        .request-item:hover {
          background: white;
          border-color: #e2e8f0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
        }

        .request-item-icon {
          width: 44px;
          height: 44px;
          background: linear-gradient(135deg, #f0fdf4, #dcfce7);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 14px;
          color: #16a34a;
        }

        .request-item-content {
          flex: 1;
          min-width: 0;
        }

        .request-item-title {
          font-weight: 600;
          color: #0f172a;
          font-size: 0.9375rem;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .request-item-meta {
          display: flex;
          align-items: center;
          gap: 14px;
          font-size: 0.8125rem;
          color: #94a3b8;
        }

        .request-item-meta span {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 12px;
          border-radius: 16px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .request-item-arrow {
          color: #cbd5e1;
          margin-left: 12px;
          transition: all 0.2s;
        }

        .request-item:hover .request-item-arrow {
          color: #2563eb;
          transform: translateX(4px);
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 48px 24px;
        }

        .empty-state-icon {
          width: 100px;
          height: 100px;
          margin: 0 auto 20px;
          background: linear-gradient(135deg, #f0fdf4, #dcfce7);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #16a34a;
        }

        .empty-state-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 8px;
        }

        .empty-state-text {
          color: #64748b;
          font-size: 0.9375rem;
          line-height: 1.6;
          max-width: 300px;
          margin: 0 auto 24px;
        }

        .empty-state-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.9375rem;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.25);
        }

        .empty-state-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(16, 185, 129, 0.35);
        }

        /* Sidebar */
        .sidebar-container {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        /* Quick Actions Card */
        .quick-actions-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          border: 1px solid #e2e8f0;
        }

        .card-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 14px 16px;
          margin-bottom: 10px;
          border-radius: 14px;
          border: none;
          cursor: pointer;
          transition: all 0.3s;
          font-weight: 600;
          font-size: 0.9375rem;
        }

        .action-btn:last-child {
          margin-bottom: 0;
        }

        .action-btn.primary {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.25);
        }

        .action-btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(16, 185, 129, 0.35);
        }

        .action-btn.secondary {
          background: #f1f5f9;
          color: #475569;
        }

        .action-btn.secondary:hover {
          background: #e2e8f0;
        }

        .action-btn-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-btn.primary .action-btn-icon {
          background: rgba(255, 255, 255, 0.2);
        }

        .action-btn.secondary .action-btn-icon {
          background: white;
        }

        /* Tips Card */
        .tips-card {
          background: linear-gradient(135deg, #fefce8, #fef9c3);
          border-radius: 20px;
          padding: 22px;
          border: 1px solid #fde047;
        }

        .tips-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .tips-icon-box {
          width: 36px;
          height: 36px;
          background: rgba(234, 179, 8, 0.2);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ca8a04;
        }

        .tips-card-title {
          font-size: 0.875rem;
          font-weight: 700;
          color: #854d0e;
        }

        .tips-card-text {
          font-size: 0.8125rem;
          color: #a16207;
          line-height: 1.6;
        }

        .tips-highlight {
          display: inline;
          background: rgba(234, 179, 8, 0.2);
          padding: 1px 6px;
          border-radius: 4px;
          font-weight: 600;
        }

        /* Achievement Card */
        .achievement-card {
          background: linear-gradient(135deg, #f5f3ff, #ede9fe);
          border-radius: 20px;
          padding: 24px;
          text-align: center;
          border: 1px solid #ddd6fe;
        }

        .achievement-icon-box {
          width: 60px;
          height: 60px;
          margin: 0 auto 14px;
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 8px 16px rgba(139, 92, 246, 0.3);
        }

        .achievement-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: #5b21b6;
          margin-bottom: 4px;
        }

        .achievement-text {
          font-size: 0.8125rem;
          color: #7c3aed;
        }

        /* Loading */
        .loading-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px;
          gap: 16px;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #e2e8f0;
          border-top-color: #10b981;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .loading-text {
          color: #64748b;
          font-size: 0.875rem;
        }

        /* Animations */
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-up {
          animation: fadeUp 0.4s ease-out forwards;
        }

        .delay-100 { animation-delay: 0.1s; opacity: 0; }
        .delay-200 { animation-delay: 0.2s; opacity: 0; }
        .delay-300 { animation-delay: 0.3s; opacity: 0; }
        .delay-400 { animation-delay: 0.4s; opacity: 0; }

        /* Responsive */
        @media (max-width: 1100px) {
          .main-layout {
            grid-template-columns: 1fr;
          }

          .sidebar-container {
            flex-direction: row;
            flex-wrap: wrap;
          }

          .sidebar-container > * {
            flex: 1;
            min-width: 280px;
          }
        }

        @media (max-width: 768px) {
          .dashboard-content {
            padding: 20px 16px;
          }

          .dashboard-title {
            font-size: 1.5rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .impact-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .impact-banner {
            padding: 20px;
          }

          .impact-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .stat-value {
            font-size: 2rem;
          }

          .header-right {
            display: none;
          }

          .sidebar-container {
            flex-direction: column;
          }

          .sidebar-container > * {
            min-width: auto;
          }

          .impact-card-value {
            font-size: 1.75rem;
          }
        }
      `}</style>

      <div className="dashboard-container">
        <div className="dashboard-content">
          {/* Header */}
          <div className="dashboard-header animate-fade-up">
            <div className="header-left">
              <div className="greeting-badge">
                <Sparkles size={14} />
                {greeting}, Eco Warrior!
              </div>
              <h1 className="dashboard-title">E-Waste Dashboard</h1>
              <p className="dashboard-subtitle">
                <Recycle size={16} />
                Track and manage your e-waste pickups
              </p>
            </div>
            <div className="header-right">
              <button 
                className={`icon-btn ${loading ? 'spinning' : ''}`} 
                onClick={fetchDashboardStats} 
                title="Refresh"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          {/* Environmental Impact Banner */}
          <div className="impact-banner animate-fade-up delay-100">
            <div className="impact-content">
              <div className="impact-header">
                <div className="impact-title-group">
                  <div className="impact-icon">
                    <Leaf size={26} color="white" />
                  </div>
                  <div>
                    <h2 className="impact-title">Your Environmental Impact</h2>
                    <p className="impact-subtitle">Every pickup contributes to a greener planet</p>
                  </div>
                </div>
                <div className="impact-badge">
                  <TrendingUp size={14} />
                  Making a Difference
                </div>
              </div>
              <div className="impact-grid">
                <div className="impact-card">
                  <div className="impact-card-icon green">
                    <TreePine size={26} color="#10b981" />
                  </div>
                  <div className="impact-card-value">{impact.treesEquivalent}</div>
                  <div className="impact-card-label">Trees Equivalent Saved</div>
                </div>
                <div className="impact-card">
                  <div className="impact-card-icon blue">
                    <Zap size={26} color="#3b82f6" />
                  </div>
                  <div className="impact-card-value">{impact.co2Saved}kg</div>
                  <div className="impact-card-label">CO₂ Emissions Prevented</div>
                </div>
                <div className="impact-card">
                  <div className="impact-card-icon cyan">
                    <Droplets size={26} color="#06b6d4" />
                  </div>
                  <div className="impact-card-value">{impact.waterSaved}L</div>
                  <div className="impact-card-label">Water Saved</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="stats-grid">
            <div 
              className="stat-card total animate-fade-up delay-200" 
              onClick={() => navigate("/requests")}
            >
              <div className="stat-header">
                <div className="stat-icon-box">
                  <Package size={24} />
                </div>
                <div className="stat-percentage">
                  <TrendingUp size={12} />
                  Active
                </div>
              </div>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Requests</div>
              <div className="stat-bar">
                <div className="stat-bar-fill" style={{ width: '100%' }}></div>
              </div>
            </div>

            <div className="stat-card pending animate-fade-up delay-200">
              <div className="stat-header">
                <div className="stat-icon-box">
                  <Clock size={24} />
                </div>
              </div>
              <div className="stat-value">{stats.pending}</div>
              <div className="stat-label">Pending Pickups</div>
              <div className="stat-bar">
                <div 
                  className="stat-bar-fill" 
                  style={{ width: stats.total > 0 ? `${(stats.pending / stats.total) * 100}%` : '0%' }}
                ></div>
              </div>
            </div>

            <div className="stat-card completed animate-fade-up delay-200">
              <div className="stat-header">
                <div className="stat-icon-box">
                  <CheckCircle size={24} />
                </div>
              </div>
              <div className="stat-value">{stats.completed}</div>
              <div className="stat-label">Completed</div>
              <div className="stat-bar">
                <div 
                  className="stat-bar-fill" 
                  style={{ width: stats.total > 0 ? `${(stats.completed / stats.total) * 100}%` : '0%' }}
                ></div>
              </div>
            </div>
          </div>

          {/* Main Layout */}
          <div className="main-layout">
            {/* Recent Requests */}
            <div className="requests-section animate-fade-up delay-300">
              <div className="section-header">
                <div className="section-title-row">
                  <div className="section-icon-box">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="section-title">Recent Requests</h2>
                    <p className="section-subtitle">Your latest e-waste pickups</p>
                  </div>
                </div>
                {stats.latest.length > 0 && (
                  <button className="view-all-link" onClick={() => navigate("/requests")}>
                    View All
                    <ChevronRight size={16} />
                  </button>
                )}
              </div>

              {loading ? (
                <div className="loading-box">
                  <div className="loading-spinner"></div>
                  <span className="loading-text">Loading requests...</span>
                </div>
              ) : stats.latest.length > 0 ? (
                <div className="requests-list">
                  {stats.latest.map((req) => {
                    const statusConfig = getStatusConfig(req.status);
                    const StatusIcon = statusConfig.icon;
                    const WasteIcon = getWasteIcon(req.wasteType);
                    return (
                      <div className="request-item" key={req.id}>
                        <div className="request-item-icon">
                          <WasteIcon size={20} />
                        </div>
                        <div className="request-item-content">
                          <div className="request-item-title">{req.wasteType}</div>
                          <div className="request-item-meta">
                            <span>
                              <Weight size={13} />
                              {req.weight} kg
                            </span>
                            <span>
                              <Calendar size={13} />
                              {new Date(req.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>
                        <div
                          className="status-pill"
                          style={{
                            backgroundColor: statusConfig.bg,
                            color: statusConfig.color,
                          }}
                        >
                          <StatusIcon size={12} />
                          {statusConfig.label}
                        </div>
                        <ChevronRight size={18} className="request-item-arrow" />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <Recycle size={40} />
                  </div>
                  <h3 className="empty-state-title">No Pickups Yet</h3>
                  <p className="empty-state-text">
                    Schedule your first e-waste pickup and start making a positive impact on the environment.
                  </p>
                  <button className="empty-state-btn" onClick={() => navigate("/pickup")}>
                    <Plus size={18} />
                    Schedule Pickup
                  </button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="sidebar-container">
              {/* Quick Actions */}
              <div className="quick-actions-card animate-fade-up delay-300">
                <h3 className="card-title">
                  <Zap size={16} />
                  Quick Actions
                </h3>
                <button
                  className="action-btn primary"
                  onClick={() => navigate("/pickup")}
                >
                  <div className="action-btn-icon">
                    <Plus size={18} />
                  </div>
                  New Pickup Request
                </button>
                <button
                  className="action-btn secondary"
                  onClick={() => navigate("/requests")}
                >
                  <div className="action-btn-icon">
                    <List size={18} />
                  </div>
                  View All Requests
                </button>
              </div>

              {/* Tips */}
              <div className="tips-card animate-fade-up delay-400">
                <div className="tips-header">
                  <div className="tips-icon-box">
                    <Sparkles size={16} />
                  </div>
                  <h3 className="tips-card-title">Did You Know?</h3>
                </div>
                <p className="tips-card-text">
                  Recycling <span className="tips-highlight">1 million</span> laptops saves energy equivalent to electricity used by <span className="tips-highlight">3,500 homes</span> in a year!
                </p>
              </div>

              {/* Achievement */}
              {stats.completed > 0 && (
                <div className="achievement-card animate-fade-up delay-400">
                  <div className="achievement-icon-box">
                    <Award size={28} />
                  </div>
                  <h3 className="achievement-title">Eco Champion!</h3>
                  <p className="achievement-text">
                    {stats.completed} successful recycling{stats.completed > 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}