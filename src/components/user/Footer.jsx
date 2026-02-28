import { Box, Typography, Link } from "@mui/material";
import RecyclingIcon from "@mui/icons-material/Recycling";

export default function Footer() {
  return (
    <Box
      sx={{
        backgroundColor: "#2ecc71",
        padding: "20px",
        textAlign: "center",
        marginTop: "40px",
        color: "white",
        boxShadow: "0px -2px 10px rgba(0,0,0,0.1)",
      }}
    >
      <RecyclingIcon sx={{ fontSize: 32, color: "white" }} />

      <Typography variant="h6" fontWeight={700} mt={1}>
        E-Waste Management System
      </Typography>

      <Typography variant="body2" sx={{ opacity: 0.9 }}>
        Helping create a cleaner, greener future ♻️
      </Typography>

      <Typography variant="body2" mt={1}>
        © {new Date().getFullYear()} E-Waste App. All rights reserved.
      </Typography>

      <Box sx={{ mt: 1 }}>
        <Link
          href="#"
          underline="none"
          color="white"
          sx={{ mx: 1, fontWeight: 600 }}
        >
          Privacy
        </Link>
        |
        <Link
          href="#"
          underline="none"
          color="white"
          sx={{ mx: 1, fontWeight: 600 }}
        >
          Terms
        </Link>
      </Box>
    </Box>
  );
}
