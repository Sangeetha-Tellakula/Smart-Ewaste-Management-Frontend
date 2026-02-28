import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery,
  Badge,
  Tooltip,
  Paper,
  alpha,
  Chip,
  Container,
  Fade,
  Breadcrumbs,
  Link,
} from "@mui/material";
import {
  Menu as MenuIcon,
  LocalShipping as TruckIcon,
  History as HistoryIcon,
  Logout as LogoutIcon,
  Notifications as NotificationsIcon,
  Close as CloseIcon,
  RecyclingOutlined as RecycleIcon,
  NavigateNext as NavigateNextIcon,
  Home as HomeIcon,
  Speed as SpeedIcon,
  CheckCircle as CheckCircleIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { logout } from "../utils/logout";

// Navigation items configuration
const NAV_ITEMS = [
  {
    label: "Active Pickups",
    path: "/pickup-person/dashboard",
    icon: <TruckIcon />,
    badge: true,
  },
  {
    label: "History",
    path: "/pickup-person/history",
    icon: <HistoryIcon />,
  },
];

// Get page title from path
const getPageTitle = (pathname) => {
  const titles = {
    "/pickup-person/dashboard": "Active Pickups",
    "/pickup-person/history": "Pickup History",
  };
  return titles[pathname] || "Dashboard";
};

// Styled Nav Button Component
const NavButton = ({ item, isActive, onClick, isMobile }) => {
  const theme = useTheme();

  if (isMobile) {
    return (
      <ListItem disablePadding>
        <ListItemButton
          onClick={onClick}
          sx={{
            borderRadius: 2,
            mx: 1,
            mb: 0.5,
            bgcolor: isActive
              ? alpha(theme.palette.success.main, 0.1)
              : "transparent",
            borderLeft: isActive
              ? `3px solid ${theme.palette.success.main}`
              : "3px solid transparent",
            "&:hover": {
              bgcolor: alpha(theme.palette.success.main, 0.08),
            },
          }}
        >
          <ListItemIcon
            sx={{
              color: isActive ? theme.palette.success.main : "text.secondary",
              minWidth: 40,
            }}
          >
            {item.badge ? (
              <Badge badgeContent={3} color="error" variant="dot">
                {item.icon}
              </Badge>
            ) : (
              item.icon
            )}
          </ListItemIcon>
          <ListItemText
            primary={item.label}
            primaryTypographyProps={{
              fontWeight: isActive ? 600 : 500,
              color: isActive ? "success.main" : "text.primary",
            }}
          />
          {isActive && (
            <CheckCircleIcon sx={{ fontSize: 18, color: "success.main" }} />
          )}
        </ListItemButton>
      </ListItem>
    );
  }

  return (
    <Button
      onClick={onClick}
      startIcon={
        item.badge ? (
          <Badge badgeContent={3} color="error" variant="dot">
            {item.icon}
          </Badge>
        ) : (
          item.icon
        )
      }
      sx={{
        color: isActive ? "white" : alpha("#fff", 0.8),
        bgcolor: isActive ? alpha("#fff", 0.15) : "transparent",
        borderRadius: 2,
        px: 2,
        py: 1,
        mx: 0.5,
        fontWeight: isActive ? 600 : 500,
        textTransform: "none",
        fontSize: "0.9rem",
        transition: "all 0.2s ease",
        "&:hover": {
          bgcolor: alpha("#fff", 0.2),
          transform: "translateY(-1px)",
        },
      }}
    >
      {item.label}
    </Button>
  );
};

// User Menu Component - Simplified
const UserMenu = ({ anchorEl, open, onClose, navigate }) => {
  const theme = useTheme();

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      onClick={onClose}
      transformOrigin={{ horizontal: "right", vertical: "top" }}
      anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      PaperProps={{
        elevation: 0,
        sx: {
          overflow: "visible",
          filter: "drop-shadow(0px 4px 20px rgba(0,0,0,0.12))",
          mt: 1.5,
          borderRadius: 3,
          minWidth: 200,
          "&:before": {
            content: '""',
            display: "block",
            position: "absolute",
            top: 0,
            right: 14,
            width: 10,
            height: 10,
            bgcolor: "background.paper",
            transform: "translateY(-50%) rotate(45deg)",
            zIndex: 0,
          },
        },
      }}
    >
      {/* Role Info */}
      <Box sx={{ px: 2, py: 1.5 }}>
        <Chip
          icon={<TruckIcon sx={{ fontSize: 16 }} />}
          label="Pickup Personnel"
          size="small"
          color="success"
          variant="outlined"
        />
      </Box>

      <Divider />

      {/* Logout */}
      <MenuItem
        onClick={() => logout(navigate)}
        sx={{
          py: 1.5,
          borderRadius: 1,
          mx: 1,
          my: 0.5,
          color: "error.main",
          "&:hover": {
            bgcolor: alpha(theme.palette.error.main, 0.08),
          },
        }}
      >
        <ListItemIcon>
          <LogoutIcon fontSize="small" color="error" />
        </ListItemIcon>
        Logout
      </MenuItem>
    </Menu>
  );
};

// Mobile Drawer Component - Simplified
const MobileDrawer = ({ open, onClose, navigate, currentPath }) => {
  const theme = useTheme();

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 280,
          borderRadius: "0 24px 24px 0",
        },
      }}
    >
      {/* Drawer Header */}
      <Box
        sx={{
          p: 2,
          background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar
            sx={{
              bgcolor: alpha("#fff", 0.2),
              width: 45,
              height: 45,
            }}
          >
            <RecycleIcon />
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              E-Waste
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              Pickup Portal
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: "white" }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Status Section */}
      <Box sx={{ p: 2 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            bgcolor: alpha(theme.palette.success.main, 0.08),
            borderRadius: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
          }}
        >
          <SpeedIcon sx={{ color: theme.palette.success.main }} />
          <Typography variant="subtitle2" fontWeight={600} color="success.main">
            On Duty
          </Typography>
        </Paper>
      </Box>

      <Divider />

      {/* Navigation */}
      <Box sx={{ py: 2 }}>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ px: 3, mb: 1, display: "block" }}
        >
          Navigation
        </Typography>
        <List>
          {NAV_ITEMS.map((item) => (
            <NavButton
              key={item.path}
              item={item}
              isActive={currentPath === item.path}
              onClick={() => {
                navigate(item.path);
                onClose();
              }}
              isMobile
            />
          ))}
        </List>
      </Box>

      <Divider />

      {/* Quick Stats */}
      <Box sx={{ p: 2 }}>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ mb: 1.5, display: "block" }}
        >
          Today's Stats
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Paper
            elevation={0}
            sx={{
              flex: 1,
              p: 1.5,
              textAlign: "center",
              bgcolor: alpha(theme.palette.warning.main, 0.08),
              borderRadius: 2,
            }}
          >
            <Typography variant="h5" fontWeight={700} color="warning.main">
              5
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Pending
            </Typography>
          </Paper>
          <Paper
            elevation={0}
            sx={{
              flex: 1,
              p: 1.5,
              textAlign: "center",
              bgcolor: alpha(theme.palette.success.main, 0.08),
              borderRadius: 2,
            }}
          >
            <Typography variant="h5" fontWeight={700} color="success.main">
              12
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Completed
            </Typography>
          </Paper>
        </Box>
      </Box>

      {/* Logout Button */}
      <Box sx={{ mt: "auto", p: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          color="error"
          startIcon={<LogoutIcon />}
          onClick={() => logout(navigate)}
          sx={{
            borderRadius: 2,
            py: 1.2,
            fontWeight: 600,
            borderWidth: 2,
          }}
        >
          Logout
        </Button>
      </Box>
    </Drawer>
  );
};

// Main Layout Component
export default function PickupPersonLayout() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [notificationsAnchor, setNotificationsAnchor] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentPath = location.pathname;
  const pageTitle = getPageTitle(currentPath);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* App Bar */}
      <AppBar
        position="sticky"
        elevation={scrolled ? 4 : 0}
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
          transition: "all 0.3s ease",
          borderBottom: scrolled ? "none" : `1px solid ${alpha("#fff", 0.1)}`,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ py: 1, px: { xs: 0 } }}>
            {/* Mobile Menu Button */}
            {isMobile && (
              <IconButton
                color="inherit"
                edge="start"
                onClick={() => setMobileOpen(true)}
                sx={{ mr: 1 }}
              >
                <MenuIcon />
              </IconButton>
            )}

            {/* Logo */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                cursor: "pointer",
              }}
              onClick={() => navigate("/pickup-person/dashboard")}
            >
              <Avatar
                sx={{
                  bgcolor: alpha("#fff", 0.2),
                  width: 40,
                  height: 40,
                }}
              >
                <RecycleIcon />
              </Avatar>
              {!isMobile && (
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{ lineHeight: 1.2, letterSpacing: "-0.02em" }}
                  >
                    E-Waste
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      opacity: 0.85,
                      fontSize: "0.7rem",
                      letterSpacing: "0.05em",
                    }}
                  >
                    PICKUP PORTAL
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Desktop Navigation */}
            {!isMobile && (
              <Box sx={{ display: "flex", ml: 4 }}>
                {NAV_ITEMS.map((item) => (
                  <NavButton
                    key={item.path}
                    item={item}
                    isActive={currentPath === item.path}
                    onClick={() => navigate(item.path)}
                  />
                ))}
              </Box>
            )}

            <Box sx={{ flexGrow: 1 }} />

            {/* Status Indicator */}
            {!isMobile && (
              <Chip
                icon={<SpeedIcon sx={{ fontSize: 16 }} />}
                label="On Duty"
                size="small"
                sx={{
                  bgcolor: alpha("#fff", 0.15),
                  color: "white",
                  fontWeight: 600,
                  mr: 2,
                  "& .MuiChip-icon": { color: "#4ade80" },
                }}
              />
            )}

            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton
                color="inherit"
                onClick={(e) => setNotificationsAnchor(e.currentTarget)}
                sx={{
                  bgcolor: alpha("#fff", 0.1),
                  mr: 1,
                  "&:hover": { bgcolor: alpha("#fff", 0.2) },
                }}
              >
                <Badge badgeContent={2} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* User Menu - Simplified to just icon */}
            <Tooltip title="Account">
              <IconButton
                onClick={(e) => setUserMenuAnchor(e.currentTarget)}
                sx={{
                  bgcolor: alpha("#fff", 0.1),
                  "&:hover": { bgcolor: alpha("#fff", 0.2) },
                }}
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: alpha("#fff", 0.25),
                  }}
                >
                  <PersonIcon sx={{ fontSize: 20 }} />
                </Avatar>
              </IconButton>
            </Tooltip>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Breadcrumbs */}
      <Box
        sx={{
          bgcolor: alpha(theme.palette.success.main, 0.03),
          borderBottom: `1px solid ${theme.palette.divider}`,
          py: 1.5,
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              sx={{ "& .MuiBreadcrumbs-separator": { mx: 1 } }}
            >
              <Link
                underline="hover"
                color="inherit"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/pickup-person/dashboard");
                }}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  fontSize: "0.875rem",
                }}
              >
                <HomeIcon sx={{ fontSize: 18 }} />
                Home
              </Link>
              <Typography
                color="text.primary"
                fontWeight={600}
                sx={{ fontSize: "0.875rem" }}
              >
                {pageTitle}
              </Typography>
            </Breadcrumbs>

            {/* Date Display */}
            {!isMobile && (
              <Typography variant="body2" color="text.secondary">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Typography>
            )}
          </Box>
        </Container>
      </Box>

      {/* Mobile Drawer */}
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navigate={navigate}
        currentPath={currentPath}
      />

      {/* User Menu */}
      <UserMenu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={() => setUserMenuAnchor(null)}
        navigate={navigate}
      />

      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationsAnchor}
        open={Boolean(notificationsAnchor)}
        onClose={() => setNotificationsAnchor(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{
          sx: {
            mt: 1.5,
            borderRadius: 3,
            minWidth: 320,
            maxWidth: 360,
          },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography variant="subtitle1" fontWeight={600}>
            Notifications
          </Typography>
        </Box>

        <MenuItem sx={{ py: 1.5 }}>
          <ListItemIcon>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.info.main, 0.1),
                width: 40,
                height: 40,
              }}
            >
              <TruckIcon color="info" fontSize="small" />
            </Avatar>
          </ListItemIcon>
          <Box sx={{ ml: 1 }}>
            <Typography variant="body2" fontWeight={500}>
              New pickup assigned
            </Typography>
            <Typography variant="caption" color="text.secondary">
              2 minutes ago
            </Typography>
          </Box>
        </MenuItem>

        <MenuItem sx={{ py: 1.5 }}>
          <ListItemIcon>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.success.main, 0.1),
                width: 40,
                height: 40,
              }}
            >
              <CheckCircleIcon color="success" fontSize="small" />
            </Avatar>
          </ListItemIcon>
          <Box sx={{ ml: 1 }}>
            <Typography variant="body2" fontWeight={500}>
              Pickup confirmed
            </Typography>
            <Typography variant="caption" color="text.secondary">
              15 minutes ago
            </Typography>
          </Box>
        </MenuItem>

        <Divider />

        <Box sx={{ p: 1 }}>
          <Button
            fullWidth
            size="small"
            color="success"
            sx={{ borderRadius: 2 }}
          >
            View All Notifications
          </Button>
        </Box>
      </Menu>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: alpha(theme.palette.success.main, 0.02),
        }}
      >
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Fade in timeout={300}>
            <Box>
              <Outlet />
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 2,
          px: 3,
          mt: "auto",
          bgcolor: "background.paper",
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              © 2024 E-Waste Management System. All rights reserved.
            </Typography>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Link
                href="#"
                underline="hover"
                color="text.secondary"
                variant="body2"
              >
                Help
              </Link>
              <Link
                href="#"
                underline="hover"
                color="text.secondary"
                variant="body2"
              >
                Support
              </Link>
              <Link
                href="#"
                underline="hover"
                color="text.secondary"
                variant="body2"
              >
                Privacy
              </Link>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}