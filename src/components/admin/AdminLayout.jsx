import React from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import { Box } from "@mui/material";


export default function AdminLayout({ children }) {
  return (
    <>
      <AdminSidebar />
      <AdminTopbar />

      <Box
        sx={{
          marginLeft: "260px",
          marginTop: "80px",
          padding: "20px",
          minHeight: "calc(100vh - 80px)",
          background: "#F5F6FA",
        }}
      >
        {children}
      </Box>
    </>
  );
}
