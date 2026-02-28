import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, AlertCircle, Leaf, CheckCircle } from "lucide-react";
import { jwtDecode } from "jwt-decode";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const validateField = (field, value) => {
    let error = "";
    
    switch(field) {
      case "email":
        if (!value) error = "Email is required";
        else if (!validateEmail(value)) error = "Invalid email format";
        break;
      case "password":
        if (!value) error = "Password is required";
        break;
    }
    
    setErrors(prev => ({ ...prev, [field]: error }));
    return !error;
  };

  const handleLogin = async () => {
    const fieldsToValidate = ["email", "password"];
    let isValid = true;
    
    fieldsToValidate.forEach(field => {
      if (!validateField(field, formData[field])) {
        isValid = false;
      }
      setTouched(prev => ({ ...prev, [field]: true }));
    });

    if (!isValid) return;

    setLoading(true);
    
    try {
      const res = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: formData.email, 
          password: formData.password 
        }),
      });

      if (!res.ok) throw new Error("Invalid email or password");

      const data = await res.json();

      // Save token
      localStorage.setItem("token", data.token);

      // Decode role from token
      const decoded = jwtDecode(data.token);
      const role = decoded.role;
      localStorage.setItem("role", role);
      localStorage.setItem("email", formData.email);

      // Redirect based on role
      if (role === "ADMIN") {
        navigate("/admin/dashboard");
      }
      else if (role == "PICKUP_PERSON"){
        navigate("/pickup-person/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, general: err.message }));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <>
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .login-container {
          min-height: 100vh;
          width: 100vw;          /* full width */
          position: fixed;       /* covers viewport */
          top: 0;
          left: 0;
          background: linear-gradient(135deg, #2ecc71 0%, #27ae60 50%, #1abc9c 100%);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          position: relative;
          overflow: hidden;
        }

        .bg-blob-1 {
          position: absolute;
          top: 80px;
          left: 40px;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          filter: blur(80px);
          animation: pulse 4s ease-in-out infinite;
        }

        .bg-blob-2 {
          position: absolute;
          bottom: 80px;
          right: 40px;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          background: rgba(26, 188, 156, 0.15);
          filter: blur(100px);
          animation: pulse 6s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.05);
          }
        }

        .login-card {
          width: 100%;
          max-width: 1100px;
          background: white;
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 1fr;
          position: relative;
          z-index: 1;
        }

        @media (max-width: 768px) {
          .login-card {
            grid-template-columns: 1fr;
          }
          .left-panel {
            display: none;
          }
        }

        .left-panel {
          background: linear-gradient(135deg, #27ae60 0%, #1abc9c 100%);
          padding: 48px;
          color: white;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .decorative-circle-1 {
          position: absolute;
          top: 40px;
          left: 40px;
          width: 150px;
          height: 150px;
          border-radius: 50%;
          border: 3px solid rgba(255, 255, 255, 0.2);
          opacity: 0.3;
        }

        .decorative-circle-2 {
          position: absolute;
          bottom: 80px;
          right: 40px;
          width: 200px;
          height: 200px;
          border-radius: 50%;
          border: 3px solid rgba(255, 255, 255, 0.15);
          opacity: 0.3;
        }

        .left-content {
          position: relative;
          z-index: 1;
        }

        .brand-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          padding: 8px 16px;
          border-radius: 50px;
          font-weight: 600;
          margin-bottom: 24px;
        }

        .left-panel h1 {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 16px;
          line-height: 1.2;
        }

        .left-panel p {
          font-size: 1.1rem;
          opacity: 0.95;
          line-height: 1.7;
          margin-bottom: 32px;
        }

        .benefits-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .benefit-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .benefit-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .right-panel {
          padding: 48px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .form-header {
          margin-bottom: 32px;
        }

        .form-header h2 {
          font-size: 2rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 8px;
        }

        .form-header p {
          color: #6b7280;
          font-size: 1rem;
        }

        .error-alert {
          background: #fee;
          border: 1px solid #fcc;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 24px;
          display: flex;
          align-items: start;
          gap: 12px;
          color: #dc2626;
        }

        .input-group {
          margin-bottom: 20px;
        }

        .input-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 8px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 12px;
          color: #9ca3af;
          pointer-events: none;
        }

        .input-field {
          width: 100%;
          padding: 12px 12px 12px 44px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.2s;
          outline: none;
        }

        .input-field:focus {
          border-color: #27ae60;
        }

        .input-field.error {
          border-color: #ef4444;
        }

        .input-toggle {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          cursor: pointer;
          color: #9ca3af;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .input-toggle:hover {
          color: #4b5563;
        }

        .error-message {
          color: #ef4444;
          font-size: 0.875rem;
          margin-top: 4px;
        }

        .forgot-password {
          text-align: right;
          margin-top: 8px;
        }

        .forgot-password button {
          background: none;
          border: none;
          color: #27ae60;
          font-size: 0.875rem;
          cursor: pointer;
          text-decoration: none;
        }

        .forgot-password button:hover {
          text-decoration: underline;
        }

        .submit-button {
          width: 100%;
          padding: 14px;
          margin-top: 24px;
          background: linear-gradient(135deg, #27ae60 0%, #1abc9c 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(39, 174, 96, 0.3);
        }

        .submit-button:hover:not(:disabled) {
          background: linear-gradient(135deg, #229954 0%, #17a085 100%);
          box-shadow: 0 6px 16px rgba(39, 174, 96, 0.4);
          transform: translateY(-2px);
        }

        .submit-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .loading-spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .register-link {
          text-align: center;
          margin-top: 24px;
          color: #6b7280;
        }

        .register-link button {
          background: none;
          border: none;
          color: #27ae60;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
        }

        .register-link button:hover {
          text-decoration: underline;
        }

        .divider {
          display: flex;
          align-items: center;
          margin: 24px 0;
          color: #9ca3af;
          font-size: 0.875rem;
        }

        .divider::before,
        .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }

        .divider span {
          padding: 0 16px;
        }
      `}</style>

      <div className="login-container">
        <div className="bg-blob-1"></div>
        <div className="bg-blob-2"></div>

        <div className="login-card">
          {/* Left Panel */}
          <div className="left-panel">
            <div className="decorative-circle-1"></div>
            <div className="decorative-circle-2"></div>

            <div className="left-content">
              <div className="brand-chip">
                <Leaf size={20} />
                <span>E-Waste Management</span>
              </div>

              <h1>Welcome Back!</h1>
              
              <p>
                Continue your journey towards a sustainable future. Log in to track your 
                e-waste disposal and make a positive environmental impact.
              </p>

              <div className="benefits-list">
                {[
                  "Track your recycling activity",
                  "View your environmental impact",
                  "Access exclusive rewards",
                  "Connect with recyclers"
                ].map((benefit, idx) => (
                  <div key={idx} className="benefit-item">
                    <div className="benefit-icon">
                      <CheckCircle size={20} />
                    </div>
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Login Form */}
          <div className="right-panel">
            <div className="form-header">
              <h2>Sign In</h2>
              <p>Enter your credentials to access your account</p>
            </div>

            {errors.general && (
              <div className="error-alert">
                <AlertCircle size={20} />
                <span>{errors.general}</span>
              </div>
            )}

            {/* Email Field */}
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={20} />
                <input
                  type="email"
                  className={`input-field ${touched.email && errors.email ? 'error' : ''}`}
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  onKeyPress={handleKeyPress}
                />
              </div>
              {touched.email && errors.email && (
                <div className="error-message">{errors.email}</div>
              )}
            </div>

            {/* Password Field */}
            <div className="input-group">
              <label className="input-label">Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type={showPassword ? "text" : "password"}
                  className={`input-field ${touched.password && errors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  onBlur={() => handleBlur("password")}
                  onKeyPress={handleKeyPress}
                />
                <button
                  type="button"
                  className="input-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {touched.password && errors.password && (
                <div className="error-message">{errors.password}</div>
              )}
              
              <div className="forgot-password">
                <button onClick={() => alert("Password reset coming soon!")}>
                  Forgot Password?
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              className="submit-button"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <span className="loading-spinner"></span>
                  Signing In...
                </span>
              ) : (
                "Sign In"
              )}
            </button>

            {/* Register Link */}
            <div className="register-link">
              Don't have an account?{" "}
              <button onClick={() => navigate("/register")}>
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}