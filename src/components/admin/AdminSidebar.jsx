import React from "react";
import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Typography,
  Divider,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Logout as LogoutIcon,
  Recycling as RecyclingIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";

export default function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { label: "Dashboard", icon: <DashboardIcon />, path: "/admin/dashboard" },
    { label: "Pickup Requests", icon: <AssignmentIcon />, path: "/admin/requests" },
    { label: "Inventory", icon: <InventoryIcon />, path: "/admin/inventory" },
    { label: "Users", icon: <PeopleIcon />, path: "/admin/users" },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <Box
      sx={{
        width: 260,
        height: "100vh",
        background: "linear-gradient(180deg, #1a1f2e 0%, #151922 100%)",
        color: "#fff",
        position: "fixed",
        left: 0,
        top: 0,
        display: "flex",
        flexDirection: "column",
        boxShadow: "4px 0 20px rgba(0, 0, 0, 0.15)",
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          p: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Avatar
          sx={{
            width: 45,
            height: 45,
            background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
          }}
        >
          <RecyclingIcon />
        </Avatar>
        <Box>
          <Typography variant="h6" fontWeight={700}>
            E-Waste
          </Typography>
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.5)" }}>
            Admin Panel
          </Typography>
        </Box>
      </Box>

      {/* Menu Items */}
      <List sx={{ flex: 1, py: 2 }}>
        {menuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <ListItemButton
              key={item.label}
              onClick={() => navigate(item.path)}
              sx={{
                mx: 1.5,
                mb: 0.5,
                borderRadius: 2,
                transition: "all 0.2s ease",
                background: active
                  ? "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)"
                  : "transparent",
                "&:hover": {
                  background: active
                    ? "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)"
                    : "rgba(255, 255, 255, 0.08)",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: active ? "#fff" : "rgba(255, 255, 255, 0.7)",
                  minWidth: 40,
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: active ? 600 : 400,
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* Logout */}
      <Box sx={{ p: 1.5, borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            color: "#f87171",
            "&:hover": {
              background: "rgba(239, 68, 68, 0.15)",
            },
          }}
        >
          <ListItemIcon sx={{ color: "#f87171", minWidth: 40 }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText
            primary="Logout"
            primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );
}