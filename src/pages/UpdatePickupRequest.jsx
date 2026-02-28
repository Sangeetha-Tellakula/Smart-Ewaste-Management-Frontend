import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  MenuItem,
  Paper
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import bg from "../assets/ewaste-bg.png";

export default function UpdatePickupRequest() {
  const { id } = useParams(); // request ID from URL
  const navigate = useNavigate();

  const [form, setForm] = useState({
    wasteType: "",
    weight: "",
    fullAddress: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const wasteTypes = [
    "Mobile Phone",
    "Laptop",
    "Television",
    "Refrigerator",
    "Battery",
    "Mixed E-Waste",
  ];

  // Load existing request data
  useEffect(() => {
    fetch(`http://localhost:8080/pickup/${id}`, {
      headers: {
        Authorization: "Bearer " + token,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm({
          wasteType: data.wasteType,
          weight: data.weight,
          fullAddress: data.fullAddress,
          pincode: data.pincode,
        });
        setLoading(false);
      })
      .catch((err) => {
        alert("Failed to load request");
        console.log(err);
        navigate("/my-requests");
      });
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      const res = await fetch(`http://localhost:8080/pickup/update/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to update request");

      alert("Pickup request updated successfully!");
      navigate("/my-requests");
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Box
      sx={{
        width: "100%",
        height: "calc(100vh - 70px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        padding: 2,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          width: "100%",
          maxWidth: 520,
          padding: 4,
          borderRadius: 4,
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.90)",
          boxShadow: "0px 8px 25px rgba(0,0,0,0.25)",
        }}
      >
        <Typography
          variant="h4"
          fontWeight={700}
          textAlign="center"
          color="#27ae60"
        >
          Update Request
        </Typography>

        <Typography textAlign="center" mb={3} color="gray">
          Modify your pickup request details
        </Typography>

        <TextField
          select
          fullWidth
          margin="normal"
          label="Waste Type"
          name="wasteType"
          value={form.wasteType}
          onChange={handleChange}
        >
          {wasteTypes.map((item) => (
            <MenuItem key={item} value={item}>
              {item}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          fullWidth
          margin="normal"
          label="Weight (kg)"
          type="number"
          name="weight"
          value={form.weight}
          onChange={handleChange}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Full Address"
          name="fullAddress"
          multiline
          rows={2}
          value={form.fullAddress}
          onChange={handleChange}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Pincode"
          name="pincode"
          value={form.pincode}
          onChange={handleChange}
        />

        <Button
          fullWidth
          variant="contained"
          sx={{
            mt: 3,
            py: 1.3,
            fontWeight: 600,
            fontSize: 16,
            background: "#27ae60",
            ":hover": { background: "#1f8f50" },
          }}
          onClick={handleSubmit}
        >
          UPDATE REQUEST
        </Button>
      </Paper>
    </Box>
  );
}
