import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Button,
  Avatar,
  Skeleton,
  Grow,
  Tooltip,
  Menu,
  MenuItem,
  Select,
  FormControl,
  LinearProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogContent,
  DialogActions,
  TablePagination,
  alpha,
  Stack,
  Fade,
  Zoom,
  Divider,
  Tabs,
  Tab,
  Card,
  CardMedia,
  Badge,
  useTheme,
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts";
import {
  Search,
  FilterList,
  Download,
  TrendingUp,
  TrendingDown,
  AccessTime,
  CheckCircle,
  Cancel,
  LocalShipping,
  Recycling,
  DeleteOutline,
  Visibility,
  CalendarToday,
  PictureAsPdf,
  TableChart,
  Assessment,
  Scale,
  Person,
  Close,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  LocationOn,
  Phone,
  Schedule,
  Refresh,
  ImageNotSupported,
  CameraAlt,
  ViewInAr,
  FlipCameraAndroid,
  Inventory,
  EmojiEvents,
  Speed,
  InsertChart,
  DonutLarge,
} from "@mui/icons-material";
import axios from "axios";
import { format, formatDistanceToNow, subDays } from "date-fns";

// ==================== THEME COLORS ====================
const THEME = {
  primary: "#6366F1",
  secondary: "#8B5CF6",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",
  dark: "#1E293B",
  light: "#F8FAFC",
  completed: "#10B981",
  pending: "#F59E0B",
  cancelled: "#EF4444",
  rejected: "#8B5CF6",
  approved: "#3B82F6",
};

const GRADIENTS = {
  primary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  secondary: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  success: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
  warning: "linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)",
  danger: "linear-gradient(135deg, #eb3349 0%, #f45c43 100%)",
  info: "linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%)",
  dark: "linear-gradient(135deg, #232526 0%, #414345 100%)",
  purple: "linear-gradient(135deg, #8E2DE2 0%, #4A00E0 100%)",
  ocean: "linear-gradient(135deg, #2E3192 0%, #1BFFFF 100%)",
  sunset: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  aurora: "linear-gradient(135deg, #00c6fb 0%, #005bea 100%)",
  cosmic: "linear-gradient(135deg, #ff00cc 0%, #333399 100%)",
  glass: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
};

// ==================== IMAGE SIDES CONFIG ====================
const IMAGE_SIDES = [
  { key: "front", label: "Front View", icon: "📷", color: "#6366F1" },
  { key: "back", label: "Back View", icon: "🔄", color: "#8B5CF6" },
  { key: "left", label: "Left Side", icon: "◀️", color: "#3B82F6" },
  { key: "right", label: "Right Side", icon: "▶️", color: "#10B981" },
  { key: "top", label: "Top View", icon: "🔝", color: "#F59E0B" },
];

// ==================== GLASSMORPHISM STYLE ====================
const glassStyle = {
  background: "rgba(255, 255, 255, 0.7)",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255, 255, 255, 0.3)",
};

// ==================== ANIMATED BACKGROUND ====================
const AnimatedBackground = () => (
  <Box
    sx={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: -1,
      overflow: "hidden",
      background: "linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 50%, #f5f7fa 100%)",
    }}
  >
    {/* Floating Orbs */}
    {[...Array(5)].map((_, i) => (
      <Box
        key={i}
        sx={{
          position: "absolute",
          width: { xs: 200, md: 300 + i * 100 },
          height: { xs: 200, md: 300 + i * 100 },
          borderRadius: "50%",
          background: [
            "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
            "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)",
            "radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)",
            "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)",
            "radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)",
          ][i],
          top: `${[10, 60, 20, 70, 40][i]}%`,
          left: `${[5, 70, 50, 20, 80][i]}%`,
          animation: `float${i} ${15 + i * 5}s ease-in-out infinite`,
          [`@keyframes float${i}`]: {
            "0%, 100%": { transform: "translate(0, 0) scale(1)" },
            "33%": { transform: `translate(${30 - i * 10}px, ${-20 + i * 5}px) scale(1.05)` },
            "66%": { transform: `translate(${-20 + i * 8}px, ${15 - i * 3}px) scale(0.95)` },
          },
        }}
      />
    ))}
  </Box>
);

// ==================== ANIMATED COUNTER ====================
const AnimatedCounter = ({ value, duration = 1000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value) || 0;
    if (start === end) {
      setCount(end);
      return;
    }

    const increment = end / (duration / 20);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 20);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <>{count.toLocaleString()}</>;
};

// ==================== PREMIUM STAT CARD ====================
const StatCard = ({ title, value, icon, gradient, trend, trendValue, subtitle, loading, delay = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Grow in={!loading} timeout={600 + delay}>
      <Paper
        elevation={0}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{
          p: 3,
          borderRadius: 4,
          background: gradient,
          color: "white",
          position: "relative",
          overflow: "hidden",
          transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          cursor: "pointer",
          transform: isHovered ? "translateY(-8px) scale(1.02)" : "translateY(0) scale(1)",
          boxShadow: isHovered
            ? "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
            : "0 10px 40px -10px rgba(0, 0, 0, 0.2)",
        }}
      >
        {/* Animated Background Pattern */}
        <Box
          sx={{
            position: "absolute",
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.1)",
            transition: "all 0.4s ease",
            transform: isHovered ? "scale(1.2)" : "scale(1)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -30,
            left: -30,
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.05)",
          }}
        />

        {/* Shine Effect */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: isHovered ? "100%" : "-100%",
            width: "100%",
            height: "100%",
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)",
            transition: "left 0.6s ease",
          }}
        />

        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <Box>
              <Typography
                variant="overline"
                sx={{ opacity: 0.9, fontWeight: 600, letterSpacing: 1.5, fontSize: 11 }}
              >
                {title}
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  mt: 0.5,
                  textShadow: "0 2px 10px rgba(0,0,0,0.2)",
                }}
              >
                {loading ? <Skeleton width={80} sx={{ bgcolor: "rgba(255,255,255,0.2)" }} /> : <AnimatedCounter value={value} />}
              </Typography>
              {subtitle && (
                <Typography variant="caption" sx={{ opacity: 0.8, display: "block", mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>

            <Avatar
              sx={{
                width: 60,
                height: 60,
                bgcolor: "rgba(255,255,255,0.2)",
                backdropFilter: "blur(10px)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                transition: "transform 0.3s ease",
                transform: isHovered ? "rotate(10deg) scale(1.1)" : "rotate(0) scale(1)",
              }}
            >
              {icon}
            </Avatar>
          </Box>

          {trend && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  bgcolor: "rgba(255,255,255,0.2)",
                  borderRadius: 2,
                  px: 1.2,
                  py: 0.4,
                  backdropFilter: "blur(10px)",
                }}
              >
                {trend === "up" ? (
                  <TrendingUp sx={{ fontSize: 16 }} />
                ) : (
                  <TrendingDown sx={{ fontSize: 16 }} />
                )}
                <Typography variant="caption" fontWeight={700} sx={{ ml: 0.5 }}>
                  {trendValue}%
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                vs last week
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>
    </Grow>
  );
};

// ==================== PREMIUM CHART CARD ====================
const ChartCard = ({ title, subtitle, icon, children, action, gradient }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 4,
        overflow: "hidden",
        ...glassStyle,
        boxShadow: "0 20px 60px -10px rgba(0,0,0,0.1)",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header with Gradient */}
      <Box
        sx={{
          p: 2.5,
          background: gradient || GRADIENTS.primary,
          color: "white",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: -20,
            right: -20,
            width: 100,
            height: 100,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.1)",
          }}
        />
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ bgcolor: "rgba(255,255,255,0.2)", width: 44, height: 44 }}>
              {icon}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Box>
          {action}
        </Box>
      </Box>

      {/* Chart Content */}
      <Box sx={{ p: 3, flex: 1, display: "flex", flexDirection: "column" }}>
        {children}
      </Box>
    </Paper>
  );
};

// ==================== CUSTOM CHART TOOLTIP ====================
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Paper
        elevation={8}
        sx={{
          p: 2,
          borderRadius: 3,
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(0,0,0,0.05)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
          minWidth: 150,
        }}
      >
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, color: THEME.dark }}>
          {label}
        </Typography>
        {payload.map((entry, index) => (
          <Box key={index} sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                bgcolor: entry.color,
                boxShadow: `0 0 8px ${entry.color}`,
              }}
            />
            <Typography variant="body2" color="text.secondary">
              {entry.name}:
            </Typography>
            <Typography variant="body2" fontWeight={700}>
              {entry.value}
            </Typography>
          </Box>
        ))}
      </Paper>
    );
  }
  return null;
};

// ==================== CUSTOM PIE LABEL ====================
const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      style={{
        fontWeight: 700,
        fontSize: 14,
        textShadow: "0 2px 4px rgba(0,0,0,0.3)",
      }}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ==================== CUSTOM LEGEND ====================
const CustomLegend = ({ payload }) => (
  <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 2, mt: 2 }}>
    {payload.map((entry, index) => (
      <Box
        key={index}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2,
          py: 0.8,
          borderRadius: 3,
          bgcolor: alpha(entry.color, 0.1),
          transition: "all 0.2s",
          cursor: "pointer",
          "&:hover": {
            bgcolor: alpha(entry.color, 0.2),
            transform: "translateY(-2px)",
          },
        }}
      >
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            bgcolor: entry.color,
            boxShadow: `0 2px 8px ${alpha(entry.color, 0.5)}`,
          }}
        />
        <Typography variant="body2" fontWeight={600} sx={{ color: entry.color }}>
          {entry.value}
        </Typography>
      </Box>
    ))}
  </Box>
);

// ==================== 5-SIDE IMAGE GALLERY ====================
const WasteImageGallery = ({ images = {}, onImageClick }) => {
  const getImageUrl = (side) => images[side] || null;
  const availableImages = IMAGE_SIDES.filter((side) => getImageUrl(side.key));
  const imageCount = availableImages.length;

  if (imageCount === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          py: 6,
          background: "linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(139,92,246,0.05) 100%)",
          borderRadius: 4,
          border: "2px dashed",
          borderColor: alpha(THEME.primary, 0.3),
        }}
      >
        <Avatar sx={{ width: 80, height: 80, bgcolor: alpha(THEME.primary, 0.1), mb: 2 }}>
          <ImageNotSupported sx={{ fontSize: 40, color: THEME.primary }} />
        </Avatar>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No Images Available
        </Typography>
        <Typography variant="body2" color="text.disabled" textAlign="center">
          Device images will appear here once uploaded
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Main Large Image (Front) */}
      <Card
        onClick={() => onImageClick && onImageClick(0)}
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          cursor: "pointer",
          position: "relative",
          mb: 2,
          boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "scale(1.02)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            "& .zoom-overlay": { opacity: 1 },
          },
        }}
      >
        <CardMedia
          component="img"
          height="280"
          image={getImageUrl("front") || "/placeholder.jpg"}
          alt="Front View"
          sx={{ objectFit: "cover" }}
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/600x280?text=Front+View";
          }}
        />
        <Box
          className="zoom-overlay"
          sx={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            p: 3,
            opacity: 0,
            transition: "opacity 0.3s",
          }}
        >
          <Box>
            <Chip
              icon={<CameraAlt sx={{ fontSize: 16 }} />}
              label="Front View"
              sx={{ bgcolor: "white", fontWeight: 600 }}
            />
          </Box>
          <Avatar sx={{ bgcolor: "rgba(255,255,255,0.9)", width: 48, height: 48 }}>
            <ZoomIn sx={{ color: THEME.primary }} />
          </Avatar>
        </Box>
        <Chip
          label="MAIN"
          size="small"
          sx={{
            position: "absolute",
            top: 16,
            left: 16,
            bgcolor: THEME.primary,
            color: "white",
            fontWeight: 700,
          }}
        />
      </Card>

      {/* 4 Side Images Grid */}
      <Grid container spacing={2}>
        {IMAGE_SIDES.slice(1).map((side, index) => {
          const imageUrl = getImageUrl(side.key);
          return (
            <Grid item xs={6} sm={3} key={side.key}>
              <Card
                onClick={() => imageUrl && onImageClick && onImageClick(index + 1)}
                sx={{
                  borderRadius: 3,
                  overflow: "hidden",
                  cursor: imageUrl ? "pointer" : "default",
                  position: "relative",
                  aspectRatio: "1",
                  boxShadow: imageUrl ? "0 8px 30px rgba(0,0,0,0.1)" : "none",
                  bgcolor: imageUrl ? "transparent" : alpha(side.color, 0.05),
                  border: imageUrl ? "none" : "2px dashed",
                  borderColor: alpha(side.color, 0.3),
                  transition: "all 0.3s ease",
                  "&:hover": imageUrl
                    ? {
                        transform: "scale(1.05) translateY(-4px)",
                        boxShadow: `0 15px 40px ${alpha(side.color, 0.3)}`,
                        "& .zoom-overlay": { opacity: 1 },
                      }
                    : {},
                }}
              >
                {imageUrl ? (
                  <>
                    <CardMedia
                      component="img"
                      height="100%"
                      image={imageUrl}
                      alt={side.label}
                      sx={{ objectFit: "cover", height: "100%" }}
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/200?text=${side.label}`;
                      }}
                    />
                    <Box
                      className="zoom-overlay"
                      sx={{
                        position: "absolute",
                        inset: 0,
                        bgcolor: alpha(side.color, 0.8),
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0,
                        transition: "opacity 0.3s",
                      }}
                    >
                      <ZoomIn sx={{ color: "white", fontSize: 32, mb: 1 }} />
                      <Typography variant="caption" color="white" fontWeight={600}>
                        {side.label}
                      </Typography>
                    </Box>
                  </>
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      p: 2,
                    }}
                  >
                    <Typography fontSize={32} sx={{ mb: 1 }}>
                      {side.icon}
                    </Typography>
                    <Typography variant="caption" color="text.disabled" textAlign="center">
                      {side.label}
                    </Typography>
                  </Box>
                )}
                {imageUrl && (
                  <Chip
                    label={side.label.split(" ")[0]}
                    size="small"
                    sx={{
                      position: "absolute",
                      bottom: 8,
                      left: 8,
                      bgcolor: "rgba(0,0,0,0.7)",
                      color: "white",
                      fontSize: 10,
                      height: 22,
                      fontWeight: 600,
                    }}
                  />
                )}
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

// ==================== FULL IMAGE VIEWER ====================
const ImageViewer = ({ open, images = {}, initialIndex = 0, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const imageArray = IMAGE_SIDES.map((side) => ({
    url: images[side.key] || null,
    label: side.label,
    icon: side.icon,
    color: side.color,
  })).filter((img) => img.url);

  useEffect(() => {
    setCurrentIndex(Math.min(initialIndex, imageArray.length - 1));
  }, [initialIndex, imageArray.length]);

  const handlePrev = () => setCurrentIndex((p) => (p === 0 ? imageArray.length - 1 : p - 1));
  const handleNext = () => setCurrentIndex((p) => (p === imageArray.length - 1 ? 0 : p + 1));

  useEffect(() => {
    const handleKey = (e) => {
      if (!open) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, imageArray.length]);

  if (!imageArray.length) return null;

  const currentImage = imageArray[currentIndex];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: "rgba(0,0,0,0.95)",
          borderRadius: 4,
          overflow: "hidden",
        },
      }}
    >
      <Box sx={{ position: "relative" }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar sx={{ bgcolor: currentImage?.color, width: 40, height: 40 }}>
              <ViewInAr />
            </Avatar>
            <Box>
              <Typography color="white" fontWeight={700}>
                {currentImage?.label}
              </Typography>
              <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.6)" }}>
                Image {currentIndex + 1} of {imageArray.length}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            sx={{ color: "white", bgcolor: "rgba(255,255,255,0.1)" }}
          >
            <Close />
          </IconButton>
        </Box>

        {/* Main Image */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 500,
            p: 4,
            position: "relative",
          }}
        >
          {imageArray.length > 1 && (
            <IconButton
              onClick={handlePrev}
              sx={{
                position: "absolute",
                left: 24,
                color: "white",
                bgcolor: "rgba(255,255,255,0.15)",
                width: 56,
                height: 56,
                "&:hover": { bgcolor: "rgba(255,255,255,0.25)" },
              }}
            >
              <ChevronLeft sx={{ fontSize: 32 }} />
            </IconButton>
          )}

          <Fade in key={currentIndex}>
            <Box
              component="img"
              src={currentImage?.url}
              alt={currentImage?.label}
              sx={{
                maxHeight: "70vh",
                maxWidth: "80%",
                borderRadius: 3,
                objectFit: "contain",
                boxShadow: "0 25px 80px rgba(0,0,0,0.5)",
              }}
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/600x400?text=Image+Error";
              }}
            />
          </Fade>

          {imageArray.length > 1 && (
            <IconButton
              onClick={handleNext}
              sx={{
                position: "absolute",
                right: 24,
                color: "white",
                bgcolor: "rgba(255,255,255,0.15)",
                width: 56,
                height: 56,
                "&:hover": { bgcolor: "rgba(255,255,255,0.25)" },
              }}
            >
              <ChevronRight sx={{ fontSize: 32 }} />
            </IconButton>
          )}
        </Box>

        {/* Thumbnails */}
        {imageArray.length > 1 && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 1.5,
              p: 3,
              borderTop: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            {imageArray.map((img, index) => (
              <Tooltip key={index} title={img.label}>
                <Box
                  onClick={() => setCurrentIndex(index)}
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: 2,
                    overflow: "hidden",
                    cursor: "pointer",
                    border: index === currentIndex ? `3px solid ${img.color}` : "3px solid transparent",
                    opacity: index === currentIndex ? 1 : 0.5,
                    transition: "all 0.3s",
                    boxShadow: index === currentIndex ? `0 0 20px ${img.color}` : "none",
                    "&:hover": { opacity: 1, transform: "scale(1.1)" },
                  }}
                >
                  <img
                    src={img.url}
                    alt={img.label}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/70?text=?";
                    }}
                  />
                </Box>
              </Tooltip>
            ))}
          </Box>
        )}

        <Typography
          sx={{
            color: "rgba(255,255,255,0.4)",
            textAlign: "center",
            pb: 2,
            fontSize: 12,
          }}
        >
          ← → Navigate • ESC Close
        </Typography>
      </Box>
    </Dialog>
  );
};

// ==================== REQUEST DETAILS DIALOG ====================
const RequestDetailsDialog = ({ open, request, onClose }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (open) setActiveTab(0);
  }, [open]);

  const wasteImages = request?.images || {};

  const statusConfig = {
    COMPLETED: { color: THEME.completed, label: "Completed", icon: <CheckCircle />, gradient: GRADIENTS.success },
    PENDING: { color: THEME.pending, label: "Pending", icon: <AccessTime />, gradient: GRADIENTS.warning },
    CANCELLED: { color: THEME.cancelled, label: "Cancelled", icon: <Cancel />, gradient: GRADIENTS.danger },
    REJECTED: { color: THEME.rejected, label: "Rejected", icon: <DeleteOutline />, gradient: GRADIENTS.purple },
    APPROVED: { color: THEME.approved, label: "Approved", icon: <LocalShipping />, gradient: GRADIENTS.info },
  };

  const config = statusConfig[request?.status] || statusConfig.PENDING;
  const imageCount = Object.values(wasteImages).filter(Boolean).length;

  if (!request) return null;

  const InfoCard = ({ icon, label, value, color = THEME.primary }) => (
    <Box
      sx={{
        p: 2.5,
        borderRadius: 3,
        background: `linear-gradient(135deg, ${alpha(color, 0.08)} 0%, ${alpha(color, 0.03)} 100%)`,
        border: "1px solid",
        borderColor: alpha(color, 0.15),
        transition: "all 0.3s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: `0 8px 25px ${alpha(color, 0.15)}`,
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar
          sx={{
            width: 48,
            height: 48,
            bgcolor: alpha(color, 0.15),
            color: color,
          }}
        >
          {icon}
        </Avatar>
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {label}
          </Typography>
          <Typography variant="h6" fontWeight={700} color={color}>
            {value || "N/A"}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}
      >
        {/* Gradient Header */}
        <Box
          sx={{
            background: config.gradient,
            color: "white",
            p: 3,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.1)",
            }}
          />
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: "rgba(255,255,255,0.2)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <Recycling sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={800}>
                  {request.wasteType || "E-Waste Request"}
                </Typography>
                <Stack direction="row" spacing={1} mt={1}>
                  <Chip
                    label={`#${request.id}`}
                    size="small"
                    sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", fontWeight: 700 }}
                  />
                  <Chip
                    icon={config.icon}
                    label={config.label}
                    size="small"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.25)",
                      color: "white",
                      fontWeight: 600,
                      "& .MuiChip-icon": { color: "white" },
                    }}
                  />
                </Stack>
              </Box>
            </Box>
            <IconButton
              onClick={onClose}
              sx={{ color: "white", bgcolor: "rgba(255,255,255,0.1)" }}
            >
              <Close />
            </IconButton>
          </Box>
        </Box>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onChange={(e, v) => setActiveTab(v)}
          sx={{
            bgcolor: alpha(THEME.primary, 0.03),
            px: 2,
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              minHeight: 56,
              fontSize: 15,
            },
            "& .Mui-selected": { color: THEME.primary },
            "& .MuiTabs-indicator": {
              height: 3,
              borderRadius: "3px 3px 0 0",
              bgcolor: THEME.primary,
            },
          }}
        >
          <Tab icon={<Assessment sx={{ fontSize: 20 }} />} iconPosition="start" label="Request Details" />
          <Tab
            icon={
              <Badge badgeContent={imageCount} color="primary" max={5}>
                <CameraAlt sx={{ fontSize: 20 }} />
              </Badge>
            }
            iconPosition="start"
            label="Device Images (5 Sides)"
          />
        </Tabs>

        <DialogContent sx={{ p: 3 }}>
          {activeTab === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  icon={<Recycling />}
                  label="Waste Type"
                  value={request.wasteType}
                  color={THEME.primary}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  icon={<Scale />}
                  label="Weight"
                  value={`${request.weight || 0} kg`}
                  color={THEME.success}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  icon={<Person />}
                  label="Requested By"
                  value={request.userName}
                  color={THEME.info}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoCard
                  icon={<Schedule />}
                  label="Created On"
                  value={request.createdAt ? format(new Date(request.createdAt), "MMM dd, yyyy • hh:mm a") : "N/A"}
                  color={THEME.warning}
                />
              </Grid>
              {request.phone && (
                <Grid item xs={12} sm={6}>
                  <InfoCard
                    icon={<Phone />}
                    label="Contact Number"
                    value={request.phone}
                    color={THEME.secondary}
                  />
                </Grid>
              )}
              {request.address && (
                <Grid item xs={12}>
                  <InfoCard
                    icon={<LocationOn />}
                    label="Pickup Address"
                    value={request.address}
                    color={THEME.danger}
                  />
                </Grid>
              )}
            </Grid>
          )}

          {activeTab === 1 && (
            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  mb: 3,
                  p: 2,
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${alpha(THEME.primary, 0.08)} 0%, ${alpha(THEME.secondary, 0.08)} 100%)`,
                }}
              >
                <Avatar sx={{ bgcolor: THEME.primary }}>
                  <FlipCameraAndroid />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    5-Side Device View
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Front, Back, Left, Right & Top images of the e-waste device
                  </Typography>
                </Box>
              </Box>

              <WasteImageGallery
                images={wasteImages}
                onImageClick={(index) => {
                  setSelectedImageIndex(index);
                  setImageViewerOpen(true);
                }}
              />
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, borderTop: 1, borderColor: "divider", bgcolor: alpha(THEME.primary, 0.02) }}>
          <Button
            variant="contained"
            onClick={onClose}
            size="large"
            sx={{
              borderRadius: 3,
              textTransform: "none",
              background: GRADIENTS.primary,
              px: 5,
              py: 1.2,
              fontWeight: 600,
              boxShadow: "0 8px 25px rgba(99,102,241,0.3)",
              "&:hover": {
                boxShadow: "0 12px 35px rgba(99,102,241,0.4)",
              },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <ImageViewer
        open={imageViewerOpen}
        images={wasteImages}
        initialIndex={selectedImageIndex}
        onClose={() => setImageViewerOpen(false)}
      />
    </>
  );
};

// ==================== REQUEST CARD ====================
const RequestCard = ({ request, onView, delay = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);

  const statusConfig = {
    COMPLETED: { color: THEME.completed, bg: alpha(THEME.completed, 0.1), icon: <CheckCircle fontSize="small" /> },
    PENDING: { color: THEME.pending, bg: alpha(THEME.pending, 0.1), icon: <AccessTime fontSize="small" /> },
    CANCELLED: { color: THEME.cancelled, bg: alpha(THEME.cancelled, 0.1), icon: <Cancel fontSize="small" /> },
    REJECTED: { color: THEME.rejected, bg: alpha(THEME.rejected, 0.1), icon: <DeleteOutline fontSize="small" /> },
    APPROVED: { color: THEME.approved, bg: alpha(THEME.approved, 0.1), icon: <LocalShipping fontSize="small" /> },
  };

  const config = statusConfig[request?.status] || statusConfig.PENDING;
  const imageCount = request?.images ? Object.values(request.images).filter(Boolean).length : 0;

  if (!request) return null;

  return (
    <Grow in timeout={400 + delay}>
      <Paper
        elevation={0}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{
          p: 2.5,
          mb: 2,
          borderRadius: 3,
          border: "1px solid",
          borderColor: isHovered ? config.color : "divider",
          bgcolor: isHovered ? alpha(config.color, 0.02) : "white",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          transform: isHovered ? "translateX(8px)" : "translateX(0)",
          boxShadow: isHovered ? `0 10px 40px ${alpha(config.color, 0.15)}` : "0 2px 8px rgba(0,0,0,0.04)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {/* Left - Info */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1, minWidth: 220 }}>
            <Avatar
              sx={{
                width: 56,
                height: 56,
                background: `linear-gradient(135deg, ${config.color} 0%, ${alpha(config.color, 0.7)} 100%)`,
                boxShadow: `0 8px 25px ${alpha(config.color, 0.35)}`,
                transition: "transform 0.3s",
                transform: isHovered ? "scale(1.1) rotate(5deg)" : "scale(1)",
              }}
            >
              <Recycling sx={{ fontSize: 28 }} />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 0.3 }}>
                {request.wasteType || "E-Waste"}
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Chip
                  icon={<Scale sx={{ fontSize: 14 }} />}
                  label={`${request.weight || 0} kg`}
                  size="small"
                  sx={{
                    bgcolor: alpha(THEME.primary, 0.1),
                    color: THEME.primary,
                    fontWeight: 600,
                    "& .MuiChip-icon": { color: THEME.primary },
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {request.createdAt
                    ? formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })
                    : "Recently"}
                </Typography>
              </Stack>
            </Box>
          </Box>

          {/* Center - User & Images */}
          <Stack direction="row" spacing={1.5} alignItems="center">
            {request.userName && (
              <Chip
                avatar={
                  <Avatar sx={{ bgcolor: alpha(THEME.primary, 0.2), color: THEME.primary, fontWeight: 700 }}>
                    {request.userName[0]?.toUpperCase()}
                  </Avatar>
                }
                label={request.userName}
                variant="outlined"
                sx={{ borderColor: alpha(THEME.primary, 0.3) }}
              />
            )}
            <Tooltip title={imageCount > 0 ? `${imageCount} of 5 images uploaded` : "No images"}>
              <Chip
                icon={<CameraAlt sx={{ fontSize: 16 }} />}
                label={`${imageCount}/5`}
                size="small"
                sx={{
                  bgcolor: imageCount > 0 ? alpha(THEME.success, 0.1) : alpha("#999", 0.1),
                  color: imageCount > 0 ? THEME.success : "text.disabled",
                  fontWeight: 600,
                  "& .MuiChip-icon": { color: imageCount > 0 ? THEME.success : "text.disabled" },
                }}
              />
            </Tooltip>
          </Stack>

          {/* Right - Status & Action */}
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Chip
              icon={config.icon}
              label={request.status}
              sx={{
                bgcolor: config.bg,
                color: config.color,
                fontWeight: 700,
                px: 1,
                "& .MuiChip-icon": { color: config.color },
              }}
            />
            <Tooltip title="View Details & Device Images">
              <IconButton
                onClick={() => onView(request)}
                sx={{
                  background: GRADIENTS.primary,
                  color: "white",
                  width: 44,
                  height: 44,
                  boxShadow: "0 6px 20px rgba(99,102,241,0.35)",
                  transition: "all 0.3s",
                  "&:hover": {
                    transform: "scale(1.1) rotate(5deg)",
                    boxShadow: "0 10px 30px rgba(99,102,241,0.45)",
                  },
                }}
              >
                <Visibility />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </Paper>
    </Grow>
  );
};

// ==================== MAIN DASHBOARD ====================
export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState("week");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [exportAnchor, setExportAnchor] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ==================== FETCH DATA ====================
  const fetchData = useCallback(async () => {
    const token = localStorage.getItem("token");
    setIsRefreshing(true);

    try {
      const [statsRes, recentRes] = await Promise.all([
        axios.get("http://localhost:8080/admin/stats", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:8080/admin/pickups/latest", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setStats(statsRes.data);

      // Map API data - ready for image integration
      const requestsWithImages = (recentRes.data || []).map((req) => ({
        ...req,
        // When API provides images, use:
        // images: {
        //   front: req.frontImageUrl,
        //   back: req.backImageUrl,
        //   left: req.leftImageUrl,
        //   right: req.rightImageUrl,
        //   top: req.topImageUrl,
        // }
        images: req.images || {},
      }));

      setRecent(requestsWithImages);

      // Trend data
      const mockTrend = Array.from({ length: 7 }, (_, i) => ({
        day: format(subDays(new Date(), 6 - i), "EEE"),
        fullDay: format(subDays(new Date(), 6 - i), "MMM dd"),
        Completed: Math.floor(Math.random() * 25) + 8,
        Pending: Math.floor(Math.random() * 18) + 5,
        Approved: Math.floor(Math.random() * 15) + 3,
      }));
      setTrendData(mockTrend);

      setLoading(false);
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to fetch data", severity: "error" });
      setLoading(false);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleRefresh = () => {
    fetchData();
    setSnackbar({ open: true, message: "Dashboard refreshed!", severity: "success" });
  };

  const handleExport = (format) => {
    setExportAnchor(null);
    setSnackbar({ open: true, message: `Exporting as ${format}...`, severity: "info" });
  };

  // ==================== FILTERED DATA ====================
  const filteredRecent = (recent || []).filter((r) => {
    if (!r) return false;
    const matchSearch =
      r.wasteType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.userName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // ==================== CHART DATA ====================
  const pieData = stats
    ? [
        { name: "Completed", value: stats.completedCount || 0, color: THEME.completed },
        { name: "Pending", value: stats.pendingCount || 0, color: THEME.pending },
        { name: "Approved", value: stats.approvedCount || 0, color: THEME.approved },
        { name: "Rejected", value: (stats.rejectedCount || 0) + (stats.cancelledCount || 0), color: THEME.rejected },
      ].filter((d) => d.value > 0)
    : [];

  const barData = stats
    ? [
        { name: "Completed", value: stats.completedCount || 0, color: THEME.completed },
        { name: "Pending", value: stats.pendingCount || 0, color: THEME.pending },
        { name: "Approved", value: stats.approvedCount || 0, color: THEME.approved },
        { name: "Rejected", value: stats.rejectedCount || 0, color: THEME.rejected },
      ]
    : [];

  // ==================== LOADING STATE ====================
  if (loading) {
    return (
      <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f5f7fa" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
          <Skeleton variant="circular" width={56} height={56} />
          <Box>
            <Skeleton variant="text" width={250} height={40} />
            <Skeleton variant="text" width={180} height={20} />
          </Box>
        </Box>
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Grid item xs={12} sm={6} md={2.4} key={i}>
              <Skeleton variant="rounded" height={160} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
        </Grid>
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} lg={8}>
            <Skeleton variant="rounded" height={450} sx={{ borderRadius: 4 }} />
          </Grid>
          <Grid item xs={12} lg={4}>
            <Skeleton variant="rounded" height={450} sx={{ borderRadius: 4 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  // ==================== MAIN RENDER ====================
  return (
    <Box sx={{ minHeight: "100vh", position: "relative" }}>
      <AnimatedBackground />

      {/* Refresh Progress */}
      {isRefreshing && (
        <LinearProgress
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            height: 4,
            "& .MuiLinearProgress-bar": { background: GRADIENTS.primary },
          }}
        />
      )}

      <Box sx={{ p: { xs: 2, md: 4 }, position: "relative", zIndex: 1 }}>
        {/* ========== HEADER ========== */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 3,
            mb: 4,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                background: GRADIENTS.primary,
                boxShadow: "0 10px 40px rgba(99,102,241,0.4)",
              }}
            >
              <Recycling sx={{ fontSize: 32 }} />
            </Avatar>
            <Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  background: GRADIENTS.primary,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                E-Waste Dashboard
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Monitor and manage pickup requests with 5-side device imaging
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={2} alignItems="center">
            <Tooltip title="Refresh Data">
              <IconButton
                onClick={handleRefresh}
                disabled={isRefreshing}
                sx={{
                  bgcolor: "white",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  width: 48,
                  height: 48,
                  "&:hover": { bgcolor: "white", transform: "rotate(180deg)" },
                  transition: "transform 0.5s",
                }}
              >
                <Refresh sx={{ color: THEME.primary }} />
              </IconButton>
            </Tooltip>

            <FormControl size="small">
              <Select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                startAdornment={<CalendarToday sx={{ mr: 1, fontSize: 18, color: "text.secondary" }} />}
                sx={{
                  borderRadius: 3,
                  bgcolor: "white",
                  minWidth: 140,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                  "& .MuiOutlinedInput-notchedOutline": { border: "none" },
                }}
              >
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="week">This Week</MenuItem>
                <MenuItem value="month">This Month</MenuItem>
                <MenuItem value="year">This Year</MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={(e) => setExportAnchor(e.currentTarget)}
              sx={{
                borderRadius: 3,
                textTransform: "none",
                background: GRADIENTS.primary,
                px: 3,
                py: 1.2,
                fontWeight: 600,
                boxShadow: "0 8px 30px rgba(99,102,241,0.4)",
                "&:hover": {
                  boxShadow: "0 12px 40px rgba(99,102,241,0.5)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              Export Report
            </Button>
            <Menu
              anchorEl={exportAnchor}
              open={Boolean(exportAnchor)}
              onClose={() => setExportAnchor(null)}
              PaperProps={{ sx: { borderRadius: 3, mt: 1, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" } }}
            >
              <MenuItem onClick={() => handleExport("PDF")} sx={{ py: 1.5 }}>
                <PictureAsPdf sx={{ mr: 1.5, color: THEME.danger }} /> Export as PDF
              </MenuItem>
              <MenuItem onClick={() => handleExport("CSV")} sx={{ py: 1.5 }}>
                <TableChart sx={{ mr: 1.5, color: THEME.success }} /> Export as CSV
              </MenuItem>
            </Menu>
          </Stack>
        </Box>

        {/* ========== STAT CARDS ========== */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} lg={2.4}>
            <StatCard
              title="TOTAL REQUESTS"
              value={stats?.total || 0}
              icon={<Inventory sx={{ fontSize: 28 }} />}
              gradient={GRADIENTS.dark}
              trend="up"
              trendValue={12}
              subtitle="All time"
              loading={loading}
              delay={0}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={2.4}>
            <StatCard
              title="PENDING"
              value={stats?.pendingCount || 0}
              icon={<AccessTime sx={{ fontSize: 28 }} />}
              gradient={GRADIENTS.warning}
              trend="down"
              trendValue={5}
              subtitle="Awaiting review"
              loading={loading}
              delay={100}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={2.4}>
            <StatCard
              title="APPROVED"
              value={stats?.approvedCount || 0}
              icon={<LocalShipping sx={{ fontSize: 28 }} />}
              gradient={GRADIENTS.aurora}
              trend="up"
              trendValue={18}
              subtitle="Ready for pickup"
              loading={loading}
              delay={200}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={2.4}>
            <StatCard
              title="COMPLETED"
              value={stats?.completedCount || 0}
              icon={<EmojiEvents sx={{ fontSize: 28 }} />}
              gradient={GRADIENTS.success}
              trend="up"
              trendValue={25}
              subtitle="Successfully done"
              loading={loading}
              delay={300}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={2.4}>
            <StatCard
              title="REJECTED"
              value={(stats?.rejectedCount || 0) + (stats?.cancelledCount || 0)}
              icon={<Cancel sx={{ fontSize: 28 }} />}
              gradient={GRADIENTS.danger}
              trend="down"
              trendValue={3}
              subtitle="Declined"
              loading={loading}
              delay={400}
            />
          </Grid>
        </Grid>

        {/* ========== CHARTS ========== */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Area Chart */}
          <Grid item xs={12} lg={8}>
            <ChartCard
              title="Weekly Request Trends"
              subtitle="Request activity over the past 7 days"
              icon={<InsertChart />}
              gradient={GRADIENTS.primary}
            >
              <Box sx={{ flex: 1, minHeight: 350, minWidth: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 20, right: 30, left: 0, bottom: 10 }}>
                    <defs>
                      <linearGradient id="gradientCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={THEME.completed} stopOpacity={0.4} />
                        <stop offset="100%" stopColor={THEME.completed} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradientPending" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={THEME.pending} stopOpacity={0.4} />
                        <stop offset="100%" stopColor={THEME.pending} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradientApproved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={THEME.approved} stopOpacity={0.4} />
                        <stop offset="100%" stopColor={THEME.approved} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(THEME.dark, 0.1)} />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 13, fontWeight: 600, fill: THEME.dark }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: alpha(THEME.dark, 0.6) }}
                      dx={-10}
                    />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Legend content={<CustomLegend />} />
                    <Area
                      type="monotone"
                      dataKey="Completed"
                      stroke={THEME.completed}
                      fill="url(#gradientCompleted)"
                      strokeWidth={3}
                      dot={{ r: 5, fill: THEME.completed, strokeWidth: 2, stroke: "white" }}
                      activeDot={{ r: 8, stroke: "white", strokeWidth: 3 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="Approved"
                      stroke={THEME.approved}
                      fill="url(#gradientApproved)"
                      strokeWidth={3}
                      dot={{ r: 5, fill: THEME.approved, strokeWidth: 2, stroke: "white" }}
                      activeDot={{ r: 8, stroke: "white", strokeWidth: 3 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="Pending"
                      stroke={THEME.pending}
                      fill="url(#gradientPending)"
                      strokeWidth={3}
                      dot={{ r: 5, fill: THEME.pending, strokeWidth: 2, stroke: "white" }}
                      activeDot={{ r: 8, stroke: "white", strokeWidth: 3 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </ChartCard>
          </Grid>

          {/* Pie Chart */}
          <Grid item xs={12} lg={4}>
            <ChartCard
              title="Status Distribution"
              subtitle="Current request breakdown"
              icon={<DonutLarge />}
              gradient={GRADIENTS.purple}
            >
              <Box sx={{ flex: 1, minHeight: 350, minWidth:300, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="45%"
                      innerRadius={70}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                      labelLine={false}
                      label={CustomPieLabel}
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={entry.color}
                          style={{
                            filter: `drop-shadow(0 4px 8px ${alpha(entry.color, 0.4)})`,
                            cursor: "pointer",
                          }}
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Legend content={<CustomLegend />} />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </ChartCard>
          </Grid>
        </Grid>

        {/* ========== RECENT REQUESTS ========== */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            ...glassStyle,
            boxShadow: "0 20px 60px rgba(0,0,0,0.08)",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              p: 3,
              background: `linear-gradient(135deg, ${alpha(THEME.primary, 0.05)} 0%, ${alpha(THEME.secondary, 0.05)} 100%)`,
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar
                  sx={{
                    width: 52,
                    height: 52,
                    background: GRADIENTS.primary,
                    boxShadow: "0 8px 25px rgba(99,102,241,0.35)",
                  }}
                >
                  <Assessment />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    Recent Pickup Requests
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Click 👁️ to view request details & 5-side device images
                  </Typography>
                </Box>
                <Chip
                  label={`${filteredRecent.length} requests`}
                  sx={{
                    bgcolor: THEME.primary,
                    color: "white",
                    fontWeight: 700,
                    ml: 1,
                  }}
                />
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  size="small"
                  placeholder="Search requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: "text.secondary" }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    width: 250,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      bgcolor: "white",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
                    },
                  }}
                />
                <FormControl size="small">
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    startAdornment={<FilterList sx={{ mr: 1, fontSize: 18, color: "text.secondary" }} />}
                    sx={{
                      borderRadius: 3,
                      minWidth: 160,
                      bgcolor: "white",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
                    }}
                  >
                    <MenuItem value="ALL">All Status</MenuItem>
                    <MenuItem value="PENDING">Pending</MenuItem>
                    <MenuItem value="APPROVED">Approved</MenuItem>
                    <MenuItem value="COMPLETED">Completed</MenuItem>
                    <MenuItem value="CANCELLED">Cancelled</MenuItem>
                    <MenuItem value="REJECTED">Rejected</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Box>
          </Box>

          {/* Request List */}
          <Box sx={{ p: 3 }}>
            {filteredRecent.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 10 }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: alpha(THEME.primary, 0.1),
                    mx: "auto",
                    mb: 3,
                  }}
                >
                  <Recycling sx={{ fontSize: 50, color: THEME.primary }} />
                </Avatar>
                <Typography variant="h5" color="text.secondary" gutterBottom fontWeight={600}>
                  No Requests Found
                </Typography>
                <Typography variant="body1" color="text.disabled">
                  {searchTerm || statusFilter !== "ALL"
                    ? "Try adjusting your search or filter criteria"
                    : "New pickup requests will appear here"}
                </Typography>
              </Box>
            ) : (
              <>
                {filteredRecent.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((req, i) => (
                  <RequestCard
                    key={req?.id || i}
                    request={req}
                    onView={(r) => {
                      setSelectedRequest(r);
                      setDetailsOpen(true);
                    }}
                    delay={i * 50}
                  />
                ))}

                <TablePagination
                  component="div"
                  count={filteredRecent.length}
                  page={page}
                  onPageChange={(e, p) => setPage(p)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  sx={{
                    mt: 3,
                    pt: 2,
                    borderTop: 1,
                    borderColor: "divider",
                  }}
                />
              </>
            )}
          </Box>
        </Paper>
      </Box>

      {/* ========== DIALOGS ========== */}
      <RequestDetailsDialog
        open={detailsOpen}
        request={selectedRequest}
        onClose={() => setDetailsOpen(false)}
      />

      {/* ========== SNACKBAR ========== */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{
            borderRadius: 3,
            fontWeight: 600,
            boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}