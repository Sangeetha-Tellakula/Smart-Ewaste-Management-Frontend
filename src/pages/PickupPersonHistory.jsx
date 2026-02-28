import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Skeleton,
  Alert,
  Paper,
  IconButton,
  Tooltip,
  Fade,
  Divider,
  Avatar,
  Stack,
  useTheme,
  alpha,
  Dialog,
  DialogContent,
} from "@mui/material";
import {
  Search as SearchIcon,
  CheckCircle as CheckCircleIcon,
  LocationOn as LocationIcon,
  CalendarMonth as CalendarIcon,
  Delete as WasteIcon,
  History as HistoryIcon,
  FilterList as FilterIcon,
  Recycling as RecyclingIcon,
  LocalShipping as TruckIcon,
  EmojiEvents as TrophyIcon,
  Refresh as RefreshIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { apiFetch } from "../config/api";

// Stats Card Component
const StatCard = ({ icon, value, label, color }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        background: `linear-gradient(135deg, ${alpha(color, 0.1)} 0%, ${alpha(color, 0.05)} 100%)`,
        border: `1px solid ${alpha(color, 0.2)}`,
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: `0 8px 25px ${alpha(color, 0.15)}`,
        },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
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
      </Stack>
    </Paper>
  );
};

// Empty State Component
const EmptyState = () => (
  <Fade in timeout={500}>
    <Box
      sx={{
        textAlign: "center",
        py: 8,
        px: 3,
      }}
    >
      <Box
        sx={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          bgcolor: "action.hover",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mx: "auto",
          mb: 3,
        }}
      >
        <HistoryIcon sx={{ fontSize: 60, color: "text.disabled" }} />
      </Box>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        No Completed Pickups Yet
      </Typography>
      <Typography variant="body2" color="text.disabled" maxWidth={300} mx="auto">
        Your completed pickup tasks will appear here once you finish your first assignment.
      </Typography>
    </Box>
  </Fade>
);

// Loading Skeleton Component
const LoadingSkeleton = () => (
  <Grid container spacing={3}>
    {[1, 2, 3, 4, 5, 6].map((item) => (
      <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={item}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Skeleton variant="text" width="60%" height={32} />
            <Skeleton variant="text" width="80%" sx={{ mt: 1 }} />
            <Skeleton variant="text" width="50%" />
            <Skeleton variant="rectangular" width={100} height={24} sx={{ mt: 2, borderRadius: 2 }} />
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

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

        {/* Image Counter */}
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
          }}
        >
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
              bgcolor: "rgba(255, 255, 255, 0.15)",
              color: "white",
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.25)",
              },
            }}
          >
            <ChevronLeftIcon fontSize="large" />
          </IconButton>
        )}

        {/* Main Image */}
        <Box
          component="img"
          src={`http://localhost:8080/uploads/${images[currentIndex]}`}
          alt={`Image ${currentIndex + 1}`}
          sx={{
            maxWidth: "100%",
            maxHeight: { xs: "70vh", md: "80vh" },
            objectFit: "contain",
            display: "block",
            mx: "auto",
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
              bgcolor: "rgba(255, 255, 255, 0.15)",
              color: "white",
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.25)",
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
              p: 1,
              bgcolor: "rgba(0, 0, 0, 0.6)",
              borderRadius: 2,
            }}
          >
            {images.map((img, idx) => (
              <Box
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 1,
                  overflow: "hidden",
                  cursor: "pointer",
                  border: "2px solid",
                  borderColor: idx === currentIndex ? "primary.main" : "transparent",
                  opacity: idx === currentIndex ? 1 : 0.6,
                  transition: "all 0.2s",
                  "&:hover": {
                    opacity: 1,
                  },
                }}
              >
                <Box
                  component="img"
                  src={`http://localhost:8080/uploads/${img}`}
                  alt={`Thumbnail ${idx + 1}`}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </Box>
            ))}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
};

// History Card Component
const HistoryCard = ({ task, index }) => {
  const theme = useTheme();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Convert image fields to array
  const images = [
    task.frontImage,
    task.backImage,
    task.leftImage,
    task.rightImage,
    task.topImage,
  ].filter(Boolean);

  const getWasteTypeColor = (type) => {
    const colors = {
      ORGANIC: "#4caf50",
      RECYCLABLE: "#2196f3",
      HAZARDOUS: "#f44336",
      GENERAL: "#9e9e9e",
      ELECTRONIC: "#ff9800",
    };
    return colors[type?.toUpperCase()] || theme.palette.primary.main;
  };

  const getWasteTypeIcon = (type) => {
    switch (type?.toUpperCase()) {
      case "RECYCLABLE":
        return <RecyclingIcon fontSize="small" />;
      case "ORGANIC":
        return <WasteIcon fontSize="small" />;
      default:
        return <WasteIcon fontSize="small" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  const getTaskIdDisplay = (id) => {
    if (!id) return "N/A";
    const idStr = String(id);
    return idStr.length > 6 ? idStr.slice(-6) : idStr;
  };

  const handleImageClick = (imageIndex) => {
    setSelectedImageIndex(imageIndex);
    setGalleryOpen(true);
  };

  const wasteColor = getWasteTypeColor(task.wasteType);

  return (
    <Fade in timeout={300 + index * 100}>
      <Card
        sx={{
          borderRadius: 3,
          height: "100%",
          transition: "all 0.3s ease",
          border: "1px solid",
          borderColor: "divider",
          overflow: "visible",
          position: "relative",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: `0 12px 40px ${alpha(theme.palette.common.black, 0.12)}`,
            borderColor: "primary.main",
          },
        }}
      >
        {/* Status Badge */}
        <Box
          sx={{
            position: "absolute",
            top: -8,
            right: 16,
            zIndex: 1,
          }}
        >
          <Chip
            icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
            label="Completed"
            size="small"
            sx={{
              bgcolor: "success.main",
              color: "white",
              fontWeight: 600,
              fontSize: "0.75rem",
              boxShadow: "0 2px 8px rgba(76, 175, 80, 0.4)",
              "& .MuiChip-icon": {
                color: "white",
              },
            }}
          />
        </Box>

        <CardContent sx={{ p: 3 }}>
          {/* Waste Type Header */}
          <Stack direction="row" alignItems="center" spacing={1.5} mb={2.5}>
            <Avatar
              sx={{
                bgcolor: alpha(wasteColor, 0.15),
                color: wasteColor,
                width: 40,
                height: 40,
              }}
            >
              {getWasteTypeIcon(task.wasteType)}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                {task.wasteType || "General Waste"}
              </Typography>
              <Typography variant="caption" color="text.disabled">
                ID: #{getTaskIdDisplay(task.id)}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 2 }} />

          {/* Details */}
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="flex-start" spacing={1.5}>
              <LocationIcon
                fontSize="small"
                sx={{ color: "text.secondary", mt: 0.3 }}
              />
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {task.fullAddress || "Address not available"}
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1.5}>
              <CalendarIcon fontSize="small" sx={{ color: "text.secondary" }} />
              <Typography variant="body2" color="text.secondary">
                {formatDate(task.scheduledDate)}
              </Typography>
            </Stack>

            {task.completedAt && (
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <CheckCircleIcon fontSize="small" sx={{ color: "success.main" }} />
                <Typography variant="body2" color="success.main">
                  Completed: {formatDate(task.completedAt)}
                </Typography>
              </Stack>
            )}
          </Stack>

          {/* Weight/Quantity Badge */}
          {task.weight && (
            <Box mt={2}>
              <Chip
                label={`${task.weight} kg`}
                size="small"
                variant="outlined"
                sx={{ borderRadius: 2 }}
              />
            </Box>
          )}

          {/* Image Thumbnails - Show ALL images */}
          {images.length > 0 && (
            <Box mt={2}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
                Photos ({images.length})
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {images.map((img, idx) => (
                  <Box
                    key={idx}
                    onClick={() => handleImageClick(idx)}
                    sx={{
                      position: "relative",
                      width: 52,
                      height: 52,
                      borderRadius: 1.5,
                      overflow: "hidden",
                      cursor: "pointer",
                      border: "2px solid",
                      borderColor: "divider",
                      transition: "all 0.2s",
                      "&:hover": {
                        transform: "scale(1.08)",
                        borderColor: "primary.main",
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={`http://localhost:8080/uploads/${img}`}
                      alt={`Pickup image ${idx + 1}`}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            </Box>
          )}
        </CardContent>

        {/* Image Gallery Dialog */}
        <ImageGalleryDialog
          open={galleryOpen}
          onClose={() => setGalleryOpen(false)}
          images={images}
          initialIndex={selectedImageIndex}
        />
      </Card>
    </Fade>
  );
};

// Main Component
export default function PickupPersonHistory() {
  const theme = useTheme();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterType, setFilterType] = useState("all");

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/pickup-person/tasks");
      setTasks(data.filter((t) => t.status === "COMPLETED"));
    } catch (err) {
      setError(err.message || "Failed to load pickup history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Get unique waste types for filter
  const wasteTypes = useMemo(() => {
    const types = [...new Set(tasks.map((t) => t.wasteType).filter(Boolean))];
    return types;
  }, [tasks]);

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (task) =>
          task.wasteType?.toLowerCase().includes(query) ||
          task.fullAddress?.toLowerCase().includes(query) ||
          String(task.id)?.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (filterType !== "all") {
      result = result.filter((task) => task.wasteType === filterType);
    }

    // Sort
    result.sort((a, b) => {
      const dateA = new Date(a.scheduledDate || 0);
      const dateB = new Date(b.scheduledDate || 0);
      return sortBy === "newest" ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [tasks, searchQuery, sortBy, filterType]);

  // Calculate stats
  const stats = useMemo(
    () => ({
      total: tasks.length,
      thisMonth: tasks.filter((t) => {
        const date = new Date(t.scheduledDate);
        const now = new Date();
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }).length,
      thisWeek: tasks.filter((t) => {
        const date = new Date(t.scheduledDate);
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return date >= weekAgo;
      }).length,
    }),
    [tasks]
  );

  return (
    <Box sx={{ pb: 4 }}>
      {/* Header Section */}
      <Box
        sx={{
          mb: 4,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1.5} mb={0.5}>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.success.main, 0.1),
                color: "success.main",
              }}
            >
              <HistoryIcon />
            </Avatar>
            <Typography variant="h4" fontWeight={800}>
              Pickup History
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 7 }}>
            View all your completed waste collection tasks
          </Typography>
        </Box>

        <Tooltip title="Refresh">
          <span>
            <IconButton
              onClick={fetchTasks}
              disabled={loading}
              sx={{
                bgcolor: "action.hover",
                "&:hover": { bgcolor: "action.selected" },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <IconButton size="small" onClick={fetchTasks}>
              <RefreshIcon fontSize="small" />
            </IconButton>
          }
        >
          {error}
        </Alert>
      )}

      {/* Stats Section */}
      {!loading && tasks.length > 0 && (
        <Fade in timeout={500}>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                icon={<TruckIcon />}
                value={stats.total}
                label="Total Completed"
                color={theme.palette.primary.main}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                icon={<CalendarIcon />}
                value={stats.thisMonth}
                label="This Month"
                color={theme.palette.success.main}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                icon={<TrophyIcon />}
                value={stats.thisWeek}
                label="This Week"
                color={theme.palette.warning.main}
              />
            </Grid>
          </Grid>
        </Fade>
      )}

      {/* Filters Section */}
      {!loading && tasks.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: alpha(theme.palette.background.paper, 0.8),
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 5 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by address, waste type, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 },
                }}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Waste Type</InputLabel>
                <Select
                  value={filterType}
                  label="Waste Type"
                  onChange={(e) => setFilterType(e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  {wasteTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, md: 3.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort By"
                  onChange={(e) => setSortBy(e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="newest">Newest First</MenuItem>
                  <MenuItem value="oldest">Oldest First</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Results Count */}
      {!loading && tasks.length > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Showing {filteredTasks.length} of {tasks.length} completed pickups
        </Typography>
      )}

      {/* Content Section */}
      {loading ? (
        <LoadingSkeleton />
      ) : tasks.length === 0 ? (
        <EmptyState />
      ) : filteredTasks.length === 0 ? (
        <Paper
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <SearchIcon sx={{ fontSize: 48, color: "text.disabled", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No results found
          </Typography>
          <Typography variant="body2" color="text.disabled">
            Try adjusting your search or filter criteria
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredTasks.map((task, index) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={task.id}>
              <HistoryCard task={task} index={index} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}