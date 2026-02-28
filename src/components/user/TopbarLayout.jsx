import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Bell, LogOut, Menu, X, Leaf, LayoutDashboard, Truck, FileText } from "lucide-react";

export default function TopbarLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const menuItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Pickup Request", path: "/pickup", icon: Truck },
    { label: "My Requests", path: "/requests", icon: FileText },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("role");
    navigate("/");
  };

  const fetchUnread = async () => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    if (!token || !email) return;

    try {
      const res = await fetch("http://localhost:8080/notifications/unread?" + new URLSearchParams({ email }), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUnreadCount(data);
    } catch (err) {
      console.error("unable to load unread", err);
    }
  };

  useEffect(() => {
    fetchUnread();
    
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: #f8f9fa;
        }

        .topbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
          transition: all 0.3s ease;
        }

        .topbar.scrolled {
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          backdrop-filter: blur(10px);
        }

        .topbar-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
          font-size: 1.5rem;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .logo:hover {
          transform: scale(1.05);
        }

        .logo-icon {
          width: 32px;
          height: 32px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(10px);
        }

        .desktop-menu {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        @media (max-width: 768px) {
          .desktop-menu {
            display: none;
          }
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          color: white;
          background: none;
          border: none;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }

        .menu-item:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        .menu-item.active {
          background: rgba(255, 255, 255, 0.25);
          font-weight: 600;
        }

        .menu-item.active::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 16px;
          right: 16px;
          height: 3px;
          background: white;
          border-radius: 2px;
        }

        .notification-button {
          position: relative;
          width: 44px;
          height: 44px;
          background: rgba(255, 255, 255, 0.15);
          border: none;
          border-radius: 10px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          margin-left: 8px;
        }

        .notification-button:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: scale(1.05);
        }

        .notification-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          background: #e74c3c;
          color: white;
          border-radius: 12px;
          padding: 2px 6px;
          font-size: 0.75rem;
          font-weight: 700;
          min-width: 20px;
          text-align: center;
          border: 2px solid #27ae60;
        }

        .logout-button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: rgba(231, 76, 60, 0.9);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          margin-left: 8px;
        }

        .logout-button:hover {
          background: rgba(192, 57, 43, 1);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
        }

        .mobile-menu-button {
          display: none;
          width: 44px;
          height: 44px;
          background: rgba(255, 255, 255, 0.15);
          border: none;
          border-radius: 10px;
          color: white;
          cursor: pointer;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        @media (max-width: 768px) {
          .mobile-menu-button {
            display: flex;
          }
        }

        .mobile-menu-button:hover {
          background: rgba(255, 255, 255, 0.25);
        }

        .mobile-menu {
          display: none;
          position: fixed;
          top: 72px;
          left: 0;
          right: 0;
          background: white;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
          padding: 16px;
          z-index: 999;
          animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .mobile-menu.open {
          display: block;
        }

        .mobile-menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          color: #2c3e50;
          background: none;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          width: 100%;
          margin-bottom: 4px;
        }

        .mobile-menu-item:hover {
          background: #f0f0f0;
        }

        .mobile-menu-item.active {
          background: #e8f5e9;
          color: #27ae60;
          font-weight: 600;
        }

        .mobile-divider {
          height: 1px;
          background: #e0e0e0;
          margin: 12px 0;
        }

        .content-wrapper {
          margin-top: 90px;
          padding: 24px;
          min-height: calc(100vh - 150px);
          max-width: 1400px;
          margin-left: auto;
          margin-right: auto;
        }

        .footer {
          background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
          color: white;
          padding: 32px 24px;
          text-align: center;
        }

        .footer-content {
          max-width: 1400px;
          margin: 0 auto;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: 24px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .footer-link {
          color: rgba(255, 255, 255, 0.8);
          text-decoration: none;
          font-size: 0.9rem;
          transition: color 0.2s;
        }

        .footer-link:hover {
          color: white;
          text-decoration: underline;
        }

        .footer-text {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.875rem;
          margin-top: 16px;
        }

        .footer-icon {
          color: #2ecc71;
          margin: 0 4px;
        }
      `}</style>

      <div className={`topbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="topbar-container">
          {/* Logo */}
          <div className="logo" onClick={() => navigate("/dashboard")}>
            <div className="logo-icon">
              <Leaf size={20} />
            </div>
            <span>E-Waste App</span>
          </div>

          {/* Desktop Menu */}
          <div className="desktop-menu">
            {menuItems.map((item) => (
              <button
                key={item.label}
                className={`menu-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}

            {/* Notification Button */}
            <button
              className="notification-button"
              onClick={() => navigate("/notifications")}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </button>

            {/* Logout Button */}
            <button className="logout-button" onClick={handleLogout}>
              <LogOut size={18} />
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        {menuItems.map((item) => (
          <button
            key={item.label}
            className={`mobile-menu-item ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => {
              navigate(item.path);
              setMobileMenuOpen(false);
            }}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}

        <div className="mobile-divider" />

        <button
          className="mobile-menu-item"
          onClick={() => {
            navigate("/notifications");
            setMobileMenuOpen(false);
          }}
        >
          <Bell size={20} />
          Notifications
          {unreadCount > 0 && ` (${unreadCount})`}
        </button>

        <button
          className="mobile-menu-item"
          style={{ color: '#e74c3c' }}
          onClick={handleLogout}
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>

      {/* Content */}
      <div className="content-wrapper">
        {children}
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-links">
            <a href="#" className="footer-link">About Us</a>
            <a href="#" className="footer-link">Privacy Policy</a>
            <a href="#" className="footer-link">Terms of Service</a>
            <a href="#" className="footer-link">Contact</a>
            <a href="#" className="footer-link">Help Center</a>
          </div>
          <p className="footer-text">
            © 2024 E-Waste Management System. Made with <span className="footer-icon">♻️</span> for a sustainable future.
          </p>
        </div>
      </footer>
    </>
  );
}