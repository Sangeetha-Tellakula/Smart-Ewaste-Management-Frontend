import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Box
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AdminTopbar() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = async () => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    if (!token || !email) return;

    try {
      const res = await axios.get("http://localhost:8080/notifications/unread", {
        params: { email },
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnreadCount(res.data);
    } catch (err) {
      console.error("Failed to load unread notifications", err);
    }
  };

  useEffect(() => {
    fetchUnread();
  }, []);

  return (
    <AppBar
      position="fixed"
      sx={{
        background: "#ffffff",
        color: "#1E2A38",
        boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
        marginLeft: "260px",
        width: "calc(100% - 260px)",
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6" fontWeight={700}>
          Admin Dashboard
        </Typography>

        {/* 🔔 Notification Bell */}
        <Box>
          <IconButton color="inherit" onClick={() => navigate("/admin/notifications")}>
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
