import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Box,
  TextField,
  Button,
  Stack,
  Typography,
  Avatar,
  MenuItem,
  InputAdornment,
  alpha,
  IconButton,
} from "@mui/material";
import {
  Inventory,
  Scale,
  Category,
  Notes,
  Close,
  Save,
  Add,
} from "@mui/icons-material";
import axios from "axios";

// ==================== CONSTANTS ====================
const GRADIENTS = {
  primary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  success: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
};

const WASTE_TYPES = [
  "Electronics",
  "Batteries",
  "Appliances",
  "Cables",
  "Monitors",
  "Computers",
  "Mobile Phones",
  "Printers",
  "Other",
];

// ==================== MAIN COMPONENT ====================
export default function InventoryForm({ open, onClose, onSaved, initial }) {
  const [wasteType, setWasteType] = useState("");
  const [weight, setWeight] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const token = localStorage.getItem("token");

  // ==================== RESET FORM ====================
  useEffect(() => {
    if (initial) {
      setWasteType(initial.wasteType || "");
      setWeight(initial.weight || 0);
      setQuantity(initial.quantity || 1);
      setNotes(initial.notes || "");
    } else {
      setWasteType("");
      setWeight(0);
      setQuantity(1);
      setNotes("");
    }
    setErrors({});
  }, [initial, open]);

  // ==================== VALIDATE ====================
  const validate = () => {
    const newErrors = {};
    if (!wasteType.trim()) newErrors.wasteType = "Waste type is required";
    if (weight <= 0) newErrors.weight = "Weight must be greater than 0";
    if (quantity < 1) newErrors.quantity = "Quantity must be at least 1";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ==================== SAVE HANDLER ====================
  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    const payload = { wasteType, weight, quantity, notes };

    try {
      if (initial && initial.id) {
        await axios.put(
          `http://localhost:8080/admin/inventory/update/${initial.id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          `http://localhost:8080/admin/inventory/add`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      onSaved();
    } catch (err) {
      console.error(err);
      setErrors({ submit: "Failed to save item. Please try again." });
    }
    setLoading(false);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
        },
      }}
    >
      {/* ==================== HEADER ==================== */}
      <Box
        sx={{
          background: GRADIENTS.primary,
          color: "white",
          p: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Avatar
            sx={{
              bgcolor: "rgba(255,255,255,0.2)",
              backdropFilter: "blur(10px)",
            }}
          >
            {initial ? <Inventory /> : <Add />}
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {initial ? "Edit Inventory Item" : "Add Inventory Item"}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {initial ? `Editing item #${initial.id}` : "Create a new inventory entry"}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: "white" }}>
          <Close />
        </IconButton>
      </Box>

      {/* ==================== FORM CONTENT ==================== */}
      <DialogContent sx={{ p: 4 }}>
        <Stack spacing={3}>
          {/* Waste Type */}
          <TextField
            select
            label="Waste Type"
            value={wasteType}
            onChange={(e) => setWasteType(e.target.value)}
            error={!!errors.wasteType}
            helperText={errors.wasteType}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Category sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
              },
            }}
          >
            {WASTE_TYPES.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </TextField>

          {/* Weight & Quantity Row */}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Weight (kg)"
              type="number"
              value={weight}
              onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
              error={!!errors.weight}
              helperText={errors.weight}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Scale sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
                inputProps: { min: 0, step: 0.1 },
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                },
              }}
            />

            <TextField
              label="Quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              error={!!errors.quantity}
              helperText={errors.quantity}
              fullWidth
              InputProps={{
                inputProps: { min: 1 },
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                },
              }}
            />
          </Stack>

          {/* Notes */}
          <TextField
            label="Notes (Optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth
            multiline
            rows={4}
            placeholder="Add any additional notes about this inventory item..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1.5 }}>
                  <Notes sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
              },
            }}
          />

          {/* Submit Error */}
          {errors.submit && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: alpha("#EF4444", 0.1),
                border: "1px solid",
                borderColor: alpha("#EF4444", 0.3),
              }}
            >
              <Typography color="error" variant="body2">
                {errors.submit}
              </Typography>
            </Box>
          )}
        </Stack>
      </DialogContent>

      {/* ==================== ACTIONS ==================== */}
      <DialogActions
        sx={{
          p: 3,
          borderTop: "1px solid",
          borderColor: "divider",
          gap: 1,
        }}
      >
        <Button
          onClick={onClose}
          disabled={loading}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            px: 3,
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading}
          startIcon={loading ? null : initial ? <Save /> : <Add />}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            background: initial ? GRADIENTS.success : GRADIENTS.primary,
            px: 4,
            "&:hover": {
              transform: "translateY(-2px)",
            },
            transition: "all 0.2s ease",
          }}
        >
          {loading ? "Saving..." : initial ? "Update Item" : "Add Item"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}