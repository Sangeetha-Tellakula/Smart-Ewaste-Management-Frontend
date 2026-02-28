import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Smartphone, 
  Laptop, 
  Tv, 
  Refrigerator, 
  Battery, 
  Recycle,
  MapPin,
  Package,
  Weight,
  CheckCircle,
  AlertCircle,
  Camera,
  X,
  Upload,
  ArrowLeft,
  Leaf,
  Sparkles,
  Image as ImageIcon,
  Plus,
  FileText,
  Cpu,
  Headphones,
  Printer,
  HelpCircle,
  Info,
  Trash2,
  ZoomIn,
  ChevronRight,
  Clock,
  Shield,
  Truck,
  Minus,
  RotateCcw,
  ImagePlus
} from "lucide-react";

export default function PickupRequest() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [form, setForm] = useState({
    wasteType: "",
    customWasteType: "",
    weight: "",
    fullAddress: "",
    pincode: "",
    description: "",
    preferredDate: "",
    preferredTime: "",
  });

  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [previewImage, setPreviewImage] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const token = localStorage.getItem("token");

  const wasteTypes = [
    { value: "Mobile Phone", label: "Mobile Phone", icon: Smartphone, color: "#3b82f6" },
    { value: "Laptop", label: "Laptop", icon: Laptop, color: "#8b5cf6" },
    { value: "Television", label: "Television", icon: Tv, color: "#ec4899" },
    { value: "Refrigerator", label: "Refrigerator", icon: Refrigerator, color: "#06b6d4" },
    { value: "Battery", label: "Battery", icon: Battery, color: "#f59e0b" },
    { value: "Computer Parts", label: "Computer Parts", icon: Cpu, color: "#10b981" },
    { value: "Audio Devices", label: "Audio Devices", icon: Headphones, color: "#6366f1" },
    { value: "Printer/Scanner", label: "Printer/Scanner", icon: Printer, color: "#84cc16" },
    { value: "Mixed E-Waste", label: "Mixed E-Waste", icon: Recycle, color: "#14b8a6" },
    { value: "Other", label: "Other", icon: HelpCircle, color: "#64748b" },
  ];

  const timeSlots = [
    { value: "morning", label: "Morning (9 AM - 12 PM)", icon: "🌅" },
    { value: "afternoon", label: "Afternoon (12 PM - 3 PM)", icon: "☀️" },
    { value: "evening", label: "Evening (3 PM - 6 PM)", icon: "🌆" },
  ];

  const imageSideLabels = [
    { label: "Front View", icon: "📷" },
    { label: "Back View", icon: "🔄" },
    { label: "Left Side", icon: "⬅️" },
    { label: "Right Side", icon: "➡️" },
    { label: "Top/Extra", icon: "⬆️" },
  ];

  const validate = () => {
    let err = {};

    if (!form.wasteType) err.wasteType = "Please select a waste type";
    if (form.wasteType === "Other" && !form.customWasteType.trim()) {
      err.customWasteType = "Please specify the waste type";
    }
    if (!form.weight || form.weight <= 0) err.weight = "Enter valid weight (min 0.1 kg)";
    // Check that all 5 slots have actual images, not just array length
    const filledImages = images.filter(img => img !== null && img !== undefined);
    if (filledImages.length !== 5) err.images = `Please upload all 5 images (currently ${filledImages.length}/5)`;
    if (!form.fullAddress.trim()) err.fullAddress = "Address is required";
    if (!/^\d{6}$/.test(form.pincode)) err.pincode = "Enter valid 6-digit pincode";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const validateStep1 = () => {
    let err = {};
    
    if (!form.wasteType) err.wasteType = "Please select a waste type";
    if (form.wasteType === "Other" && !form.customWasteType.trim()) {
      err.customWasteType = "Please specify the waste type";
    }
    if (!form.weight || form.weight <= 0) err.weight = "Enter valid weight (min 0.1 kg)";
    // Check that all 5 slots have actual images, not just array length
    const filledImages = images.filter(img => img !== null && img !== undefined);
    if (filledImages.length !== 5) err.images = `Please upload all 5 images (currently ${filledImages.length}/5)`;

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const validateStep2 = () => {
    let err = {};
    
    if (!form.fullAddress.trim()) err.fullAddress = "Address is required";
    if (!/^\d{6}$/.test(form.pincode)) err.pincode = "Enter valid 6-digit pincode";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
  };

  const handleWeightChange = (action) => {
    let currentWeight = parseFloat(form.weight) || 0;
    
    if (action === 'increment') {
      currentWeight = Math.min(currentWeight + 0.5, 1000);
    } else if (action === 'decrement') {
      currentWeight = Math.max(currentWeight - 0.5, 0);
    }
    
    setForm({ ...form, weight: currentWeight.toString() });
    if (errors.weight && currentWeight > 0) {
      setErrors({ ...errors, weight: "" });
    }
  };

  const handleImageUpload = (e, slotIndex = null) => {
    const files = Array.from(e.target.files);
    
    if (slotIndex !== null) {
      // Single image for specific slot
      const file = files[0];
      if (!file) return;
      
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} is not an image file`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is larger than 5MB`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setImages(prev => {
          const newImages = [...prev];
          newImages[slotIndex] = {
            file,
            preview: e.target.result,
            id: Date.now() + Math.random(),
            slotIndex
          };
          return newImages;
        });
        
        if (errors.images) {
          setErrors({ ...errors, images: "" });
        }
      };
      reader.readAsDataURL(file);
    } else {
      // Multiple images upload
      const emptySlots = [];
      for (let i = 0; i < 5; i++) {
        if (!images[i]) emptySlots.push(i);
      }

      if (files.length > emptySlots.length) {
        alert(`You can only upload ${emptySlots.length} more image(s)`);
        return;
      }

      files.forEach((file, index) => {
        if (!file.type.startsWith('image/')) {
          alert(`${file.name} is not an image file`);
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          alert(`${file.name} is larger than 5MB`);
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          const slotIdx = emptySlots[index];
          setImages(prev => {
            const newImages = [...prev];
            newImages[slotIdx] = {
              file,
              preview: e.target.result,
              id: Date.now() + Math.random(),
              slotIndex: slotIdx
            };
            return newImages;
          });
          
          if (errors.images) {
            setErrors({ ...errors, images: "" });
          }
        };
        reader.readAsDataURL(file);
      });
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (slotIndex) => {
    setImages(prev => {
      const newImages = [...prev];
      newImages[slotIndex] = null;
      return newImages;
    });
  };

  const getUploadedCount = () => {
    return images.filter(img => img !== null && img !== undefined).length;
  };

  const handleSubmit = async () => {
    setTouched({
      wasteType: true,
      customWasteType: true,
      weight: true,
      fullAddress: true,
      pincode: true,
      images: true,
    });

    if (!validate()) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('wasteType', form.wasteType === 'Other' ? form.customWasteType : form.wasteType);
      formData.append('weight', form.weight);
      formData.append('fullAddress', form.fullAddress);
      formData.append('pincode', form.pincode);
      formData.append('description', form.description);
      formData.append('preferredDate', form.preferredDate);
      formData.append('preferredTime', form.preferredTime);
      
      // always include an "images" field (backend reports this as required)
      // also append side-specific keys in case the server uses them later
      const sideKeys = ['front','back','left','right','top'];
      let imageCount = 0;
      images.forEach((img, idx) => {
        if (img && img.file) {
          // generic array field
          formData.append('images', img.file);
          imageCount++;
          // optional side-specific name
          const key = sideKeys[idx] || null;
          if (key) formData.append(key, img.file);
        }
      });
      
      // Debug: log to browser console
      console.log(`Uploading ${imageCount} images...`);
      if (imageCount === 0) {
        alert("No images were added to the request. Please ensure all 5 images are uploaded.");
        setLoading(false);
        return;
      }

      const res = await fetch("http://localhost:8080/pickup/create", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        // show backend message for easier debugging
        alert(data.message ? `Something went wrong: ${data.message}` : "Failed to create pickup request");
        return;
      }

      setSubmitSuccess(true);
      
      setTimeout(() => {
        navigate("/requests");
      }, 2000);

    } catch (err) {
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    return maxDate.toISOString().split('T')[0];
  };

  if (submitSuccess) {
    return (
      <>
        <style>{styles}</style>
        <div className="pickup-container">
          <div className="success-card">
            <div className="success-icon-box">
              <CheckCircle size={48} />
            </div>
            <h2 className="success-title">Request Submitted!</h2>
            <p className="success-text">
              Your e-waste pickup request has been successfully submitted. 
              Our team will contact you shortly.
            </p>
            <div className="success-info">
              <div className="success-info-item">
                <Truck size={20} />
                <span>Pickup scheduled within 48 hours</span>
              </div>
              <div className="success-info-item">
                <Shield size={20} />
                <span>Safe & eco-friendly disposal guaranteed</span>
              </div>
            </div>
            <button className="success-btn" onClick={() => navigate("/requests")}>
              View My Requests
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>

      <div className="pickup-container">
        <div className="pickup-content">
          {/* Left Side - Form */}
          <div className="pickup-form-section">
            {/* Back Button */}
            <button className="back-btn" onClick={() => navigate("/dashboard")}>
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            {/* Header */}
            <div className="pickup-header">
              <div className="pickup-icon-box">
                <Recycle size={28} />
              </div>
              <div>
                <h1 className="pickup-title">Schedule Pickup</h1>
                <p className="pickup-subtitle">
                  Fill in the details to schedule your e-waste pickup
                </p>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="progress-steps">
              <div className={`step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
                <div className="step-circle">
                  {currentStep > 1 ? <CheckCircle size={16} /> : '1'}
                </div>
                <span className="step-label">Waste Info</span>
              </div>
              <div className="step-line"></div>
              <div className={`step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
                <div className="step-circle">
                  {currentStep > 2 ? <CheckCircle size={16} /> : '2'}
                </div>
                <span className="step-label">Location</span>
              </div>
              <div className="step-line"></div>
              <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
                <div className="step-circle">3</div>
                <span className="step-label">Schedule</span>
              </div>
            </div>

            {/* Step 1: Waste Information */}
            {currentStep === 1 && (
              <div className="form-step animate-fade-in">
                <div className="form-section">
                  <label className="input-label">
                    <Package size={16} />
                    Select Waste Type *
                  </label>
                  <div className="waste-type-grid">
                    {wasteTypes.map((type) => (
                      <div
                        key={type.value}
                        className={`waste-type-card ${form.wasteType === type.value ? 'selected' : ''}`}
                        onClick={() => {
                          setForm({ ...form, wasteType: type.value });
                          if (errors.wasteType) setErrors({ ...errors, wasteType: "" });
                        }}
                      >
                        <div className="waste-type-icon" style={{ background: `${type.color}15`, color: type.color }}>
                          <type.icon size={24} />
                        </div>
                        <span className="waste-type-label">{type.label}</span>
                        {form.wasteType === type.value && (
                          <div className="waste-type-check">
                            <CheckCircle size={16} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  {touched.wasteType && errors.wasteType && (
                    <div className="error-message">
                      <AlertCircle size={14} />
                      {errors.wasteType}
                    </div>
                  )}
                </div>

                {/* Custom Waste Type Input */}
                {form.wasteType === "Other" && (
                  <div className="form-section animate-fade-in">
                    <label className="input-label">
                      <FileText size={16} />
                      Specify Waste Type *
                    </label>
                    <input
                      type="text"
                      name="customWasteType"
                      className={`input-field ${touched.customWasteType && errors.customWasteType ? 'error' : ''}`}
                      placeholder="e.g., Smart Watch, Router, Gaming Console..."
                      value={form.customWasteType}
                      onChange={handleChange}
                      onBlur={() => handleBlur("customWasteType")}
                    />
                    {touched.customWasteType && errors.customWasteType && (
                      <div className="error-message">
                        <AlertCircle size={14} />
                        {errors.customWasteType}
                      </div>
                    )}
                  </div>
                )}

                {/* Weight - Fixed Layout */}
                <div className="form-section">
                  <label className="input-label">
                    <Weight size={16} />
                    Approximate Weight *
                  </label>
                  <div className="weight-input-container">
                    <button 
                      type="button"
                      className="weight-btn decrement"
                      onClick={() => handleWeightChange('decrement')}
                      disabled={!form.weight || parseFloat(form.weight) <= 0}
                    >
                      <Minus size={18} />
                    </button>
                    <div className="weight-input-wrapper">
                      <input
                        type="number"
                        name="weight"
                        className={`weight-input ${touched.weight && errors.weight ? 'error' : ''}`}
                        placeholder="0.0"
                        value={form.weight}
                        onChange={handleChange}
                        onBlur={() => handleBlur("weight")}
                        min="0.1"
                        step="0.1"
                      />
                      <span className="weight-unit">kg</span>
                    </div>
                    <button 
                      type="button"
                      className="weight-btn increment"
                      onClick={() => handleWeightChange('increment')}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  {touched.weight && errors.weight && (
                    <div className="error-message">
                      <AlertCircle size={14} />
                      {errors.weight}
                    </div>
                  )}
                  <div className="weight-hints">
                    <span className="weight-hints-label">Quick select:</span>
                    <button type="button" className="weight-hint" onClick={() => setForm({...form, weight: "0.5"})}>0.5 kg</button>
                    <button type="button" className="weight-hint" onClick={() => setForm({...form, weight: "1"})}>1 kg</button>
                    <button type="button" className="weight-hint" onClick={() => setForm({...form, weight: "2"})}>2 kg</button>
                    <button type="button" className="weight-hint" onClick={() => setForm({...form, weight: "5"})}>5 kg</button>
                    <button type="button" className="weight-hint" onClick={() => setForm({...form, weight: "10"})}>10 kg</button>
                  </div>
                </div>

                {/* Image Upload - Mandatory 5 Images */}
                <div className="form-section">
                  <label className="input-label">
                    <Camera size={16} />
                    Upload E-Waste Images *
                    <span className={`label-counter ${getUploadedCount() === 5 ? 'complete' : ''}`}>
                      {getUploadedCount()}/5 uploaded
                    </span>
                  </label>
                  
                  {/* Instructions Box */}
                  <div className="image-instructions">
                    <div className="instruction-icon">
                      <ImagePlus size={20} />
                    </div>
                    <div className="instruction-content">
                      <strong>Upload 5 images from different angles</strong>
                      <p>Please capture clear photos of your e-waste from Front, Back, Left Side, Right Side, and Top view for accurate assessment.</p>
                    </div>
                  </div>
                  
                  {/* 5 Image Slots */}
                  <div className="image-slots-grid">
                    {imageSideLabels.map((side, index) => (
                      <div key={index} className="image-slot">
                        <input
                          type="file"
                          accept="image/*"
                          id={`image-slot-${index}`}
                          onChange={(e) => handleImageUpload(e, index)}
                          style={{ display: 'none' }}
                        />
                        
                        {images[index] ? (
                          <div className="image-slot-filled">
                            <img src={images[index].preview} alt={side.label} />
                            <div className="image-slot-overlay">
                              <button 
                                type="button"
                                className="slot-action-btn view"
                                onClick={() => setPreviewImage(images[index].preview)}
                              >
                                <ZoomIn size={14} />
                              </button>
                              <button 
                                type="button"
                                className="slot-action-btn delete"
                                onClick={() => removeImage(index)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="image-slot-label filled">
                              <CheckCircle size={12} />
                              {side.label}
                            </div>
                          </div>
                        ) : (
                          <label 
                            htmlFor={`image-slot-${index}`}
                            className="image-slot-empty"
                          >
                            <div className="slot-icon">{side.icon}</div>
                            <span className="slot-label">{side.label}</span>
                            <div className="slot-add">
                              <Plus size={16} />
                              Add Photo
                            </div>
                          </label>
                        )}
                      </div>
                    ))}
                  </div>

                  {(touched.images || errors.images) && errors.images && (
                    <div className="error-message">
                      <AlertCircle size={14} />
                      {errors.images}
                    </div>
                  )}

                  {/* Image Tips */}
                  <div className="image-tips">
                    <div className="image-tip">
                      <CheckCircle size={14} />
                      <span>Ensure good lighting</span>
                    </div>
                    <div className="image-tip">
                      <CheckCircle size={14} />
                      <span>Show any visible damage</span>
                    </div>
                    <div className="image-tip">
                      <CheckCircle size={14} />
                      <span>Max 5MB per image</span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="form-section">
                  <label className="input-label">
                    <FileText size={16} />
                    Additional Description (Optional)
                  </label>
                  <textarea
                    name="description"
                    className="input-field textarea"
                    placeholder="Any additional details about the e-waste items (brand, model, condition, etc.)..."
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>

                <button 
                  className="next-btn"
                  onClick={() => {
                    setTouched({ 
                      wasteType: true, 
                      weight: true, 
                      customWasteType: true,
                      images: true 
                    });
                    if (validateStep1()) {
                      setCurrentStep(2);
                    }
                  }}
                >
                  Continue to Location
                  <ChevronRight size={18} />
                </button>
              </div>
            )}

            {/* Step 2: Location */}
            {currentStep === 2 && (
              <div className="form-step animate-fade-in">
                <div className="form-section">
                  <label className="input-label">
                    <MapPin size={16} />
                    Pickup Address *
                  </label>
                  <textarea
                    name="fullAddress"
                    className={`input-field textarea ${touched.fullAddress && errors.fullAddress ? 'error' : ''}`}
                    placeholder="Enter complete address with landmark (e.g., House No, Street, Area, City)"
                    value={form.fullAddress}
                    onChange={handleChange}
                    onBlur={() => handleBlur("fullAddress")}
                    rows={3}
                  />
                  {touched.fullAddress && errors.fullAddress && (
                    <div className="error-message">
                      <AlertCircle size={14} />
                      {errors.fullAddress}
                    </div>
                  )}
                </div>

                <div className="form-section">
                  <label className="input-label">
                    <MapPin size={16} />
                    Pincode *
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    className={`input-field ${touched.pincode && errors.pincode ? 'error' : ''}`}
                    placeholder="Enter 6-digit pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    onBlur={() => handleBlur("pincode")}
                    maxLength="6"
                  />
                  {touched.pincode && errors.pincode && (
                    <div className="error-message">
                      <AlertCircle size={14} />
                      {errors.pincode}
                    </div>
                  )}
                </div>

                <div className="step-buttons">
                  <button className="back-step-btn" onClick={() => setCurrentStep(1)}>
                    <ArrowLeft size={18} />
                    Back
                  </button>
                  <button 
                    className="next-btn"
                    onClick={() => {
                      setTouched({ ...touched, fullAddress: true, pincode: true });
                      if (validateStep2()) {
                        setCurrentStep(3);
                      }
                    }}
                  >
                    Continue to Schedule
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Schedule */}
            {currentStep === 3 && (
              <div className="form-step animate-fade-in">
                <div className="form-section">
                  <label className="input-label">
                    <Clock size={16} />
                    Preferred Date (Optional)
                  </label>
                  <input
                    type="date"
                    name="preferredDate"
                    className="input-field"
                    value={form.preferredDate}
                    onChange={handleChange}
                    min={getMinDate()}
                    max={getMaxDate()}
                  />
                  <p className="input-hint">Leave empty for earliest available slot</p>
                </div>

                <div className="form-section">
                  <label className="input-label">
                    <Clock size={16} />
                    Preferred Time Slot (Optional)
                  </label>
                  <div className="time-slots-grid">
                    {timeSlots.map((slot) => (
                      <div
                        key={slot.value}
                        className={`time-slot-card ${form.preferredTime === slot.value ? 'selected' : ''}`}
                        onClick={() => setForm({ ...form, preferredTime: slot.value })}
                      >
                        <span className="time-slot-icon">{slot.icon}</span>
                        <span className="time-slot-label">{slot.label}</span>
                        {form.preferredTime === slot.value && (
                          <CheckCircle size={16} className="time-slot-check" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary */}
                <div className="summary-card">
                  <h3 className="summary-title">
                    <FileText size={18} />
                    Request Summary
                  </h3>
                  <div className="summary-items">
                    <div className="summary-item">
                      <span className="summary-label">Waste Type</span>
                      <span className="summary-value">
                        {form.wasteType === "Other" ? form.customWasteType : form.wasteType}
                      </span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Weight</span>
                      <span className="summary-value">{form.weight} kg</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Address</span>
                      <span className="summary-value address">{form.fullAddress}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Pincode</span>
                      <span className="summary-value">{form.pincode}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Images</span>
                      <span className="summary-value success">
                        <CheckCircle size={14} />
                        {getUploadedCount()} images uploaded
                      </span>
                    </div>
                    {form.preferredDate && (
                      <div className="summary-item">
                        <span className="summary-label">Preferred Date</span>
                        <span className="summary-value">
                          {new Date(form.preferredDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    )}
                    {form.preferredTime && (
                      <div className="summary-item">
                        <span className="summary-label">Preferred Time</span>
                        <span className="summary-value">
                          {timeSlots.find(s => s.value === form.preferredTime)?.label}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Image Thumbnails in Summary */}
                  <div className="summary-images">
                    <span className="summary-label">Uploaded Images</span>
                    <div className="summary-image-grid">
                      {images.map((img, index) => (
                        img && (
                          <div key={index} className="summary-image-thumb" onClick={() => setPreviewImage(img.preview)}>
                            <img src={img.preview} alt={imageSideLabels[index].label} />
                            <span>{imageSideLabels[index].label}</span>
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                </div>

                <div className="step-buttons">
                  <button className="back-step-btn" onClick={() => setCurrentStep(2)}>
                    <ArrowLeft size={18} />
                    Back
                  </button>
                  <button 
                    className="submit-btn"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="loading-spinner"></span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        Submit Request
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Side - Info Panel */}
          <div className="info-panel">
            <div className="info-card eco-card">
              <div className="eco-icon-box">
                <Leaf size={28} />
              </div>
              <h3 className="eco-title">Make an Impact!</h3>
              <p className="eco-text">
                Every e-waste pickup helps reduce environmental pollution and conserves natural resources.
              </p>
            </div>

            <div className="info-card">
              <h3 className="info-card-title">
                <Sparkles size={18} />
                How it Works
              </h3>
              <div className="steps-list">
                <div className="step-item">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <strong>Submit Request</strong>
                    <p>Fill in the e-waste details and upload photos</p>
                  </div>
                </div>
                <div className="step-item">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <strong>Get Confirmation</strong>
                    <p>Receive pickup schedule confirmation</p>
                  </div>
                </div>
                <div className="step-item">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <strong>Doorstep Pickup</strong>
                    <p>Our team collects from your location</p>
                  </div>
                </div>
                <div className="step-item">
                  <div className="step-number">4</div>
                  <div className="step-content">
                    <strong>Safe Recycling</strong>
                    <p>E-waste is recycled responsibly</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Image Upload Guide */}
            <div className="info-card image-guide-card">
              <h3 className="info-card-title">
                <Camera size={18} />
                Photo Guide
              </h3>
              <div className="photo-guide-list">
                <div className="photo-guide-item">
                  <span className="guide-icon">📷</span>
                  <div>
                    <strong>Front View</strong>
                    <p>Show display/main side</p>
                  </div>
                </div>
                <div className="photo-guide-item">
                  <span className="guide-icon">🔄</span>
                  <div>
                    <strong>Back View</strong>
                    <p>Show labels/ports</p>
                  </div>
                </div>
                <div className="photo-guide-item">
                  <span className="guide-icon">⬅️➡️</span>
                  <div>
                    <strong>Side Views</strong>
                    <p>Show thickness/damage</p>
                  </div>
                </div>
                <div className="photo-guide-item">
                  <span className="guide-icon">⬆️</span>
                  <div>
                    <strong>Top/Extra</strong>
                    <p>Additional angle</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="info-card tips-card">
              <h3 className="info-card-title">
                <Info size={18} />
                Tips for Pickup
              </h3>
              <ul className="tips-list">
                <li>Ensure items are accessible and ready for collection</li>
                <li>Remove any personal data from devices</li>
                <li>Keep original batteries with devices if possible</li>
                <li>Someone should be available at the address</li>
              </ul>
            </div>

            <div className="service-badges">
              <div className="service-badge">
                <Truck size={16} />
                Free Pickup
              </div>
              <div className="service-badge">
                <Shield size={16} />
                Safe Disposal
              </div>
              <div className="service-badge">
                <Leaf size={16} />
                Eco-Friendly
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="preview-modal" onClick={() => setPreviewImage(null)}>
          <div className="preview-modal-content" onClick={e => e.stopPropagation()}>
            <button className="preview-close" onClick={() => setPreviewImage(null)}>
              <X size={20} />
            </button>
            <img src={previewImage} alt="Preview" />
          </div>
        </div>
      )}
    </>
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

  * {
    font-family: 'Plus Jakarta Sans', sans-serif;
    box-sizing: border-box;
  }

  .pickup-container {
    min-height: 100vh;
    background: #f8fafc;
    padding: 32px 24px;
  }

  .pickup-content {
    max-width: 1200px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr 380px;
    gap: 32px;
    align-items: start;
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

  /* Form Section */
  .pickup-form-section {
    background: white;
    border-radius: 24px;
    padding: 32px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.04);
  }

  /* Header */
  .pickup-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 28px;
    padding-bottom: 24px;
    border-bottom: 1px solid #f1f5f9;
  }

  .pickup-icon-box {
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
  }

  .pickup-title {
    font-size: 1.5rem;
    font-weight: 800;
    color: #0f172a;
    margin-bottom: 4px;
  }

  .pickup-subtitle {
    color: #64748b;
    font-size: 0.9375rem;
  }

  /* Progress Steps */
  .progress-steps {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 32px;
    padding: 16px;
    background: #f8fafc;
    border-radius: 16px;
  }

  .step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .step-circle {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 0.875rem;
    background: #e2e8f0;
    color: #94a3b8;
    transition: all 0.3s;
  }

  .step.active .step-circle {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  }

  .step.completed .step-circle {
    background: #10b981;
    color: white;
  }

  .step-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #94a3b8;
  }

  .step.active .step-label {
    color: #10b981;
  }

  .step-line {
    width: 60px;
    height: 3px;
    background: #e2e8f0;
    margin: 0 12px;
    margin-bottom: 24px;
    border-radius: 2px;
  }

  /* Form Sections */
  .form-step {
    animation: fadeIn 0.3s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateX(10px); }
    to { opacity: 1; transform: translateX(0); }
  }

  .form-section {
    margin-bottom: 28px;
  }

  .input-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.875rem;
    font-weight: 600;
    color: #374151;
    margin-bottom: 12px;
  }

  .label-counter {
    margin-left: auto;
    font-weight: 600;
    color: #f59e0b;
    font-size: 0.8125rem;
    background: #fef3c7;
    padding: 4px 10px;
    border-radius: 12px;
  }

  .label-counter.complete {
    color: #059669;
    background: #d1fae5;
  }

  /* Waste Type Grid */
  .waste-type-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
  }

  .waste-type-card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 16px 8px;
    border: 2px solid #e2e8f0;
    border-radius: 14px;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
  }

  .waste-type-card:hover {
    border-color: #10b981;
    background: #f0fdf4;
  }

  .waste-type-card.selected {
    border-color: #10b981;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  }

  .waste-type-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .waste-type-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #475569;
    text-align: center;
    line-height: 1.3;
  }

  .waste-type-check {
    position: absolute;
    top: 6px;
    right: 6px;
    color: #10b981;
  }

  /* Input Fields */
  .input-field {
    width: 100%;
    padding: 14px 16px;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 0.9375rem;
    transition: all 0.2s;
    outline: none;
    background: white;
  }

  .input-field:focus {
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }

  .input-field.error {
    border-color: #ef4444;
  }

  .input-field.textarea {
    resize: vertical;
    min-height: 100px;
  }

  .input-hint {
    font-size: 0.8125rem;
    color: #94a3b8;
    margin-top: 6px;
  }

  /* Weight Input - Fixed */
  .weight-input-container {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .weight-btn {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    border: 2px solid #e2e8f0;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    color: #64748b;
    flex-shrink: 0;
  }

  .weight-btn:hover:not(:disabled) {
    border-color: #10b981;
    background: #f0fdf4;
    color: #10b981;
  }

  .weight-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .weight-btn.increment:hover:not(:disabled) {
    border-color: #10b981;
    background: #10b981;
    color: white;
  }

  .weight-btn.decrement:hover:not(:disabled) {
    border-color: #f59e0b;
    background: #f59e0b;
    color: white;
  }

  .weight-input-wrapper {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
  }

  .weight-input {
    width: 100%;
    padding: 14px 50px 14px 16px;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 1.25rem;
    font-weight: 700;
    text-align: center;
    transition: all 0.2s;
    outline: none;
    background: white;
    -moz-appearance: textfield;
  }

  .weight-input::-webkit-outer-spin-button,
  .weight-input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  .weight-input:focus {
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }

  .weight-input.error {
    border-color: #ef4444;
  }

  .weight-unit {
    position: absolute;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    color: #10b981;
    font-weight: 700;
    font-size: 1rem;
    background: #d1fae5;
    padding: 4px 10px;
    border-radius: 6px;
  }

  /* Weight Hints */
  .weight-hints {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    flex-wrap: wrap;
  }

  .weight-hints-label {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .weight-hint {
    padding: 6px 14px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    font-size: 0.8125rem;
    font-weight: 600;
    color: #64748b;
    cursor: pointer;
    transition: all 0.2s;
  }

  .weight-hint:hover {
    background: #10b981;
    color: white;
    border-color: #10b981;
  }

  /* Error Message */
  .error-message {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #ef4444;
    font-size: 0.8125rem;
    margin-top: 8px;
    padding: 8px 12px;
    background: #fef2f2;
    border-radius: 8px;
  }

  /* Image Instructions */
  .image-instructions {
    display: flex;
    gap: 14px;
    padding: 16px;
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    border: 1px solid #93c5fd;
    border-radius: 14px;
    margin-bottom: 16px;
  }

  .instruction-icon {
    width: 44px;
    height: 44px;
    background: #3b82f6;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    flex-shrink: 0;
  }

  .instruction-content strong {
    display: block;
    color: #1e40af;
    font-size: 0.9375rem;
    margin-bottom: 4px;
  }

  .instruction-content p {
    color: #3b82f6;
    font-size: 0.8125rem;
    line-height: 1.5;
    margin: 0;
  }

  /* Image Slots Grid */
  .image-slots-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 12px;
  }

  .image-slot {
    aspect-ratio: 1;
    border-radius: 14px;
    overflow: hidden;
  }

  .image-slot-empty {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: #f8fafc;
    border: 2px dashed #d1d5db;
    border-radius: 14px;
    cursor: pointer;
    transition: all 0.2s;
    padding: 12px;
  }

  .image-slot-empty:hover {
    border-color: #10b981;
    background: #f0fdf4;
  }

  .slot-icon {
    font-size: 1.5rem;
  }

  .slot-label {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #64748b;
    text-align: center;
  }

  .slot-add {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #10b981;
    margin-top: 4px;
  }

  .image-slot-filled {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 14px;
    overflow: hidden;
    border: 2px solid #10b981;
  }

  .image-slot-filled img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .image-slot-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.2s;
  }

  .image-slot-filled:hover .image-slot-overlay {
    opacity: 1;
  }

  .slot-action-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
  }

  .slot-action-btn.view {
    background: white;
    color: #374151;
  }

  .slot-action-btn.view:hover {
    background: #f1f5f9;
  }

  .slot-action-btn.delete {
    background: #ef4444;
    color: white;
  }

  .slot-action-btn.delete:hover {
    background: #dc2626;
  }

  .image-slot-label {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 6px;
    background: linear-gradient(transparent, rgba(0,0,0,0.7));
    color: white;
    font-size: 0.625rem;
    font-weight: 600;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }

  .image-slot-label.filled {
    background: #10b981;
  }

  /* Image Tips */
  .image-tips {
    display: flex;
    gap: 16px;
    margin-top: 14px;
    flex-wrap: wrap;
  }

  .image-tip {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.75rem;
    color: #64748b;
  }

  .image-tip svg {
    color: #10b981;
  }

  /* Time Slots */
  .time-slots-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }

  .time-slot-card {
    padding: 16px;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
  }

  .time-slot-card:hover {
    border-color: #10b981;
  }

  .time-slot-card.selected {
    border-color: #10b981;
    background: #f0fdf4;
  }

  .time-slot-icon {
    font-size: 1.5rem;
    display: block;
    margin-bottom: 8px;
  }

  .time-slot-label {
    font-size: 0.8125rem;
    font-weight: 500;
    color: #475569;
  }

  .time-slot-check {
    position: absolute;
    top: 8px;
    right: 8px;
    color: #10b981;
  }

  /* Summary Card */
  .summary-card {
    background: #f8fafc;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 24px;
    border: 1px solid #e2e8f0;
  }

  .summary-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.9375rem;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e2e8f0;
  }

  .summary-items {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .summary-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
  }

  .summary-label {
    font-size: 0.8125rem;
    color: #64748b;
    flex-shrink: 0;
  }

  .summary-value {
    font-size: 0.875rem;
    font-weight: 600;
    color: #0f172a;
    text-align: right;
    word-break: break-word;
  }

  .summary-value.address {
    max-width: 250px;
  }

  .summary-value.success {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #059669;
  }

  /* Summary Images */
  .summary-images {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
  }

  .summary-images .summary-label {
    display: block;
    margin-bottom: 10px;
  }

  .summary-image-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
  }

  .summary-image-thumb {
    aspect-ratio: 1;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    position: relative;
    border: 2px solid #e2e8f0;
    transition: all 0.2s;
  }

  .summary-image-thumb:hover {
    border-color: #10b981;
    transform: scale(1.05);
  }

  .summary-image-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .summary-image-thumb span {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 4px;
    background: rgba(0,0,0,0.7);
    color: white;
    font-size: 0.5625rem;
    text-align: center;
    font-weight: 500;
  }

  /* Buttons */
  .step-buttons {
    display: flex;
    gap: 12px;
  }

  .back-step-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 24px;
    background: #f1f5f9;
    color: #475569;
    border: none;
    border-radius: 12px;
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .back-step-btn:hover {
    background: #e2e8f0;
  }

  .next-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 24px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
  }

  .next-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4);
  }

  .submit-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 24px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
  }

  .submit-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4);
  }

  .submit-btn:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
  }

  .loading-spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* Info Panel */
  .info-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
    position: sticky;
    top: 100px;
  }

  .info-card {
    background: white;
    border-radius: 20px;
    padding: 24px;
    border: 1px solid #e2e8f0;
  }

  .eco-card {
    background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
    border: none;
    text-align: center;
    position: relative;
    overflow: hidden;
  }

  .eco-card::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -20%;
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%);
    border-radius: 50%;
  }

  .eco-icon-box {
    width: 64px;
    height: 64px;
    margin: 0 auto 16px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    position: relative;
    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
  }

  .eco-title {
    font-size: 1.125rem;
    font-weight: 700;
    color: white;
    margin-bottom: 8px;
    position: relative;
  }

  .eco-text {
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.875rem;
    line-height: 1.6;
    position: relative;
  }

  .info-card-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.9375rem;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 16px;
  }

  /* Steps List */
  .steps-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .step-item {
    display: flex;
    gap: 14px;
  }

  .step-number {
    width: 28px;
    height: 28px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 0.75rem;
    font-weight: 700;
    flex-shrink: 0;
  }

  .step-content strong {
    display: block;
    font-size: 0.875rem;
    color: #0f172a;
    margin-bottom: 2px;
  }

  .step-content p {
    font-size: 0.8125rem;
    color: #64748b;
    margin: 0;
  }

  /* Photo Guide Card */
  .image-guide-card {
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    border-color: #86efac;
  }

  .image-guide-card .info-card-title {
    color: #166534;
  }

  .photo-guide-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .photo-guide-item {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .guide-icon {
    font-size: 1.25rem;
    width: 36px;
    height: 36px;
    background: white;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .photo-guide-item strong {
    display: block;
    font-size: 0.8125rem;
    color: #166534;
  }

  .photo-guide-item p {
    font-size: 0.75rem;
    color: #22c55e;
    margin: 0;
  }

  /* Tips Card */
  .tips-card {
    background: linear-gradient(135deg, #fefce8 0%, #fef9c3 100%);
    border-color: #fde047;
  }

  .tips-card .info-card-title {
    color: #854d0e;
  }

  .tips-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .tips-list li {
    position: relative;
    padding-left: 20px;
    font-size: 0.8125rem;
    color: #a16207;
    line-height: 1.6;
    margin-bottom: 10px;
  }

  .tips-list li::before {
    content: '•';
    position: absolute;
    left: 0;
    color: #ca8a04;
    font-weight: bold;
  }

  .tips-list li:last-child {
    margin-bottom: 0;
  }

  /* Service Badges */
  .service-badges {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .service-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 16px;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 24px;
    font-size: 0.8125rem;
    font-weight: 600;
    color: #475569;
    flex: 1;
    justify-content: center;
    min-width: fit-content;
  }

  /* Preview Modal */
  .preview-modal {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 24px;
  }

  .preview-modal-content {
    position: relative;
    max-width: 90%;
    max-height: 90%;
  }

  .preview-modal-content img {
    max-width: 100%;
    max-height: 80vh;
    border-radius: 16px;
  }

  .preview-close {
    position: absolute;
    top: -48px;
    right: 0;
    background: white;
    border: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #374151;
    transition: all 0.2s;
  }

  .preview-close:hover {
    background: #f1f5f9;
  }

  /* Success Card */
  .success-card {
    max-width: 500px;
    margin: 0 auto;
    background: white;
    border-radius: 24px;
    padding: 48px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  }

  .success-icon-box {
    width: 80px;
    height: 80px;
    margin: 0 auto 24px;
    background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #059669;
    animation: successPop 0.5s ease;
  }

  @keyframes successPop {
    0% { transform: scale(0); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }

  .success-title {
    font-size: 1.5rem;
    font-weight: 800;
    color: #0f172a;
    margin-bottom: 12px;
  }

  .success-text {
    color: #64748b;
    font-size: 0.9375rem;
    line-height: 1.6;
    margin-bottom: 24px;
  }

  .success-info {
    background: #f8fafc;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 24px;
  }

  .success-info-item {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #475569;
    font-size: 0.875rem;
    padding: 8px 0;
  }

  .success-info-item svg {
    color: #10b981;
  }

  .success-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 14px 28px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
  }

  .success-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4);
  }

  /* Responsive */
  @media (max-width: 1024px) {
    .pickup-content {
      grid-template-columns: 1fr;
    }

    .info-panel {
      position: static;
      flex-direction: row;
      flex-wrap: wrap;
    }

    .info-panel > * {
      flex: 1;
      min-width: 280px;
    }
  }

  @media (max-width: 768px) {
    .pickup-container {
      padding: 16px;
    }

    .pickup-form-section {
      padding: 24px;
    }

    .waste-type-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .image-slots-grid {
      grid-template-columns: repeat(3, 1fr);
    }

    .summary-image-grid {
      grid-template-columns: repeat(3, 1fr);
    }

    .time-slots-grid {
      grid-template-columns: 1fr;
    }

    .progress-steps {
      padding: 12px;
    }

    .step-line {
      width: 30px;
    }

    .step-label {
      font-size: 0.625rem;
    }

    .info-panel {
      flex-direction: column;
    }

    .info-panel > * {
      min-width: auto;
    }

    .step-buttons {
      flex-direction: column;
    }

    .back-step-btn {
      order: 2;
    }

    .weight-input-container {
      gap: 8px;
    }

    .weight-btn {
      width: 44px;
      height: 44px;
    }
  }

  @media (max-width: 480px) {
    .waste-type-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .image-slots-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .image-slots-grid .image-slot:last-child {
      grid-column: span 2;
    }

    .pickup-header {
      flex-direction: column;
      text-align: center;
    }

    .service-badges {
      flex-direction: column;
    }

    .service-badge {
      justify-content: flex-start;
    }

    .image-instructions {
      flex-direction: column;
      text-align: center;
    }

    .image-tips {
      flex-direction: column;
      gap: 8px;
    }
  }

  .animate-fade-in {
    animation: fadeIn 0.3s ease forwards;
  }
`;