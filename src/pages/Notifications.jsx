import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Bell, 
  CheckCircle, 
  AlertCircle, 
  AlertTriangle, 
  Info,
  Check,
  Trash2,
  Filter,
  BellOff,
  ArrowLeft,
  Clock,
  CheckCheck,
  Sparkles,
  Package,
  Truck,
  Calendar,
  RefreshCw,
  MoreVertical,
  Eye,
  X,
  ChevronDown,
  Search,
  Inbox,
  Archive,
  Settings,
  Volume2,
  VolumeX
} from "lucide-react";

export default function Notifications() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [showActions, setShowActions] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      const token = localStorage.getItem("token");
      const email = localStorage.getItem("email");
      const res = await fetch("http://localhost:8080/notifications?" + new URLSearchParams({ email }), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setList(data);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const markRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:8080/notifications/read/${id}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      // Optimistic update
      setList(prev => prev.map(n => n.id === id ? { ...n, readStatus: true } : n));
    } catch (error) {
      console.error("Failed to mark as read:", error);
      load();
    }
  };

  const markAllRead = async () => {
    const unreadIds = list.filter(n => !n.readStatus).map(n => n.id);
    // Optimistic update
    setList(prev => prev.map(n => ({ ...n, readStatus: true })));
    
    for (const id of unreadIds) {
      try {
        const token = localStorage.getItem("token");
        await fetch(`http://localhost:8080/notifications/read/${id}`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (error) {
        console.error("Failed to mark as read:", error);
      }
    }
  };

  const deleteNotification = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:8080/notifications/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      setList(prev => prev.filter(n => n.id !== id));
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const clearAllRead = async () => {
    const readIds = list.filter(n => n.readStatus).map(n => n.id);
    for (const id of readIds) {
      await deleteNotification(id);
    }
  };

  useEffect(() => { load(); }, []);

  // Close actions menu when clicking outside
  useEffect(() => {
    const handleClick = () => setShowActions(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const getTypeConfig = (type) => {
    const configs = {
      SUCCESS: { 
        color: "#059669", 
        bg: "#d1fae5",
        bgLight: "#f0fdf4",
        label: "Success",
        icon: CheckCircle
      },
      ERROR: { 
        color: "#dc2626", 
        bg: "#fee2e2",
        bgLight: "#fef2f2",
        label: "Error",
        icon: AlertCircle
      },
      WARNING: { 
        color: "#d97706", 
        bg: "#fef3c7",
        bgLight: "#fffbeb",
        label: "Warning",
        icon: AlertTriangle
      },
      INFO: { 
        color: "#2563eb", 
        bg: "#dbeafe",
        bgLight: "#eff6ff",
        label: "Info",
        icon: Info
      },
      PICKUP: { 
        color: "#7c3aed", 
        bg: "#ede9fe",
        bgLight: "#f5f3ff",
        label: "Pickup",
        icon: Truck
      },
      REMINDER: { 
        color: "#0891b2", 
        bg: "#cffafe",
        bgLight: "#ecfeff",
        label: "Reminder",
        icon: Clock
      },
    };
    return configs[type] || configs.INFO;
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    const diffWeek = Math.floor(diffDay / 7);
    const diffMonth = Math.floor(diffDay / 30);

    if (diffSec < 60) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    if (diffWeek < 4) return `${diffWeek}w ago`;
    if (diffMonth < 12) return `${diffMonth}mo ago`;
    return date.toLocaleDateString();
  };

  const groupNotificationsByDate = (notifications) => {
    const groups = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const thisWeek = new Date(today);
    thisWeek.setDate(thisWeek.getDate() - 7);

    notifications.forEach(notification => {
      const date = new Date(notification.createdAt || notification.timestamp);
      date.setHours(0, 0, 0, 0);
      
      let groupKey;
      if (date.getTime() === today.getTime()) {
        groupKey = "Today";
      } else if (date.getTime() === yesterday.getTime()) {
        groupKey = "Yesterday";
      } else if (date > thisWeek) {
        groupKey = "This Week";
      } else {
        groupKey = "Earlier";
      }

      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(notification);
    });

    return groups;
  };

  // Apply filters
  let filteredList = list;
  
  // Status filter
  if (filter === "UNREAD") {
    filteredList = filteredList.filter(n => !n.readStatus);
  } else if (filter === "READ") {
    filteredList = filteredList.filter(n => n.readStatus);
  }

  // Type filter
  if (typeFilter !== "ALL") {
    filteredList = filteredList.filter(n => n.type === typeFilter);
  }

  // Search filter
  if (searchQuery.trim()) {
    filteredList = filteredList.filter(n => 
      n.message.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  const groupedNotifications = groupNotificationsByDate(filteredList);
  const unreadCount = list.filter(n => !n.readStatus).length;
  const readCount = list.filter(n => n.readStatus).length;

  // Count by type
  const typeCounts = list.reduce((acc, n) => {
    acc[n.type] = (acc[n.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        * {
          font-family: 'Plus Jakarta Sans', sans-serif;
          box-sizing: border-box;
        }

        .notifications-container {
          min-height: 100vh;
          background: #f8fafc;
          padding: 32px 24px;
        }

        .notifications-content {
          max-width: 1000px;
          margin: 0 auto;
        }

        /* Back Button */
        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: none;
          color: #64748b;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          padding: 8px 0;
          margin-bottom: 20px;
          transition: color 0.2s;
        }

        .back-btn:hover {
          color: #10b981;
        }

        /* Header */
        .notifications-header {
          background: white;
          border-radius: 24px;
          padding: 28px;
          margin-bottom: 24px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.04);
        }

        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 20px;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .bell-icon-wrapper {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
        }

        .bell-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          background: #ef4444;
          color: white;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          border: 3px solid white;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        .header-title {
          font-size: 1.75rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 4px;
        }

        .header-subtitle {
          color: #64748b;
          font-size: 0.9375rem;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .subtitle-divider {
          width: 4px;
          height: 4px;
          background: #cbd5e1;
          border-radius: 50%;
        }

        .header-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .action-btn.primary {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .action-btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
        }

        .action-btn.primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .action-btn.secondary {
          background: #f1f5f9;
          color: #475569;
          border: 1px solid #e2e8f0;
        }

        .action-btn.secondary:hover {
          background: #e2e8f0;
        }

        .action-btn.danger {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        .action-btn.danger:hover {
          background: #fee2e2;
        }

        .icon-btn {
          width: 42px;
          height: 42px;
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

        .icon-btn.spinning svg {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Stats Cards */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .stat-card:hover {
          border-color: #10b981;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.1);
        }

        .stat-card.active {
          border-color: #10b981;
          background: #f0fdf4;
        }

        .stat-icon-box {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon-box.all {
          background: linear-gradient(135deg, #dbeafe, #bfdbfe);
          color: #2563eb;
        }

        .stat-icon-box.unread {
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          color: #d97706;
        }

        .stat-icon-box.read {
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          color: #059669;
        }

        .stat-info h4 {
          font-size: 1.5rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1;
          margin-bottom: 4px;
        }

        .stat-info p {
          font-size: 0.8125rem;
          color: #64748b;
          margin: 0;
        }

        /* Search and Filters */
        .filters-section {
          background: white;
          border-radius: 20px;
          padding: 20px;
          margin-bottom: 24px;
          border: 1px solid #e2e8f0;
        }

        .search-bar {
          position: relative;
          margin-bottom: 16px;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        .search-input {
          width: 100%;
          padding: 14px 16px 14px 48px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 0.9375rem;
          transition: all 0.2s;
          outline: none;
        }

        .search-input:focus {
          border-color: #10b981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
        }

        .search-input::placeholder {
          color: #94a3b8;
        }

        .filter-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .filter-label {
          font-size: 0.8125rem;
          font-weight: 600;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .type-filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .type-filter-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 20px;
          font-size: 0.8125rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid #e2e8f0;
          background: white;
          color: #64748b;
        }

        .type-filter-btn:hover {
          border-color: #10b981;
          color: #10b981;
        }

        .type-filter-btn.active {
          background: #10b981;
          color: white;
          border-color: #10b981;
        }

        .type-count {
          background: rgba(0, 0, 0, 0.1);
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 0.6875rem;
        }

        .type-filter-btn.active .type-count {
          background: rgba(255, 255, 255, 0.2);
        }

        /* Notifications List */
        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .notification-group {
          animation: fadeUp 0.4s ease forwards;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .group-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
          padding-left: 4px;
        }

        .group-title {
          font-size: 0.8125rem;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .group-line {
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }

        .group-count {
          font-size: 0.75rem;
          color: #94a3b8;
          background: #f1f5f9;
          padding: 4px 10px;
          border-radius: 10px;
        }

        .group-notifications {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        /* Notification Card */
        .notification-card {
          background: white;
          border-radius: 18px;
          padding: 20px;
          border: 1px solid #e2e8f0;
          transition: all 0.3s;
          position: relative;
          display: flex;
          gap: 16px;
          cursor: pointer;
        }

        .notification-card:hover {
          border-color: #cbd5e1;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
          transform: translateX(4px);
        }

        .notification-card.unread {
          background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
          border-left: 4px solid #10b981;
        }

        .notification-card.unread::before {
          content: '';
          position: absolute;
          top: 20px;
          left: 20px;
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          animation: glow 2s ease-in-out infinite;
        }

        @keyframes glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          50% { box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
        }

        .notification-icon-box {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .notification-content {
          flex: 1;
          min-width: 0;
        }

        .notification-message {
          color: #1e293b;
          font-size: 0.9375rem;
          line-height: 1.6;
          margin-bottom: 12px;
        }

        .notification-card.unread .notification-message {
          font-weight: 600;
        }

        .notification-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .type-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .time-badge {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.8125rem;
          color: #94a3b8;
        }

        .notification-actions {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          flex-shrink: 0;
        }

        .notification-action-btn {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: none;
          background: #f1f5f9;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          opacity: 0;
        }

        .notification-card:hover .notification-action-btn {
          opacity: 1;
        }

        .notification-action-btn:hover {
          background: #10b981;
          color: white;
        }

        .notification-action-btn.delete:hover {
          background: #ef4444;
        }

        .notification-action-btn.read-btn {
          opacity: 1;
          background: #10b981;
          color: white;
        }

        .notification-action-btn.read-btn:hover {
          background: #059669;
        }

        /* Actions Menu */
        .actions-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 8px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
          border: 1px solid #e2e8f0;
          overflow: hidden;
          z-index: 100;
          min-width: 160px;
        }

        .actions-menu-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          font-size: 0.875rem;
          color: #475569;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
        }

        .actions-menu-item:hover {
          background: #f8fafc;
          color: #0f172a;
        }

        .actions-menu-item.danger {
          color: #dc2626;
        }

        .actions-menu-item.danger:hover {
          background: #fef2f2;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 80px 24px;
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
        }

        .empty-icon-box {
          width: 100px;
          height: 100px;
          margin: 0 auto 24px;
          background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
        }

        .empty-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 8px;
        }

        .empty-description {
          color: #64748b;
          font-size: 0.9375rem;
          max-width: 300px;
          margin: 0 auto;
          line-height: 1.6;
        }

        /* Loading */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px;
          gap: 16px;
        }

        .loading-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid #e2e8f0;
          border-top-color: #10b981;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .loading-text {
          color: #64748b;
          font-size: 0.9375rem;
        }

        /* Delete Confirmation Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 24px;
          backdrop-filter: blur(4px);
        }

        .modal-content {
          background: white;
          border-radius: 20px;
          padding: 32px;
          max-width: 400px;
          width: 100%;
          text-align: center;
          animation: modalPop 0.3s ease;
        }

        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        .modal-icon {
          width: 64px;
          height: 64px;
          margin: 0 auto 20px;
          background: #fef2f2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #dc2626;
        }

        .modal-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 8px;
        }

        .modal-text {
          color: #64748b;
          font-size: 0.9375rem;
          margin-bottom: 24px;
        }

        .modal-buttons {
          display: flex;
          gap: 12px;
        }

        .modal-btn {
          flex: 1;
          padding: 12px 20px;
          border-radius: 12px;
          font-size: 0.9375rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .modal-btn.cancel {
          background: #f1f5f9;
          color: #475569;
          border: none;
        }

        .modal-btn.cancel:hover {
          background: #e2e8f0;
        }

        .modal-btn.delete {
          background: #ef4444;
          color: white;
          border: none;
        }

        .modal-btn.delete:hover {
          background: #dc2626;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .notifications-container {
            padding: 16px;
          }

          .notifications-header {
            padding: 20px;
          }

          .header-top {
            flex-direction: column;
            align-items: stretch;
          }

          .header-actions {
            justify-content: stretch;
          }

          .header-actions .action-btn {
            flex: 1;
            justify-content: center;
          }

          .header-title {
            font-size: 1.5rem;
          }

          .stats-row {
            grid-template-columns: 1fr;
          }

          .filter-row {
            flex-direction: column;
            align-items: stretch;
          }

          .type-filters {
            overflow-x: auto;
            padding-bottom: 8px;
          }

          .notification-card {
            flex-direction: column;
            gap: 12px;
          }

          .notification-card.unread::before {
            top: 12px;
            left: 12px;
          }

          .notification-actions {
            align-self: flex-end;
          }

          .notification-action-btn {
            opacity: 1;
          }
        }

        @media (max-width: 480px) {
          .header-left {
            flex-direction: column;
            align-items: flex-start;
            text-align: left;
          }

          .header-subtitle {
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
          }

          .subtitle-divider {
            display: none;
          }

          .notification-meta {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="notifications-container">
        <div className="notifications-content">
          {/* Back Button */}
          <button className="back-btn" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          {/* Header */}
          <div className="notifications-header">
            <div className="header-top">
              <div className="header-left">
                <div className="bell-icon-wrapper">
                  <Bell size={26} color="white" />
                  {unreadCount > 0 && (
                    <span className="bell-badge">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </div>
                <div>
                  <h1 className="header-title">Notifications</h1>
                  <p className="header-subtitle">
                    <span>{list.length} total notifications</span>
                    <span className="subtitle-divider"></span>
                    <span>{unreadCount} unread</span>
                  </p>
                </div>
              </div>

              <div className="header-actions">
                <button 
                  className={`icon-btn ${refreshing ? 'spinning' : ''}`}
                  onClick={() => load(true)}
                  title="Refresh"
                >
                  <RefreshCw size={18} />
                </button>
                
                {unreadCount > 0 && (
                  <button 
                    className="action-btn primary"
                    onClick={markAllRead}
                  >
                    <CheckCheck size={18} />
                    Mark All Read
                  </button>
                )}

                {readCount > 0 && (
                  <button 
                    className="action-btn danger"
                    onClick={clearAllRead}
                  >
                    <Trash2 size={18} />
                    Clear Read
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="stats-row">
            <div 
              className={`stat-card ${filter === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilter('ALL')}
            >
              <div className="stat-icon-box all">
                <Inbox size={24} />
              </div>
              <div className="stat-info">
                <h4>{list.length}</h4>
                <p>All Notifications</p>
              </div>
            </div>

            <div 
              className={`stat-card ${filter === 'UNREAD' ? 'active' : ''}`}
              onClick={() => setFilter('UNREAD')}
            >
              <div className="stat-icon-box unread">
                <Bell size={24} />
              </div>
              <div className="stat-info">
                <h4>{unreadCount}</h4>
                <p>Unread</p>
              </div>
            </div>

            <div 
              className={`stat-card ${filter === 'READ' ? 'active' : ''}`}
              onClick={() => setFilter('READ')}
            >
              <div className="stat-icon-box read">
                <CheckCheck size={24} />
              </div>
              <div className="stat-info">
                <h4>{readCount}</h4>
                <p>Read</p>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="filters-section">
            <div className="search-bar">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-row">
              <span className="filter-label">
                <Filter size={14} />
                Filter by type:
              </span>
              <div className="type-filters">
                <button
                  className={`type-filter-btn ${typeFilter === 'ALL' ? 'active' : ''}`}
                  onClick={() => setTypeFilter('ALL')}
                >
                  All
                </button>
                {Object.entries(typeCounts).map(([type, count]) => {
                  const config = getTypeConfig(type);
                  const TypeIcon = config.icon;
                  return (
                    <button
                      key={type}
                      className={`type-filter-btn ${typeFilter === type ? 'active' : ''}`}
                      onClick={() => setTypeFilter(type)}
                      style={typeFilter !== type ? { borderColor: config.bg } : {}}
                    >
                      <TypeIcon size={14} />
                      {config.label}
                      <span className="type-count">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notifications List */}
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <span className="loading-text">Loading notifications...</span>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon-box">
                <BellOff size={44} />
              </div>
              <h2 className="empty-title">
                {searchQuery 
                  ? "No Results Found"
                  : filter === "UNREAD" 
                    ? "All Caught Up!"
                    : filter === "READ"
                      ? "No Read Notifications"
                      : "No Notifications Yet"
                }
              </h2>
              <p className="empty-description">
                {searchQuery 
                  ? `No notifications matching "${searchQuery}"`
                  : filter === "UNREAD" 
                    ? "You've read all your notifications. Great job staying informed!"
                    : filter === "READ"
                      ? "Notifications you've read will appear here."
                      : "When you receive notifications, they'll appear here."
                }
              </p>
            </div>
          ) : (
            <div className="notifications-list">
              {Object.entries(groupedNotifications).map(([group, notifications]) => (
                <div key={group} className="notification-group">
                  <div className="group-header">
                    <span className="group-title">{group}</span>
                    <div className="group-line"></div>
                    <span className="group-count">{notifications.length}</span>
                  </div>

                  <div className="group-notifications">
                    {notifications.map((notification) => {
                      const typeConfig = getTypeConfig(notification.type);
                      const TypeIcon = typeConfig.icon;

                      return (
                        <div 
                          key={notification.id} 
                          className={`notification-card ${!notification.readStatus ? 'unread' : ''}`}
                          onClick={() => !notification.readStatus && markRead(notification.id)}
                        >
                          <div
                            className="notification-icon-box"
                            style={{ backgroundColor: typeConfig.bg }}
                          >
                            <TypeIcon size={22} color={typeConfig.color} />
                          </div>
                          
                          <div className="notification-content">
                            <p className="notification-message">
                              {notification.message}
                            </p>
                            
                            <div className="notification-meta">
                              <span
                                className="type-badge"
                                style={{
                                  backgroundColor: typeConfig.bg,
                                  color: typeConfig.color,
                                }}
                              >
                                <TypeIcon size={12} />
                                {typeConfig.label}
                              </span>
                              
                              <span className="time-badge">
                                <Clock size={14} />
                                {formatTimeAgo(notification.createdAt || notification.timestamp)}
                              </span>
                            </div>
                          </div>

                          <div className="notification-actions" onClick={e => e.stopPropagation()}>
                            {!notification.readStatus && (
                              <button
                                className="notification-action-btn read-btn"
                                onClick={() => markRead(notification.id)}
                                title="Mark as read"
                              >
                                <Check size={16} />
                              </button>
                            )}
                            
                            <button
                              className="notification-action-btn delete"
                              onClick={() => setDeleteConfirm(notification.id)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-icon">
              <Trash2 size={28} />
            </div>
            <h3 className="modal-title">Delete Notification?</h3>
            <p className="modal-text">
              Are you sure you want to delete this notification? This action cannot be undone.
            </p>
            <div className="modal-buttons">
              <button 
                className="modal-btn cancel"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button 
                className="modal-btn delete"
                onClick={() => deleteNotification(deleteConfirm)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}