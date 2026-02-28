import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  IconButton,
  Skeleton,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Tooltip,
  Avatar,
  Divider,
  Paper,
  Fade,
  LinearProgress,
  useTheme,
  alpha,
  Stack,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  LocalShipping as TruckIcon,
  Refresh as RefreshIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  PlayArrow as StartIcon,
  Assignment as TaskIcon,
  NavigationOutlined as NavigateIcon,
  AccessTime as TimeIcon,
  CalendarToday as CalendarIcon,
  Inbox as EmptyIcon,
  RecyclingOutlined as RecycleIcon,
  Close as CloseIcon,
  PhotoLibrary as PhotoIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from "@mui/icons-material";
import { apiFetch } from "../config/api";

// Base URL for images
const IMAGE_BASE_URL = "http://localhost:8080/uploads";

// Status configuration with success theme
const STATUS_CONFIG = {
  ASSIGNED: {
    color: "warning",
    bgColor: "#fff3e0",
    textColor: "#e65100",
    label: "Assigned",
    icon: <TaskIcon fontSize="small" />,
  },
  IN_PROGRESS: {
    color: "info",
    bgColor: "#e8f5e9",
    textColor: "#2e7d32",
    label: "In Progress",
    icon: <TruckIcon fontSize="small" />,
  },
};

// Waste type icons and colors
const WASTE_TYPE_CONFIG = {
  RECYCLABLE: { color: "#4caf50", icon: "♻️" },
  ORGANIC: { color: "#8bc34a", icon: "🌿" },
  HAZARDOUS: { color: "#f44336", icon: "⚠️" },
  ELECTRONIC: { color: "#2196f3", icon: "🔌" },
  GENERAL: { color: "#9e9e9e", icon: "🗑️" },
  default: { color: "#66bb6a", icon: "📦" },
};

// Stat Card Component
const StatCard = ({ icon, label, value, color, bgColor }) => {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        background: `linear-gradient(135deg, ${bgColor} 0%, ${alpha(bgColor, 0.5)} 100%)`,
        border: `1px solid ${alpha(color, 0.2)}`,
        display: "flex",
        alignItems: "center",
        gap: 2,
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: `0 8px 25px ${alpha(color, 0.15)}`,
        },
      }}
    >
      <Avatar
        sx={{
          bgcolor: alpha(color, 0.15),
          color: color,
          width: 48,
          height: 48,
        }}
      >
        {icon}
      </Avatar>
      <Box>
        <Typography variant="h4" fontWeight={700} color={color}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Box>
    </Paper>
  );
};

// Image Gallery Dialog Component
const ImageGalleryDialog = ({ open, onClose, images, initialIndex = 0 }) => {
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  // Reset index when dialog opens with new initialIndex
  useEffect(() => {
    if (open) {
      setCurrentIndex(initialIndex);
    }
  }, [open, initialIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!open) return;
      if (e.key === "ArrowLeft") {
        handlePrevious();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, currentIndex, images.length]);

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  if (!images || images.length === 0) return null;

  const currentImage = images[currentIndex];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          bgcolor: "rgba(0, 0, 0, 0.95)",
          backgroundImage: "none",
        },
      }}
    >
      <DialogContent
        sx={{
          p: 0,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: { xs: 300, sm: 400, md: 500 },
          overflow: "hidden",
        }}
      >
        {/* Close Button */}
        <IconButton
          onClick={onClose}
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 10,
            bgcolor: "rgba(255, 255, 255, 0.1)",
            color: "white",
            "&:hover": {
              bgcolor: "rgba(255, 255, 255, 0.2)",
            },
          }}
        >
          <CloseIcon />
        </IconButton>

        {/* Image Label & Counter */}
        <Box
          sx={{
            position: "absolute",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            bgcolor: "rgba(0, 0, 0, 0.6)",
            color: "white",
            px: 2,
            py: 0.5,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <PhotoIcon sx={{ fontSize: 18, color: theme.palette.success.light }} />
          <Typography variant="body2" fontWeight={600}>
            {currentImage?.label} View
          </Typography>
          <Divider orientation="vertical" flexItem sx={{ bgcolor: "rgba(255,255,255,0.3)", mx: 0.5 }} />
          <Typography variant="body2" fontWeight={600}>
            {currentIndex + 1} / {images.length}
          </Typography>
        </Box>

        {/* Previous Button */}
        {images.length > 1 && (
          <IconButton
            onClick={handlePrevious}
            sx={{
              position: "absolute",
              left: { xs: 8, sm: 16 },
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 10,
              bgcolor: alpha(theme.palette.success.main, 0.2),
              color: "white",
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              "&:hover": {
                bgcolor: alpha(theme.palette.success.main, 0.4),
              },
            }}
          >
            <ChevronLeftIcon fontSize="large" />
          </IconButton>
        )}

        {/* Main Image */}
        <Box
          component="img"
          src={currentImage?.url}
          alt={currentImage?.label}
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/400x300?text=Image+Not+Found";
          }}
          sx={{
            maxWidth: "100%",
            maxHeight: { xs: "60vh", md: "70vh" },
            objectFit: "contain",
            display: "block",
            mx: "auto",
            mt: 6,
            mb: images.length > 1 ? 10 : 2,
          }}
        />

        {/* Next Button */}
        {images.length > 1 && (
          <IconButton
            onClick={handleNext}
            sx={{
              position: "absolute",
              right: { xs: 8, sm: 16 },
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 10,
              bgcolor: alpha(theme.palette.success.main, 0.2),
              color: "white",
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              "&:hover": {
                bgcolor: alpha(theme.palette.success.main, 0.4),
              },
            }}
          >
            <ChevronRightIcon fontSize="large" />
          </IconButton>
        )}

        {/* Thumbnail Navigation */}
        {images.length > 1 && (
          <Stack
            direction="row"
            spacing={1}
            sx={{
              position: "absolute",
              bottom: 16,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
              p: 1.5,
              bgcolor: "rgba(0, 0, 0, 0.7)",
              borderRadius: 2,
              maxWidth: "90%",
              overflowX: "auto",
              "&::-webkit-scrollbar": { height: 4 },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: alpha(theme.palette.success.main, 0.5),
                borderRadius: 2,
              },
            }}
          >
            {images.map((img, idx) => (
              <Tooltip title={img.label} key={idx}>
                <Box
                  onClick={() => setCurrentIndex(idx)}
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: 1.5,
                    overflow: "hidden",
                    cursor: "pointer",
                    border: "2px solid",
                    borderColor: idx === currentIndex ? theme.palette.success.main : "transparent",
                    opacity: idx === currentIndex ? 1 : 0.6,
                    transition: "all 0.2s",
                    flexShrink: 0,
                    "&:hover": {
                      opacity: 1,
                      borderColor: idx === currentIndex 
                        ? theme.palette.success.main 
                        : alpha(theme.palette.success.main, 0.5),
                    },
                  }}
                >
                  <Box
                    component="img"
                    src={img.url}
                    alt={img.label}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/60?text=X";
                    }}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </Box>
              </Tooltip>
            ))}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
};

// Task Card Component
const TaskCard = ({ task, onStart, onComplete, loading, onImageClick }) => {
  const theme = useTheme();
  const statusConfig = STATUS_CONFIG[task.status] || STATUS_CONFIG.ASSIGNED;
  const wasteConfig =
    WASTE_TYPE_CONFIG[task.wasteType] || WASTE_TYPE_CONFIG.default;

  const getTaskIdDisplay = (id) => {
    if (!id) return "000000";
    const idStr = String(id);
    return idStr.length > 6 ? idStr.slice(-6).toUpperCase() : idStr.toUpperCase();
  };

  const handleCall = (phone) => {
    if (phone) window.location.href = `tel:${phone}`;
  };

  const handleNavigate = (address) => {
    const encodedAddress = encodeURIComponent(address);
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`,
      "_blank"
    );
  };

  // Build images array from task fields
  const imageFields = [
    { key: "frontImage", label: "Front" },
    { key: "backImage", label: "Back" },
    { key: "leftImage", label: "Left" },
    { key: "rightImage", label: "Right" },
    { key: "topImage", label: "Top" },
  ];

  const images = imageFields
    .filter((img) => task[img.key])
    .map((img) => ({
      url: `${IMAGE_BASE_URL}/${task[img.key]}`,
      label: img.label,
    }));

  return (
    <Fade in timeout={300}>
      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          overflow: "visible",
          position: "relative",
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: `0 12px 40px ${alpha(theme.palette.success.main, 0.15)}`,
            borderColor: alpha(theme.palette.success.main, 0.3),
          },
        }}
      >
        {/* Status indicator bar */}
        <Box
          sx={{
            height: 4,
            background:
              task.status === "IN_PROGRESS"
                ? `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.success.light})`
                : `linear-gradient(90deg, ${statusConfig.textColor}, ${alpha(statusConfig.textColor, 0.5)})`,
            borderRadius: "12px 12px 0 0",
          }}
        />

        <CardContent sx={{ p: 3 }}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Avatar
                sx={{
                  bgcolor: alpha(wasteConfig.color, 0.15),
                  width: 44,
                  height: 44,
                  fontSize: "1.3rem",
                }}
              >
                {wasteConfig.icon}
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  {task.wasteType?.replace(/_/g, " ") || "Waste Pickup"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Task #{getTaskIdDisplay(task.id)}
                </Typography>
              </Box>
            </Box>

            <Chip
              icon={statusConfig.icon}
              label={statusConfig.label}
              size="small"
              sx={{
                bgcolor: statusConfig.bgColor,
                color: statusConfig.textColor,
                fontWeight: 600,
                fontSize: "0.75rem",
                "& .MuiChip-icon": {
                  color: statusConfig.textColor,
                },
              }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Customer Info */}
          {task.customerName && (
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}
            >
              <PersonIcon sx={{ color: "text.secondary", fontSize: 20 }} />
              <Typography variant="body2" fontWeight={500}>
                {task.customerName}
              </Typography>
              {task.customerPhone && (
                <Tooltip title="Call customer">
                  <IconButton
                    size="small"
                    onClick={() => handleCall(task.customerPhone)}
                    sx={{
                      ml: "auto",
                      bgcolor: alpha(theme.palette.success.main, 0.1),
                      color: theme.palette.success.main,
                      "&:hover": {
                        bgcolor: alpha(theme.palette.success.main, 0.2),
                      },
                    }}
                  >
                    <PhoneIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          )}

          {/* Address */}
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 1.5,
              mb: 1.5,
            }}
          >
            <LocationIcon
              sx={{ color: "text.secondary", fontSize: 20, mt: 0.2 }}
            />
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ flex: 1 }}
            >
              {task.fullAddress}
            </Typography>
            <Tooltip title="Navigate">
              <IconButton
                size="small"
                onClick={() => handleNavigate(task.fullAddress)}
                sx={{
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  color: theme.palette.success.main,
                  "&:hover": {
                    bgcolor: alpha(theme.palette.success.main, 0.2),
                  },
                }}
              >
                <NavigateIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Task Images */}
          {images.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
                <PhotoIcon sx={{ color: "text.secondary", fontSize: 18 }} />
                <Typography variant="caption" color="text.secondary">
                  Waste Images ({images.length})
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  overflowX: "auto",
                  pb: 1,
                  "&::-webkit-scrollbar": { height: 4 },
                  "&::-webkit-scrollbar-track": {
                    bgcolor: alpha(theme.palette.grey[300], 0.3),
                    borderRadius: 2,
                  },
                  "&::-webkit-scrollbar-thumb": {
                    bgcolor: alpha(theme.palette.success.main, 0.3),
                    borderRadius: 2,
                    "&:hover": {
                      bgcolor: alpha(theme.palette.success.main, 0.5),
                    },
                  },
                }}
              >
                {images.map((img, idx) => (
                  <Tooltip title={`${img.label} View - Click to enlarge`} key={idx}>
                    <Box
                      component="img"
                      src={img.url}
                      alt={img.label}
                      onClick={() => onImageClick(images, idx)}
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: 1.5,
                        objectFit: "cover",
                        cursor: "pointer",
                        border: `2px solid ${alpha(theme.palette.success.main, 0.2)}`,
                        transition: "all 0.2s ease",
                        flexShrink: 0,
                        "&:hover": {
                          transform: "scale(1.08)",
                          borderColor: theme.palette.success.main,
                          boxShadow: `0 4px 12px ${alpha(theme.palette.success.main, 0.3)}`,
                        },
                      }}
                    />
                  </Tooltip>
                ))}
              </Box>
            </Box>
          )}

          {/* Schedule */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CalendarIcon sx={{ color: "text.secondary", fontSize: 18 }} />
              <Typography variant="body2" color="text.secondary">
                {new Date(task.scheduledDate).toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <TimeIcon sx={{ color: "text.secondary", fontSize: 18 }} />
              <Typography variant="body2" color="text.secondary">
                {task.scheduledTime}
              </Typography>
            </Box>
          </Box>

          {/* Estimated Weight/Quantity */}
          {task.estimatedWeight && (
            <Chip
              label={`Est. ${task.estimatedWeight} kg`}
              size="small"
              variant="outlined"
              sx={{
                mb: 2,
                borderColor: alpha(theme.palette.success.main, 0.3),
                color: theme.palette.success.dark,
              }}
            />
          )}

          {/* Actions */}
          <Box sx={{ display: "flex", gap: 1.5, mt: 2 }}>
            {task.status === "ASSIGNED" && (
              <Button
                variant="outlined"
                fullWidth
                startIcon={<StartIcon />}
                onClick={() => onStart(task.id)}
                disabled={loading}
                sx={{
                  borderRadius: 2,
                  py: 1.2,
                  fontWeight: 600,
                  borderWidth: 2,
                  borderColor: theme.palette.success.main,
                  color: theme.palette.success.main,
                  "&:hover": {
                    borderWidth: 2,
                    borderColor: theme.palette.success.dark,
                    bgcolor: alpha(theme.palette.success.main, 0.08),
                  },
                }}
              >
                Start Pickup
              </Button>
            )}

            <Button
              variant="contained"
              fullWidth
              startIcon={<CheckCircleIcon />}
              onClick={() => onComplete(task.id)}
              disabled={loading}
              sx={{
                borderRadius: 2,
                py: 1.2,
                fontWeight: 600,
                bgcolor: theme.palette.success.main,
                boxShadow: `0 4px 14px ${alpha(theme.palette.success.main, 0.4)}`,
                "&:hover": {
                  bgcolor: theme.palette.success.dark,
                  boxShadow: `0 6px 20px ${alpha(theme.palette.success.main, 0.5)}`,
                },
              }}
            >
              Complete
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Fade>
  );
};

// Empty State Component
const EmptyState = () => {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 8,
        px: 3,
        textAlign: "center",
        borderRadius: 4,
        border: `2px dashed ${alpha(theme.palette.success.main, 0.3)}`,
        bgcolor: alpha(theme.palette.success.main, 0.02),
      }}
    >
      <Avatar
        sx={{
          width: 100,
          height: 100,
          bgcolor: alpha(theme.palette.success.main, 0.1),
          mb: 3,
        }}
      >
        <RecycleIcon
          sx={{ fontSize: 50, color: theme.palette.success.main }}
        />
      </Avatar>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        No Active Pickups
      </Typography>
      <Typography
        variant="body1"
        color="text.secondary"
        sx={{ maxWidth: 400 }}
      >
        You don't have any assigned pickups at the moment. New tasks will
        appear here when assigned.
      </Typography>
      <Chip
        icon={<ScheduleIcon />}
        label="Waiting for assignments..."
        sx={{
          mt: 3,
          bgcolor: alpha(theme.palette.success.main, 0.1),
          color: theme.palette.success.dark,
        }}
      />
    </Paper>
  );
};

// Loading Skeleton
const LoadingSkeleton = () => (
  <Grid container spacing={3}>
    {[1, 2, 3].map((i) => (
      <Grid size={{ xs: 12, md: 6, lg: 4 }} key={i}>
        <Card sx={{ borderRadius: 3, p: 3 }}>
          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <Skeleton variant="circular" width={44} height={44} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="40%" />
            </Box>
          </Box>
          <Skeleton variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" width="70%" />
          <Box sx={{ display: "flex", gap: 1, my: 2 }}>
            {[1, 2, 3].map((j) => (
              <Skeleton key={j} variant="rounded" width={60} height={60} />
            ))}
          </Box>
          <Skeleton
            variant="rectangular"
            height={42}
            sx={{ mt: 2, borderRadius: 2 }}
          />
        </Card>
      </Grid>
    ))}
  </Grid>
);

// Main Component
export default function PickupPersonDashboard() {
  const theme = useTheme();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    taskId: null,
  });
  const [imageGallery, setImageGallery] = useState({
    open: false,
    images: [],
    initialIndex: 0,
  });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const loadTasks = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const data = await apiFetch("/pickup-person/tasks");
      const active = data.filter(
        (t) => t.status === "ASSIGNED" || t.status === "IN_PROGRESS"
      );
      setTasks(active);

      if (isRefresh) showSnackbar("Tasks refreshed successfully");
    } catch (err) {
      showSnackbar(err.message || "Failed to load tasks", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => loadTasks(false), 30000);
    return () => clearInterval(interval);
  }, [loadTasks]);

  const startPickup = async (id) => {
    try {
      setActionLoading(true);
      await apiFetch(`/pickup-person/tasks/${id}/start`, { method: "PUT" });
      showSnackbar("Pickup started! Drive safely 🚛");
      loadTasks();
    } catch (err) {
      showSnackbar(err.message || "Failed to start pickup", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteClick = (id) => {
    setConfirmDialog({ open: true, taskId: id });
  };

  const confirmComplete = async () => {
    const id = confirmDialog.taskId;
    setConfirmDialog({ open: false, taskId: null });

    try {
      setActionLoading(true);
      await apiFetch(`/pickup-person/tasks/${id}/complete`, { method: "PUT" });
      showSnackbar("Pickup completed successfully! 🎉", "success");
      loadTasks();
    } catch (err) {
      showSnackbar(err.message || "Failed to complete pickup", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleImageClick = (images, index) => {
    setImageGallery({
      open: true,
      images: images,
      initialIndex: index,
    });
  };

  const handleImageGalleryClose = () => {
    setImageGallery({
      open: false,
      images: [],
      initialIndex: 0,
    });
  };

  // Stats calculation
  const assignedCount = tasks.filter((t) => t.status === "ASSIGNED").length;
  const inProgressCount = tasks.filter((t) => t.status === "IN_PROGRESS").length;

  return (
    <Box sx={{ pb: 4 }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1.5} mb={0.5}>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.success.main, 0.1),
                color: theme.palette.success.main,
              }}
            >
              <TruckIcon />
            </Avatar>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Active Pickups
            </Typography>
          </Stack>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ ml: 7 }}
          >
            Manage and complete your assigned waste collection tasks
          </Typography>
        </Box>

        <Tooltip title="Refresh tasks">
          <span>
            <IconButton
              onClick={() => loadTasks(true)}
              disabled={refreshing}
              sx={{
                bgcolor: alpha(theme.palette.success.main, 0.1),
                color: theme.palette.success.main,
                "&:hover": {
                  bgcolor: alpha(theme.palette.success.main, 0.2),
                },
              }}
            >
              <RefreshIcon
                sx={{
                  animation: refreshing ? "spin 1s linear infinite" : "none",
                  "@keyframes spin": {
                    "0%": { transform: "rotate(0deg)" },
                    "100%": { transform: "rotate(360deg)" },
                  },
                }}
              />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* Stats Cards */}
      {!loading && tasks.length > 0 && (
        <Fade in timeout={500}>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                icon={<TaskIcon />}
                label="Total Active"
                value={tasks.length}
                color={theme.palette.success.main}
                bgColor={alpha(theme.palette.success.main, 0.1)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <StatCard
                icon={<ScheduleIcon />}
                label="Assigned"
                value={assignedCount}
                color="#ed6c02"
                bgColor="#fff3e0"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <StatCard
                icon={<TruckIcon />}
                label="In Progress"
                value={inProgressCount}
                color={theme.palette.success.dark}
                bgColor={alpha(theme.palette.success.main, 0.1)}
              />
            </Grid>
          </Grid>
        </Fade>
      )}

      {/* Loading Progress */}
      {(refreshing || actionLoading) && (
        <LinearProgress
          color="success"
          sx={{
            mb: 3,
            borderRadius: 1,
            height: 3,
          }}
        />
      )}

      {/* Content */}
      {loading ? (
        <LoadingSkeleton />
      ) : tasks.length === 0 ? (
        <EmptyState />
      ) : (
        <Grid container spacing={3}>
          {tasks.map((task) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={task.id}>
              <TaskCard
                task={task}
                onStart={startPickup}
                onComplete={handleCompleteClick}
                loading={actionLoading}
                onImageClick={handleImageClick}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Image Gallery Dialog */}
      <ImageGalleryDialog
        open={imageGallery.open}
        onClose={handleImageGalleryClose}
        images={imageGallery.images}
        initialIndex={imageGallery.initialIndex}
      />

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false, taskId: null })}
        PaperProps={{
          sx: { borderRadius: 3, p: 1 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.success.main, 0.1),
                width: 40,
                height: 40,
              }}
            >
              <CheckCircleIcon color="success" />
            </Avatar>
            <span>Confirm Pickup Completion</span>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to mark this pickup as completed? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={() => setConfirmDialog({ open: false, taskId: null })}
            color="inherit"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmComplete}
            variant="contained"
            startIcon={<CheckCircleIcon />}
            sx={{
              borderRadius: 2,
              bgcolor: theme.palette.success.main,
              "&:hover": {
                bgcolor: theme.palette.success.dark,
              },
            }}
          >
            Confirm Complete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 2, fontWeight: 500 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}