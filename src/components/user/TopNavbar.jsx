import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function TopNavbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        background: "#27ae60",
        paddingX: 2,
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        
        {/* Logo */}
        <Typography
          variant="h5"
          fontWeight={700}
          sx={{ cursor: "pointer" }}
          onClick={() => navigate("/dashboard")}
        >
          E-Waste
        </Typography>

        {/* Navigation Buttons */}
        <Box>
          <Button color="inherit" onClick={() => navigate("/dashboard")}>
            Dashboard
          </Button>
          <Button color="inherit" onClick={() => navigate("/pickup")}>
            Pickup Request
          </Button>
          <Button color="inherit" onClick={() => navigate("/requests")}>
            My Requests
          </Button>
          <Button color="inherit" onClick={logout}>
            Logout
          </Button>
        </Box>

      </Toolbar>
    </AppBar>
  );
}
