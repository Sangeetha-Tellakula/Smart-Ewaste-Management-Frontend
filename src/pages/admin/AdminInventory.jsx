import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  IconButton,
  Divider,
  CircularProgress,
  Avatar,
  Chip,
  Tooltip,
  Stack,
  LinearProgress,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  alpha,
  InputAdornment,
  TextField,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import InventoryForm from "../../components/admin/InventoryForm";
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Inventory as InventoryIcon,
  Scale,
  Category,
  Refresh,
  Search,
  TrendingUp,
  Warehouse,
  Assignment,
  CalendarToday,
  Notes,
  Visibility,
} from "@mui/icons-material";
import { format } from "date-fns";

// ==================== CONSTANTS ====================
const COLORS = {
  primary: "#6366F1",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",
  purple: "#8B5CF6",
  pink: "#EC4899",
};

const GRADIENTS = {
  primary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  success: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
  warning: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
  danger: "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
  info: "linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)",
  purple: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
  dark: "linear-gradient(135deg, #1F2937 0%, #111827 100%)",
};

const PIE_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EC4899", "#3B82F6", "#8B5CF6", "#EF4444", "#14B8A6"];

// ==================== CUSTOM TOOLTIP ====================
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <Paper
        elevation={8}
        sx={{
          p: 2,
          borderRadius: 3,
          background: "rgba(255,255,255,0.98)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(0,0,0,0.05)",
        }}
      >
        <Typography variant="subtitle2" fontWeight={700}>
          {payload[0].name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Weight: <strong>{payload[0].value} kg</strong>
        </Typography>
      </Paper>
    );
  }
  return null;
};

// ==================== STAT CARD ====================
const StatCard = ({ title, value, subtitle, icon, gradient, color }) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      borderRadius: 4,
      background: gradient,
      color: "white",
      position: "relative",
      overflow: "hidden",
      height: "100%",
      minHeight: 140,
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: `0 20px 40px ${alpha(color, 0.4)}`,
      },
    }}
  >
    <Box
      sx={{
        position: "absolute",
        top: -30,
        right: -30,
        width: 120,
        height: 120,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.1)",
      }}
    />
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <Box>
        <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="h4" fontWeight={800}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      <Avatar
        sx={{
          width: 52,
          height: 52,
          bgcolor: "rgba(255,255,255,0.2)",
          backdropFilter: "blur(10px)",
        }}
      >
        {icon}
      </Avatar>
    </Box>
  </Paper>
);

// ==================== CHART CARD ====================
const ChartCard = ({ title, subtitle, icon, children, height = 280 }) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      borderRadius: 4,
      border: "1px solid",
      borderColor: "divider",
      height: "100%",
    }}
  >
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
      <Avatar sx={{ width: 40, height: 40, background: GRADIENTS.primary }}>
        {icon}
      </Avatar>
      <Box>
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
    <Box sx={{ height }}>{children}</Box>
  </Paper>
);

// ==================== MAIN COMPONENT ====================
export default function AdminInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalWeight, setTotalWeight] = useState(0);
  const [summary, setSummary] = useState({});
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: "" });
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const token = localStorage.getItem("token");

  // ==================== FETCH DATA ====================
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [allRes, weightRes, sumRes] = await Promise.all([
        axios.get("http://localhost:8080/admin/inventory", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:8080/admin/inventory/total-weight", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:8080/admin/inventory/summary", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setItems(allRes.data || []);
      setTotalWeight(weightRes.data || 0);
      setSummary(sumRes.data || {});
    } catch (err) {
      console.error(err);
      setSnackbar({
        open: true,
        message: "Failed to fetch inventory data",
        severity: "error",
      });
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ==================== DELETE HANDLER ====================
  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:8080/admin/inventory/delete/${deleteDialog.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSnackbar({
        open: true,
        message: "Item deleted successfully",
        severity: "success",
      });
      fetchAll();
    } catch (err) {
      console.error(err);
      setSnackbar({
        open: true,
        message: "Failed to delete item",
        severity: "error",
      });
    }
    setDeleteDialog({ open: false, id: null, name: "" });
  };

  const openDeleteDialog = (row) => {
    setDeleteDialog({ open: true, id: row.id, name: row.wasteType });
  };

  // ==================== EDIT HANDLER ====================
  const handleEdit = (row) => {
    setEditing(row);
    setOpenForm(true);
  };

  // ==================== VIEW DETAILS ====================
  const handleViewDetails = (row) => {
    setSelectedItem(row);
    setDetailsOpen(true);
  };

  // ==================== CHART DATA ====================
  const pieData = Object.entries(summary).map(([k, v]) => ({ name: k, value: v }));

  const barData = Object.entries(summary)
    .map(([k, v]) => ({ name: k, weight: v }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6);

  // ==================== FILTERED ITEMS ====================
  const filteredItems = items.filter(
    (item) =>
      item.wasteType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.notes?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ==================== COLUMNS ====================
  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 80,
      renderCell: (params) => (
        <Chip
          label={`#${params.value}`}
          size="small"
          sx={{
            bgcolor: alpha(COLORS.primary, 0.1),
            color: COLORS.primary,
            fontWeight: 600,
          }}
        />
      ),
    },
    {
      field: "wasteType",
      headerName: "Waste Type",
      width: 180,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: alpha(COLORS.purple, 0.1),
              color: COLORS.purple,
            }}
          >
            <Category sx={{ fontSize: 16 }} />
          </Avatar>
          <Typography variant="body2" fontWeight={500}>
            {params.value || "N/A"}
          </Typography>
        </Box>
      ),
    },
    {
      field: "weight",
      headerName: "Weight",
      width: 130,
      renderCell: (params) => (
        <Chip
          icon={<Scale sx={{ fontSize: 14 }} />}
          label={`${params.value || 0} kg`}
          size="small"
          sx={{
            bgcolor: alpha(COLORS.success, 0.1),
            color: COLORS.success,
            fontWeight: 600,
            "& .MuiChip-icon": { color: COLORS.success },
          }}
        />
      ),
    },
    {
      field: "quantity",
      headerName: "Quantity",
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value || 0}
          size="small"
          sx={{ bgcolor: "#f5f5f5", fontWeight: 600 }}
        />
      ),
    },
    {
      field: "notes",
      headerName: "Notes",
      width: 220,
      renderCell: (params) => (
        <Tooltip title={params.value || "No notes"}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              maxWidth: 200,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {params.value || "—"}
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: "addedAt",
      headerName: "Added At",
      width: 170,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <CalendarToday sx={{ fontSize: 14, color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            {params.row?.addedAt
              ? format(new Date(params.row.addedAt), "MMM dd, yyyy HH:mm")
              : "—"}
          </Typography>
        </Box>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 160,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <Tooltip title="View Details">
            <IconButton
              size="small"
              onClick={() => handleViewDetails(params.row)}
              sx={{
                bgcolor: alpha(COLORS.info, 0.1),
                color: COLORS.info,
                "&:hover": { bgcolor: COLORS.info, color: "white" },
              }}
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton
              size="small"
              onClick={() => handleEdit(params.row)}
              sx={{
                bgcolor: alpha(COLORS.warning, 0.1),
                color: COLORS.warning,
                "&:hover": { bgcolor: COLORS.warning, color: "white" },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              size="small"
              onClick={() => openDeleteDialog(params.row)}
              sx={{
                bgcolor: alpha(COLORS.danger, 0.1),
                color: COLORS.danger,
                "&:hover": { bgcolor: COLORS.danger, color: "white" },
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  // ==================== RENDER ====================
  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)",
      }}
    >
      {/* ==================== HEADER ==================== */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", md: "center" },
          mb: 4,
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              background: GRADIENTS.primary,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 0.5,
            }}
          >
            Inventory Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Track and manage all e-waste inventory items
          </Typography>
        </Box>

        <Stack direction="row" spacing={2}>
          <Tooltip title="Refresh Data">
            <IconButton
              onClick={fetchAll}
              sx={{
                bgcolor: "white",
                border: "1px solid",
                borderColor: "divider",
                "&:hover": {
                  bgcolor: COLORS.primary,
                  color: "white",
                  transform: "rotate(180deg)",
                },
                transition: "all 0.3s ease",
              }}
            >
              <Refresh />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null);
              setOpenForm(true);
            }}
            sx={{
              borderRadius: 3,
              textTransform: "none",
              background: GRADIENTS.primary,
              boxShadow: `0 4px 14px ${alpha(COLORS.primary, 0.4)}`,
              px: 3,
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: `0 6px 20px ${alpha(COLORS.primary, 0.5)}`,
              },
            }}
          >
            Add Item
          </Button>
        </Stack>
      </Box>

      {/* ==================== STAT CARDS ==================== */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Weight"
            value={`${totalWeight.toLocaleString()} kg`}
            subtitle="All inventory items"
            icon={<Scale sx={{ fontSize: 24 }} />}
            gradient={GRADIENTS.dark}
            color="#1F2937"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Items"
            value={items.length}
            subtitle="In inventory"
            icon={<Warehouse sx={{ fontSize: 24 }} />}
            gradient={GRADIENTS.info}
            color={COLORS.info}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Categories"
            value={Object.keys(summary).length}
            subtitle="Waste types"
            icon={<Category sx={{ fontSize: 24 }} />}
            gradient={GRADIENTS.purple}
            color={COLORS.purple}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Avg Weight"
            value={`${items.length ? Math.round(totalWeight / items.length) : 0} kg`}
            subtitle="Per item"
            icon={<TrendingUp sx={{ fontSize: 24 }} />}
            gradient={GRADIENTS.success}
            color={COLORS.success}
          />
        </Grid>
      </Grid>

      {/* ==================== CHARTS ROW ==================== */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={5}>
          <ChartCard
            title="Category Distribution"
            subtitle="Weight by waste type"
            icon={<Category sx={{ fontSize: 20 }} />}
          >
            {pieData.length === 0 ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                }}
              >
                <Avatar sx={{ width: 60, height: 60, bgcolor: "#f5f5f5", mb: 2 }}>
                  <InventoryIcon sx={{ fontSize: 30, color: "#ccc" }} />
                </Avatar>
                <Typography color="text.secondary">No inventory data</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={{ stroke: "#999", strokeWidth: 1 }}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.1))" }}
                      />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <ChartCard
            title="Top Categories"
            subtitle="Highest weight by category"
            icon={<Assignment sx={{ fontSize: 20 }} />}
          >
            {barData.length === 0 ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                }}
              >
                <Avatar sx={{ width: 60, height: 60, bgcolor: "#f5f5f5", mb: 2 }}>
                  <InventoryIcon sx={{ fontSize: 30, color: "#ccc" }} />
                </Avatar>
                <Typography color="text.secondary">No inventory data</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#666", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#666", fontSize: 12 }}
                    label={{ value: "kg", angle: -90, position: "insideLeft" }}
                  />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Bar dataKey="weight" radius={[8, 8, 0, 0]} barSize={50}>
                    {barData.map((entry, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </Grid>
      </Grid>

      {/* ==================== DATA GRID ==================== */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
        }}
      >
        {/* Filter Bar */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid",
            borderColor: "divider",
            bgcolor: "#f8f9fa",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ width: 40, height: 40, background: GRADIENTS.primary }}>
              <InventoryIcon sx={{ fontSize: 20 }} />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Inventory Items
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {filteredItems.length} items found
              </Typography>
            </Box>
          </Box>

          <TextField
            size="small"
            placeholder="Search inventory..."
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
              minWidth: 250,
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                bgcolor: "white",
              },
            }}
          />
        </Box>

        {loading && (
          <LinearProgress
            sx={{
              "& .MuiLinearProgress-bar": {
                background: GRADIENTS.primary,
              },
            }}
          />
        )}

        <DataGrid
          rows={filteredItems.map((r, i) => ({ id: r.id ?? i, ...r }))}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[5, 10, 20, 50]}
          disableSelectionOnClick
          autoHeight
          sx={{
            border: "none",
            minHeight: 400,
            "& .MuiDataGrid-columnHeaders": {
              bgcolor: "white",
              borderBottom: "2px solid",
              borderColor: "divider",
            },
            "& .MuiDataGrid-columnHeaderTitle": {
              fontWeight: 700,
              color: "#374151",
            },
            "& .MuiDataGrid-row": {
              "&:hover": {
                bgcolor: alpha(COLORS.primary, 0.04),
              },
            },
            "& .MuiDataGrid-cell": {
              borderBottom: "1px solid",
              borderColor: alpha("#000", 0.06),
            },
            "& .MuiDataGrid-footerContainer": {
              borderTop: "2px solid",
              borderColor: "divider",
              bgcolor: "#f8f9fa",
            },
          }}
        />
      </Paper>

      {/* ==================== INVENTORY FORM ==================== */}
      <InventoryForm
        open={openForm}
        onClose={() => {
          setOpenForm(false);
          setEditing(null);
        }}
        onSaved={() => {
          setOpenForm(false);
          setEditing(null);
          fetchAll();
          setSnackbar({
            open: true,
            message: editing ? "Item updated successfully!" : "Item added successfully!",
            severity: "success",
          });
        }}
        initial={editing}
      />

      {/* ==================== DELETE CONFIRMATION ==================== */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null, name: "" })}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar sx={{ bgcolor: alpha(COLORS.danger, 0.1), color: COLORS.danger }}>
              <DeleteIcon />
            </Avatar>
            <Typography variant="h6" fontWeight={700}>
              Confirm Delete
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete{" "}
            <strong>"{deleteDialog.name}"</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button
            onClick={() => setDeleteDialog({ open: false, id: null, name: "" })}
            sx={{ borderRadius: 2, textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              background: GRADIENTS.danger,
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* ==================== DETAILS DIALOG ==================== */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}
      >
        <Box sx={{ background: GRADIENTS.primary, color: "white", p: 3 }}>
          <Typography variant="h5" fontWeight={700}>
            Item Details
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            #{selectedItem?.id || "N/A"}
          </Typography>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {selectedItem && (
            <Grid container spacing={3}>
              <Grid item xs={6}>
                <Typography variant="overline" color="text.secondary">
                  Waste Type
                </Typography>
                <Typography variant="h6" fontWeight={600}>
                  {selectedItem.wasteType || "Unknown"}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="overline" color="text.secondary">
                  Weight
                </Typography>
                <Typography variant="h6" fontWeight={600}>
                  {selectedItem.weight || 0} kg
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="overline" color="text.secondary">
                  Quantity
                </Typography>
                <Typography variant="h6" fontWeight={600}>
                  {selectedItem.quantity || 0}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="overline" color="text.secondary">
                  Added At
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {selectedItem.addedAt
                    ? format(new Date(selectedItem.addedAt), "MMM dd, yyyy HH:mm")
                    : "N/A"}
                </Typography>
              </Grid>
              {selectedItem.notes && (
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="overline" color="text.secondary">
                    Notes
                  </Typography>
                  <Paper
                    sx={{
                      p: 2,
                      mt: 1,
                      bgcolor: "#f8f9fa",
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="body1">{selectedItem.notes}</Typography>
                  </Paper>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, borderTop: "1px solid", borderColor: "divider", gap: 1 }}>
          <Button
            onClick={() => setDetailsOpen(false)}
            sx={{ borderRadius: 2, textTransform: "none" }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => {
              setDetailsOpen(false);
              handleEdit(selectedItem);
            }}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              background: GRADIENTS.warning,
            }}
          >
            Edit Item
          </Button>
        </DialogActions>
      </Dialog>

      {/* ==================== SNACKBAR ==================== */}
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
            fontWeight: 500,
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}