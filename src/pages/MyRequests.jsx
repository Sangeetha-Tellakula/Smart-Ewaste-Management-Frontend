import React, { useEffect, useState, useRef } from "react";
import { apiFetch } from "../config/api";

import {
  Smartphone,
  Laptop,
  Tv,
  Refrigerator,
  Battery,
  Recycle,
  Trash2,
  Calendar,
  MapPin,
  Weight,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Camera,
  Upload,
  X,
  Eye,
  ChevronLeft,
  ChevronRight,
  Image,
  ZoomIn,
  RotateCcw,
  Filter,
  Search,
  RefreshCw,
  Plus,
  FileText,
  Truck,
  Box
} from "lucide-react";

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loadingIds, setLoadingIds] = useState(new Set());
  const [filter, setFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadingRequest, setUploadingRequest] = useState(null);
  const [uploadedImages, setUploadedImages] = useState({
    front: null,
    back: null,
    left: null,
    right: null,
    top: null
  });
  const [uploadPreviews, setUploadPreviews] = useState({
    front: null,
    back: null,
    left: null,
    right: null,
    top: null
  });
  const [isUploading, setIsUploading] = useState(false);

  const token = localStorage.getItem("token");

  const imageSides = [
    { key: "front", label: "Front View", icon: "📷" },
    { key: "back", label: "Back View", icon: "🔙" },
    { key: "left", label: "Left Side", icon: "◀️" },
    { key: "right", label: "Right Side", icon: "▶️" },
    { key: "top", label: "Top View", icon: "🔝" }
  ];

  const toNumericId = (id) => {
    if (id === undefined || id === null) return null;
    const n = Number(id);
    return Number.isNaN(n) ? null : n;
  };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/pickup/my-requests");

      const list = data.content || data;

      const normalized = list.map((req) => ({
        ...req,
        id: req.id || req._id || req.requestId || req.pickupId,
        numericId: toNumericId(req.id || req._id || req.requestId || req.pickupId),
        status: (req.status || "").toString().trim().toUpperCase(),
        images: req.images || {}
      }));

      setRequests(normalized);
    } catch (err) {
      console.error("Failed to fetch requests:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleImageUpload = (side, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadPreviews(prev => ({ ...prev, [side]: reader.result }));
        setUploadedImages(prev => ({ ...prev, [side]: file }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (side) => {
    setUploadPreviews(prev => ({ ...prev, [side]: null }));
    setUploadedImages(prev => ({ ...prev, [side]: null }));
  };

  const handleSubmitImages = async () => {
    if (!uploadingRequest) return;

    const hasImages = Object.values(uploadedImages).some(img => img !== null);
    if (!hasImages) {
      alert("Please upload at least one image");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      Object.entries(uploadedImages).forEach(([side, file]) => {
        if (file) {
          formData.append(side, file);
        }
      });

      const res = await fetch(`http://localhost:8080/pickup/${uploadingRequest.numericId}/images`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData
      });

      if (res.ok) {
        alert("Images uploaded successfully!");
        setShowUploadModal(false);
        resetUploadState();
        fetchRequests();
      } else {
        alert("Failed to upload images");
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const resetUploadState = () => {
    setUploadedImages({
      front: null,
      back: null,
      left: null,
      right: null,
      top: null
    });
    setUploadPreviews({
      front: null,
      back: null,
      left: null,
      right: null,
      top: null
    });
    setUploadingRequest(null);
  };

  const openUploadModal = (request) => {
    setUploadingRequest(request);
    // Pre-fill with existing images if any
    if (request.images) {
      setUploadPreviews(request.images);
    }
    setShowUploadModal(true);
  };

  const cancelRequest = async (id, numericId, status) => {
    if (!numericId) {
      alert("Cancel failed: invalid request id.");
      return;
    }
    if (status !== "PENDING") {
      alert("Cannot cancel this request — it is not in PENDING state.");
      return;
    }

    const ok = window.confirm("Are you sure you want to cancel this pickup request?");
    if (!ok) return;

    setLoadingIds((prev) => new Set(prev).add(numericId));

    try {
      const res = await fetch(`http://localhost:8080/pickup/cancel/${numericId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const body = await res.json().catch(() => null);

      if (!res.ok) {
        const message = body?.error || body?.message || `Server returned ${res.status}`;
        alert(`Cancel failed: ${message}`);
      } else {
        alert("Request cancelled successfully.");
        fetchRequests();
      }
    } catch (err) {
      console.error("Cancel request error:", err);
      alert("Cancel failed: network or server error.");
    } finally {
      setLoadingIds((prev) => {
        const copy = new Set(prev);
        copy.delete(numericId);
        return copy;
      });
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      PENDING: { 
        color: "#d97706", 
        bg: "#fef3c7", 
        label: "Pending",
        icon: Clock,
        gradient: "linear-gradient(135deg, #f59e0b, #fbbf24)"
      },
      ASSIGNED: { 
        color: "#2563eb", 
        bg: "#dbeafe", 
        label: "Assigned",
        icon: Truck,
        gradient: "linear-gradient(135deg, #3b82f6, #60a5fa)"
      },
      COMPLETED: { 
        color: "#059669", 
        bg: "#d1fae5", 
        label: "Completed",
        icon: CheckCircle,
        gradient: "linear-gradient(135deg, #10b981, #34d399)"
      },
      CANCELLED: { 
        color: "#dc2626", 
        bg: "#fee2e2", 
        label: "Cancelled",
        icon: XCircle,
        gradient: "linear-gradient(135deg, #ef4444, #f87171)"
      },
      REJECTED: { 
        color: "#dc2626", 
        bg: "#fee2e2", 
        label: "Rejected",
        icon: AlertCircle,
        gradient: "linear-gradient(135deg, #ef4444, #f87171)"
      },
       IN_PROGRESS: { 
        color: "#a83905ff", 
        bg: "#fee2e2", 
        label: "IN_PROGRESS",
        icon: Truck,
        gradient: "linear-gradient(135deg, #ef4444, #f87171)"
      },
    };
    return configs[status] || { 
      color: "#6b7280", 
      bg: "#f3f4f6", 
      label: status,
      icon: AlertCircle,
      gradient: "linear-gradient(135deg, #6b7280, #9ca3af)"
    };
  };

  const getWasteIcon = (type) => {
    const typeMap = {
      "mobile phone": Smartphone,
      "smartphone": Smartphone,
      "phone": Smartphone,
      "laptop": Laptop,
      "computer": Laptop,
      "television": Tv,
      "tv": Tv,
      "refrigerator": Refrigerator,
      "fridge": Refrigerator,
      "battery": Battery,
    };
    return typeMap[(type || "").toLowerCase()] || Package;
  };

  const filteredRequests = requests.filter(req => {
    const matchesFilter = filter === "ALL" || req.status === filter;
    const matchesSearch = !searchQuery || 
      req.wasteType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.fullAddress?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === "PENDING").length,
    completed: requests.filter(r => r.status === "COMPLETED").length,
    cancelled: requests.filter(r => r.status === "CANCELLED").length,
  };

  const openImageGallery = (request, index = 0) => {
    setSelectedRequest(request);
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };

  const getRequestImages = (request) => {
    const images = [];
    if (request.images) {
      imageSides.forEach(side => {
        if (request.images[side.key]) {
          images.push({
            url: request.images[side.key],
            label: side.label
          });
        }
      });
    }
    return images;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .requests-page {
          min-height: 100vh;
          background: #f8fafc;
        }

        .requests-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 32px 24px;
        }

        /* Header */
        .page-header {
          margin-bottom: 32px;
        }

        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .header-info h1 {
          font-size: 2rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 6px;
          letter-spacing: -0.02em;
        }

        .header-info p {
          color: #64748b;
          font-size: 0.9375rem;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .header-actions {
          display: flex;
          gap: 12px;
        }

        .btn-icon {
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

        .btn-icon:hover {
          border-color: #3b82f6;
          color: #3b82f6;
          background: #eff6ff;
        }

        .btn-icon.spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Stats Cards */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 28px;
        }

        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s;
        }

        .stat-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          transform: translateY(-2px);
        }

        .stat-icon-box {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon-box.blue {
          background: linear-gradient(135deg, #dbeafe, #bfdbfe);
          color: #2563eb;
        }

        .stat-icon-box.yellow {
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          color: #d97706;
        }

        .stat-icon-box.green {
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          color: #059669;
        }

        .stat-icon-box.red {
          background: linear-gradient(135deg, #fee2e2, #fecaca);
          color: #dc2626;
        }

        .stat-info h3 {
          font-size: 1.75rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1;
        }

        .stat-info p {
          font-size: 0.8125rem;
          color: #64748b;
          margin-top: 4px;
        }

        /* Filters Section */
        .filters-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .filter-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .filter-tab {
          padding: 10px 18px;
          background: white;
          color: #64748b;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .filter-tab:hover {
          border-color: #3b82f6;
          color: #3b82f6;
        }

        .filter-tab.active {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          border-color: transparent;
        }

        .filter-tab .count {
          background: rgba(255,255,255,0.2);
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 0.75rem;
        }

        .filter-tab:not(.active) .count {
          background: #f1f5f9;
          color: #64748b;
        }

        .search-box {
          position: relative;
          width: 280px;
        }

        .search-box input {
          width: 100%;
          padding: 12px 16px 12px 44px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          font-size: 0.875rem;
          background: white;
          transition: all 0.2s;
        }

        .search-box input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .search-box .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        /* Requests Grid */
        .requests-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 20px;
        }

        .request-card {
          background: white;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          transition: all 0.3s;
        }

        .request-card:hover {
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
          transform: translateY(-4px);
          border-color: transparent;
        }

        .card-status-bar {
          height: 4px;
        }

        .card-body {
          padding: 24px;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .waste-info {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .waste-icon-box {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .waste-details h3 {
          font-size: 1.125rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
        }

        .waste-details .request-id {
          font-size: 0.75rem;
          color: #94a3b8;
          font-weight: 500;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        /* Card Details */
        .card-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          padding: 16px;
          background: #f8fafc;
          border-radius: 14px;
          margin-bottom: 16px;
        }

        .detail-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .detail-item.full-width {
          grid-column: 1 / -1;
        }

        .detail-icon-box {
          width: 32px;
          height: 32px;
          background: white;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          flex-shrink: 0;
        }

        .detail-content label {
          font-size: 0.6875rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 600;
        }

        .detail-content p {
          font-size: 0.875rem;
          color: #0f172a;
          font-weight: 500;
          margin-top: 2px;
        }

        /* Image Gallery Preview */
        .images-section {
          margin-bottom: 16px;
        }

        .images-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .images-header h4 {
          font-size: 0.8125rem;
          font-weight: 600;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .images-count {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .images-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
        }

        .image-thumb {
          aspect-ratio: 1;
          border-radius: 10px;
          overflow: hidden;
          cursor: pointer;
          position: relative;
          background: #f1f5f9;
          border: 2px dashed #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .image-thumb.has-image {
          border: none;
        }

        .image-thumb:hover {
          transform: scale(1.05);
        }

        .image-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-thumb .overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .image-thumb:hover .overlay {
          opacity: 1;
        }

        .image-thumb .empty-icon {
          color: #cbd5e1;
        }

        .image-thumb .side-label {
          position: absolute;
          bottom: 4px;
          left: 4px;
          right: 4px;
          background: rgba(0,0,0,0.6);
          color: white;
          font-size: 0.625rem;
          padding: 2px 4px;
          border-radius: 4px;
          text-align: center;
          font-weight: 500;
        }

        /* Card Actions */
        .card-actions {
          display: flex;
          gap: 10px;
        }

        .btn {
          flex: 1;
          padding: 12px 16px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: none;
        }

        .btn-upload {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
        }

        .btn-upload:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3);
        }

        .btn-cancel {
          background: #fee2e2;
          color: #dc2626;
        }

        .btn-cancel:hover:not(:disabled) {
          background: #fecaca;
        }

        .btn-cancel:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-view {
          background: #f1f5f9;
          color: #475569;
        }

        .btn-view:hover {
          background: #e2e8f0;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 80px 32px;
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
        }

        .empty-icon-box {
          width: 100px;
          height: 100px;
          margin: 0 auto 24px;
          background: linear-gradient(135deg, #eff6ff, #dbeafe);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #3b82f6;
        }

        .empty-state h3 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 8px;
        }

        .empty-state p {
          color: #64748b;
          font-size: 0.9375rem;
          margin-bottom: 24px;
        }

        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 28px;
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          border-radius: 14px;
          font-weight: 600;
          font-size: 0.9375rem;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.25);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(16, 185, 129, 0.35);
        }

        /* Loading State */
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
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .loading-text {
          color: #64748b;
          font-size: 0.9375rem;
        }

        /* Modal Overlay */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 24px;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* Upload Modal */
        .upload-modal {
          background: white;
          border-radius: 24px;
          width: 100%;
          max-width: 700px;
          max-height: 90vh;
          overflow: hidden;
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-header {
          padding: 24px;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modal-header h2 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .modal-close {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: none;
          background: #f1f5f9;
          color: #64748b;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .modal-close:hover {
          background: #e2e8f0;
          color: #0f172a;
        }

        .modal-body {
          padding: 24px;
          overflow-y: auto;
          max-height: calc(90vh - 180px);
        }

        .upload-instructions {
          background: linear-gradient(135deg, #eff6ff, #dbeafe);
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 24px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .upload-instructions .info-icon {
          width: 40px;
          height: 40px;
          background: white;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #3b82f6;
          flex-shrink: 0;
        }

        .upload-instructions h4 {
          font-size: 0.875rem;
          font-weight: 600;
          color: #1e40af;
          margin-bottom: 4px;
        }

        .upload-instructions p {
          font-size: 0.8125rem;
          color: #3b82f6;
          line-height: 1.5;
        }

        .upload-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .upload-grid .upload-item:nth-child(4),
        .upload-grid .upload-item:nth-child(5) {
          grid-column: span 1;
        }

        .upload-item {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .upload-label {
          font-size: 0.8125rem;
          font-weight: 600;
          color: #374151;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .upload-zone {
          aspect-ratio: 4/3;
          border: 2px dashed #d1d5db;
          border-radius: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          background: #fafafa;
          position: relative;
          overflow: hidden;
        }

        .upload-zone:hover {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .upload-zone.has-image {
          border: none;
          background: transparent;
        }

        .upload-zone img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .upload-zone .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          color: #9ca3af;
        }

        .upload-zone .upload-placeholder span {
          font-size: 0.75rem;
          font-weight: 500;
        }

        .upload-zone .remove-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(239, 68, 68, 0.9);
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .upload-zone .remove-btn:hover {
          background: #dc2626;
          transform: scale(1.1);
        }

        .upload-zone input[type="file"] {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }

        .modal-footer {
          padding: 20px 24px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        .btn-secondary {
          padding: 12px 24px;
          background: #f1f5f9;
          color: #475569;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-secondary:hover {
          background: #e2e8f0;
        }

        .btn-submit {
          padding: 12px 28px;
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.3);
        }

        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Image Viewer Modal */
        .image-modal {
          background: transparent;
          width: 100%;
          max-width: 900px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .image-viewer {
          position: relative;
          width: 100%;
          background: #000;
          border-radius: 16px;
          overflow: hidden;
        }

        .image-viewer img {
          width: 100%;
          height: auto;
          max-height: 70vh;
          object-fit: contain;
        }

        .image-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 48px;
          height: 48px;
          background: rgba(255,255,255,0.9);
          border: none;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #0f172a;
          transition: all 0.2s;
        }

        .image-nav:hover {
          background: white;
          transform: translateY(-50%) scale(1.1);
        }

        .image-nav.prev { left: 16px; }
        .image-nav.next { right: 16px; }

        .image-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 40px;
          height: 40px;
          background: rgba(255,255,255,0.9);
          border: none;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .image-close:hover {
          background: white;
          transform: scale(1.1);
        }

        .image-info {
          text-align: center;
          margin-top: 16px;
          color: white;
        }

        .image-info h4 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .image-info p {
          font-size: 0.875rem;
          color: rgba(255,255,255,0.7);
        }

        .image-dots {
          display: flex;
          gap: 8px;
          margin-top: 16px;
        }

        .image-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: rgba(255,255,255,0.3);
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .image-dot.active {
          background: white;
          transform: scale(1.2);
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .upload-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .requests-content {
            padding: 20px 16px;
          }

          .header-info h1 {
            font-size: 1.5rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .filters-section {
            flex-direction: column;
            align-items: stretch;
          }

          .search-box {
            width: 100%;
          }

          .requests-grid {
            grid-template-columns: 1fr;
          }

          .upload-grid {
            grid-template-columns: 1fr;
          }

          .card-details {
            grid-template-columns: 1fr;
          }

          .card-actions {
            flex-direction: column;
          }

          .images-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>

      <div className="requests-page">
        <div className="requests-content">
          {/* Header */}
          <div className="page-header">
            <div className="header-top">
              <div className="header-info">
                <h1>My Pickup Requests</h1>
                <p>
                  <FileText size={16} />
                  Track and manage your e-waste pickups
                </p>
              </div>
              <div className="header-actions">
                <button 
                  className={`btn-icon ${loading ? 'spinning' : ''}`}
                  onClick={fetchRequests}
                  title="Refresh"
                >
                  <RefreshCw size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon-box blue">
                <Box size={24} />
              </div>
              <div className="stat-info">
                <h3>{stats.total}</h3>
                <p>Total Requests</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-box yellow">
                <Clock size={24} />
              </div>
              <div className="stat-info">
                <h3>{stats.pending}</h3>
                <p>Pending</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-box green">
                <CheckCircle size={24} />
              </div>
              <div className="stat-info">
                <h3>{stats.completed}</h3>
                <p>Completed</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-box red">
                <XCircle size={24} />
              </div>
              <div className="stat-info">
                <h3>{stats.cancelled}</h3>
                <p>Cancelled</p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="filters-section">
            <div className="filter-tabs">
              {[
                { key: "ALL", label: "All", count: stats.total },
                { key: "PENDING", label: "Pending", count: stats.pending },
                { key: "COMPLETED", label: "Completed", count: stats.completed },
                { key: "CANCELLED", label: "Cancelled", count: stats.cancelled }
              ].map((tab) => (
                <button
                  key={tab.key}
                  className={`filter-tab ${filter === tab.key ? "active" : ""}`}
                  onClick={() => setFilter(tab.key)}
                >
                  {tab.label}
                  <span className="count">{tab.count}</span>
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search by type or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <span className="loading-text">Loading your requests...</span>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon-box">
                <Recycle size={40} />
              </div>
              <h3>No Requests Found</h3>
              <p>
                {filter === "ALL" 
                  ? "You haven't created any pickup requests yet."
                  : `No ${filter.toLowerCase()} requests found.`}
              </p>
              <button className="btn-primary" onClick={() => window.location.href = '/pickup'}>
                <Plus size={18} />
                Create New Request
              </button>
            </div>
          ) : (
            <div className="requests-grid">
              {filteredRequests.map((req) => {
                const key = `req-${req.id ?? Math.random()}`;
                const numericId = req.numericId;
                const inFlight = numericId ? loadingIds.has(numericId) : false;
                const statusConfig = getStatusConfig(req.status);
                const WasteIcon = getWasteIcon(req.wasteType);
                const StatusIcon = statusConfig.icon;
                const requestImages = getRequestImages(req);
                const hasImages = requestImages.length > 0;

                return (
                  <div key={key} className="request-card">
                    <div className="card-status-bar" style={{ background: statusConfig.gradient }}></div>
                    <div className="card-body">
                      <div className="card-header">
                        <div className="waste-info">
                          <div className="waste-icon-box" style={{ background: statusConfig.gradient }}>
                            <WasteIcon size={26} color="white" />
                          </div>
                          <div className="waste-details">
                            <h3>{req.wasteType}</h3>
                            <span className="request-id">ID: #{req.id}</span>
                          </div>
                        </div>
                        <span
                          className="status-badge"
                          style={{
                            backgroundColor: statusConfig.bg,
                            color: statusConfig.color,
                          }}
                        >
                          <StatusIcon size={14} />
                          {statusConfig.label}
                        </span>
                      </div>

                      <div className="card-details">
                        <div className="detail-item">
                          <div className="detail-icon-box">
                            <Weight size={16} />
                          </div>
                          <div className="detail-content">
                            <label>Weight</label>
                            <p>{req.weight} kg</p>
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-icon-box">
                            <Calendar size={16} />
                          </div>
                          <div className="detail-content">
                            <label>Date</label>
                            <p>
                              {req.createdAt 
                                ? new Date(req.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })
                                : 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="detail-item full-width">
                          <div className="detail-icon-box">
                            <MapPin size={16} />
                          </div>
                          <div className="detail-content">
                            <label>Address</label>
                            <p>{req.fullAddress || 'N/A'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Image Preview Section */}
                      <div className="images-section">
                        <div className="images-header">
                          <h4>
                            <Camera size={14} />
                            Device Images
                          </h4>
                          <span className="images-count">
                            {hasImages ? `${requestImages.length}/5` : "No images"}
                          </span>
                        </div>
                        <div className="images-grid">
                          {imageSides.map((side, index) => {
                            const imageUrl = req.images?.[side.key];
                            return (
                              <div 
                                key={side.key}
                                className={`image-thumb ${imageUrl ? 'has-image' : ''}`}
                                onClick={() => imageUrl && openImageGallery(req, index)}
                              >
                                {imageUrl ? (
                                  <>
                                    <img src={imageUrl} alt={side.label} />
                                    <div className="overlay">
                                      <ZoomIn size={20} color="white" />
                                    </div>
                                  </>
                                ) : (
                                  <Image size={16} className="empty-icon" />
                                )}
                                <span className="side-label">{side.label.split(' ')[0]}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="card-actions">
                        {req.status === "PENDING" && (
                          <>
                            <button 
                              className="btn btn-upload"
                              onClick={() => openUploadModal(req)}
                            >
                              <Upload size={16} />
                              {hasImages ? 'Update Images' : 'Upload Images'}
                            </button>
                            <button
                              className="btn btn-cancel"
                              onClick={() => cancelRequest(req.id, numericId, req.status)}
                              disabled={inFlight}
                            >
                              <XCircle size={16} />
                              {inFlight ? "Cancelling..." : "Cancel"}
                            </button>
                          </>
                        )}
                        {req.status !== "PENDING" && hasImages && (
                          <button 
                            className="btn btn-view"
                            onClick={() => openImageGallery(req, 0)}
                          >
                            <Eye size={16} />
                            View Images
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => { setShowUploadModal(false); resetUploadState(); }}>
          <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <Camera size={22} />
                Upload Device Images
              </h2>
              <button className="modal-close" onClick={() => { setShowUploadModal(false); resetUploadState(); }}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="upload-instructions">
                <div className="info-icon">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h4>Capture All Angles</h4>
                  <p>
                    Upload clear photos of your e-waste from all 5 sides. This helps us assess the condition 
                    and provide accurate pickup service. Supported formats: JPG, PNG (Max 5MB each)
                  </p>
                </div>
              </div>

              <div className="upload-grid">
                {imageSides.map((side) => (
                  <div key={side.key} className="upload-item">
                    <label className="upload-label">
                      <span>{side.icon}</span>
                      {side.label}
                    </label>
                    <div className={`upload-zone ${uploadPreviews[side.key] ? 'has-image' : ''}`}>
                      {uploadPreviews[side.key] ? (
                        <>
                          <img src={uploadPreviews[side.key]} alt={side.label} />
                          <button 
                            className="remove-btn"
                            onClick={(e) => { e.stopPropagation(); removeImage(side.key); }}
                          >
                            <X size={14} />
                          </button>
                        </>
                      ) : (
                        <div className="upload-placeholder">
                          <Upload size={24} />
                          <span>Click to upload</span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(side.key, e.target.files[0])}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => { setShowUploadModal(false); resetUploadState(); }}>
                Cancel
              </button>
              <button 
                className="btn-submit" 
                onClick={handleSubmitImages}
                disabled={isUploading || !Object.values(uploadedImages).some(img => img)}
              >
                {isUploading ? (
                  <>
                    <RefreshCw size={16} className="spinning" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <CheckCircle size={16} />
                    Save Images
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Viewer Modal */}
      {showImageModal && selectedRequest && (
        <div className="modal-overlay" onClick={() => setShowImageModal(false)}>
          <div className="image-modal" onClick={(e) => e.stopPropagation()}>
            <div className="image-viewer">
              <button className="image-close" onClick={() => setShowImageModal(false)}>
                <X size={20} />
              </button>
              
              {getRequestImages(selectedRequest).length > 0 && (
                <>
                  <img 
                    src={getRequestImages(selectedRequest)[currentImageIndex]?.url} 
                    alt={getRequestImages(selectedRequest)[currentImageIndex]?.label}
                  />
                  
                  {getRequestImages(selectedRequest).length > 1 && (
                    <>
                      <button 
                        className="image-nav prev"
                        onClick={() => setCurrentImageIndex(prev => 
                          prev === 0 ? getRequestImages(selectedRequest).length - 1 : prev - 1
                        )}
                      >
                        <ChevronLeft size={24} />
                      </button>
                      <button 
                        className="image-nav next"
                        onClick={() => setCurrentImageIndex(prev => 
                          prev === getRequestImages(selectedRequest).length - 1 ? 0 : prev + 1
                        )}
                      >
                        <ChevronRight size={24} />
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
            
            <div className="image-info">
              <h4>{getRequestImages(selectedRequest)[currentImageIndex]?.label}</h4>
              <p>{selectedRequest.wasteType} - Request #{selectedRequest.id}</p>
            </div>
            
            <div className="image-dots">
              {getRequestImages(selectedRequest).map((_, index) => (
                <button
                  key={index}
                  className={`image-dot ${index === currentImageIndex ? 'active' : ''}`}
                  onClick={() => setCurrentImageIndex(index)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}