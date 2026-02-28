import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Chip,
  Button,
  Stack,
  MenuItem,
  TextField,
  Paper,
  Avatar,
  IconButton,
  Tooltip,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  LinearProgress,
  Snackbar,
  Alert,
  alpha,
  Divider,
  CircularProgress,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
} from "@mui/material";
import {
  Search,
  FilterList,
  Refresh,
  CheckCircle,
  Cancel,
  AccessTime,
  DeleteOutline,
  Visibility,
  Assignment,
  Scale,
  CalendarToday,
  Done,
  Close,
  Home,
  Schedule,
  Image as ImageIcon,
  EventAvailable,
  Block,
  Person,
  PersonOutline,
} from "@mui/icons-material";
import axios from "axios";
import { DataGrid } from "@mui/x-data-grid";
import { format } from "date-fns";
import LocalShipping from "@mui/icons-material/LocalShipping";


// ==================== CONSTANTS ====================
const COLORS = {
  completed: "#10B981",
  pending: "#F59E0B",
  cancelled: "#EF4444",
  rejected: "#8B5CF6",
  assigned: "#3B82F6",
  primary: "#6366F1",
  address: "#EC4899",
  IN_PROGRESS: "#9e5a06ff"
};

const GRADIENTS = {
  primary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  success: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
  warning: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
  danger: "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
  info: "linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)",
  purple: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
  pink: "linear-gradient(135deg, #EC4899 0%, #DB2777 100%)",
};

const STATUS_CONFIG = {
  PENDING: {
    color: "#F59E0B",
    bgColor: "#FFFBEB",
    icon: <AccessTime fontSize="small" />,
    label: "Pending",
  },
  ASSIGNED: {
    color: "#3B82F6",
    bgColor: "#EFF6FF",
    icon: <EventAvailable fontSize="small" />,
    label: "Assigned",
  },
  APPROVED: {
    color: "#3B82F6",
    bgColor: "#EFF6FF",
    icon: <EventAvailable fontSize="small" />,
    label: "Assigned",
  },
  COMPLETED: {
    color: "#10B981",
    bgColor: "#ECFDF5",
    icon: <CheckCircle fontSize="small" />,
    label: "Completed",
  },
  CANCELLED: {
    color: "#EF4444",
    bgColor: "#FEF2F2",
    icon: <Cancel fontSize="small" />,
    label: "Cancelled",
  },
  REJECTED: {
    color: "#8B5CF6",
    bgColor: "#F5F3FF",
    icon: <DeleteOutline fontSize="small" />,
    label: "Rejected",
  },
   IN_PROGRESS: {
    color: "#0EA5E9",
    bgColor: "#E0F2FE",
    icon: <LocalShipping fontSize="small" />,
    label: "In Progress",
  },
};

// ==================== SUMMARY CARD ====================
const SummaryCard = ({ title, value, icon, gradient }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5,
      borderRadius: 3,
      background: gradient,
      color: "white",
      position: "relative",
      overflow: "hidden",
      transition: "transform 0.3s ease",
      "&:hover": {
        transform: "translateY(-4px)",
      },
    }}
  >
    <Box
      sx={{
        position: "absolute",
        top: -20,
        right: -20,
        width: 80,
        height: 80,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.1)",
      }}
    />
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Box>
        <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="h4" fontWeight={800}>
          {value}
        </Typography>
      </Box>
      <Avatar sx={{ width: 48, height: 48, bgcolor: "rgba(255,255,255,0.2)" }}>
        {icon}
      </Avatar>
    </Box>
  </Paper>
);

// ==================== MAIN COMPONENT ====================
export default function AdminRequests() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageModel, setPageModel] = useState({ page: 0, pageSize: 10 });
  const [rowCount, setRowCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, id: null, action: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    assigned: 0,
    completed: 0,
  });

  // Scheduling state
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [scheduleRequest, setScheduleRequest] = useState(null);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [scheduling, setScheduling] = useState(false);

  // ==================== NEW: Pickup Person State ====================
  const [pickupPersons, setPickupPersons] = useState([]);
  const [selectedPickupPersonId, setSelectedPickupPersonId] = useState("");
  const [loadingPickupPersons, setLoadingPickupPersons] = useState(false);

  const token = localStorage.getItem("token");

  // ==================== NEW: Fetch Pickup Persons ====================
  const fetchPickupPersons = useCallback(async () => {
    setLoadingPickupPersons(true);
    try {
      const res = await axios.get("http://localhost:8080/admin/users/pickup-persons", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPickupPersons(res.data || []);
    } catch (err) {
      console.error("Failed to fetch pickup persons:", err);
      setSnackbar({
        open: true,
        message: "Failed to fetch pickup persons",
        severity: "error",
      });
      setPickupPersons([]);
    }
    setLoadingPickupPersons(false);
  }, [token]);

  // ==================== FETCH DATA ====================
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/admin/pickups", {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: pageModel.page,
          size: pageModel.pageSize,
          status: statusFilter !== "ALL" ? statusFilter : undefined,
          search: search || undefined,
        },
      });

      const page = res.data;
      const safeRows = (page.content || [])
        .filter((r) => r && typeof r === "object")
        .map((item, index) => ({
          id: item?.id ?? index,
          ...item,
        }));

      setRows(safeRows);
      setRowCount(page.totalElements || 0);

      const pending = safeRows.filter((r) => r.status === "PENDING").length;
      const assigned = safeRows.filter((r) => r.status === "APPROVED" || r.status === "ASSIGNED").length;
      const completed = safeRows.filter((r) => r.status === "COMPLETED").length;

      setStats({
        total: page.totalElements || 0,
        pending,
        assigned,
        completed,
      });
    } catch (err) {
      console.error("Fetch error:", err);
      setSnackbar({
        open: true,
        message: "Failed to fetch data",
        severity: "error",
      });
    }
    setLoading(false);
  }, [pageModel.page, pageModel.pageSize, statusFilter, search, token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ==================== STATUS UPDATE (For Reject & Complete) ====================
  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.patch(
        `http://localhost:8080/admin/pickups/${id}/status`,
        null,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { status: newStatus },
        }
      );

      const messages = {
        REJECTED: "Request rejected",
        COMPLETED: "Request marked as completed!",
      };

      setSnackbar({
        open: true,
        message: messages[newStatus] || "Status updated",
        severity: newStatus === "REJECTED" ? "warning" : "success",
      });

      fetchData();
    } catch (err) {
      console.error("Status update error:", err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Failed to update status",
        severity: "error",
      });
    }
    setConfirmDialog({ open: false, id: null, action: null });
  };

  // ==================== UPDATED: Open Schedule Dialog ====================
  const openScheduleDialog = (row) => {
    setScheduleRequest(row);
    setScheduledDate(row.preferredDate || "");
    setScheduledTime(row.preferredTime || "");
    setSelectedPickupPersonId(""); // Reset pickup person selection
    setScheduleDialogOpen(true);
    fetchPickupPersons(); // Fetch pickup persons when dialog opens
  };

  // ==================== UPDATED: Close Schedule Dialog ====================
  const closeScheduleDialog = () => {
    setScheduleDialogOpen(false);
    setScheduleRequest(null);
    setScheduledDate("");
    setScheduledTime("");
    setSelectedPickupPersonId(""); // Reset pickup person selection
  };

  // ==================== UPDATED: Assign & Schedule Pickup ====================
  const handleAssignPickup = async () => {
    // Validation
    if (!scheduleRequest) {
      setSnackbar({
        open: true,
        message: "No request selected",
        severity: "error",
      });
      return;
    }

    if (!scheduledDate) {
      setSnackbar({
        open: true,
        message: "Please select a scheduled date",
        severity: "warning",
      });
      return;
    }

    if (!scheduledTime) {
      setSnackbar({
        open: true,
        message: "Please select a scheduled time",
        severity: "warning",
      });
      return;
    }

    if (!selectedPickupPersonId) {
      setSnackbar({
        open: true,
        message: "Please select a pickup person",
        severity: "warning",
      });
      return;
    }

    setScheduling(true);
    try {
      await axios.patch(
        `http://localhost:8080/admin/pickups/${scheduleRequest.id}/assign`,
        null,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            scheduledDate,
            scheduledTime,
            pickupPersonId: selectedPickupPersonId, // Dynamic pickup person ID
          },
        }
      );

      setSnackbar({
        open: true,
        message: "Pickup assigned & scheduled successfully!",
        severity: "success",
      });

      closeScheduleDialog();
      fetchData(); // Refresh data to show updated status
    } catch (err) {
      console.error("Assignment error:", err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Assignment failed",
        severity: "error",
      });
    }
    setScheduling(false);
  };

  // ==================== VIEW DETAILS ====================
  const handleViewDetails = (row) => {
    setSelectedRequest(row);
    setDetailsOpen(true);
  };

  // ==================== CONFIRM ACTION ====================
  const openConfirmDialog = (id, action) => {
    setConfirmDialog({ open: true, id, action });
  };

  // ==================== FORMAT SCHEDULE TIME ====================
  const formatScheduleTime = (date, time) => {
    if (!date) return null;
    try {
      const formattedDate = format(new Date(date), "MMM dd");
      return time ? `${formattedDate}, ${time}` : formattedDate;
    } catch {
      return date;
    }
  };

  // ==================== HELPER: Get Pickup Person Name ====================
  const getPickupPersonName = (row) => {
    // Adjust based on your API response structure
    return row.pickupPersonName || row.assignedTo || null;
  };

  // ==================== COLUMNS ====================
  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 70,
      headerAlign: "center",
      align: "center",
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
      width: 130,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, height: "100%" }}>
          <Avatar
            sx={{
              width: 30,
              height: 30,
              bgcolor: alpha(COLORS.primary, 0.1),
              color: COLORS.primary,
            }}
          >
            <Assignment sx={{ fontSize: 14 }} />
          </Avatar>
          <Typography variant="body2" fontWeight={500} noWrap>
            {params.value || "N/A"}
          </Typography>
        </Box>
      ),
    },
    {
      field: "weight",
      headerName: "Weight",
      width: 90,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Chip
          icon={<Scale sx={{ fontSize: 14 }} />}
          label={`${params.value || 0} kg`}
          size="small"
          sx={{ bgcolor: "#f5f5f5", fontWeight: 500 }}
        />
      ),
    },
    {
      field: "fullAddress",
      headerName: "Pickup Address",
      width: 180,
      renderCell: (params) => (
        <Tooltip title={params.value || "No address"} arrow>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, height: "100%" }}>
            <Avatar
              sx={{
                width: 26,
                height: 26,
                bgcolor: alpha(COLORS.address, 0.1),
                color: COLORS.address,
              }}
            >
              <Home sx={{ fontSize: 14 }} />
            </Avatar>
            <Typography
              variant="body2"
              fontWeight={500}
              sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
            >
              {params.value || "No address"}
            </Typography>
          </Box>
        </Tooltip>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const config = STATUS_CONFIG[params.value] || STATUS_CONFIG.PENDING;
        return (
          <Chip
            icon={config.icon}
            label={config.label}
            size="small"
            sx={{
              bgcolor: config.bgColor,
              color: config.color,
              fontWeight: 600,
              "& .MuiChip-icon": { color: config.color },
            }}
          />
        );
      },
    },
    // ==================== NEW: Assigned To Column ====================
    {
      field: "pickupPersonName",
      headerName: "Assigned To",
      width: 140,
      renderCell: (params) => {
        const name = getPickupPersonName(params.row);
        if (!name) {
          return (
            <Typography variant="body2" color="text.disabled">
              Not assigned
            </Typography>
          );
        }
        return (
          <Tooltip title={name}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, height: "100%" }}>
              <Avatar
                sx={{
                  width: 26,
                  height: 26,
                  bgcolor: alpha(COLORS.assigned, 0.1),
                  color: COLORS.assigned,
                }}
              >
                <Person sx={{ fontSize: 14 }} />
              </Avatar>
              <Typography
                variant="body2"
                fontWeight={500}
                sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
              >
                {name}
              </Typography>
            </Box>
          </Tooltip>
        );
      },
    },
    {
      field: "scheduledInfo",
      headerName: "Scheduled",
      width: 140,
      renderCell: (params) => {
        const row = params.row;
        if (!row.scheduledDate) {
          return (
            <Typography variant="body2" color="text.disabled">
              Not scheduled
            </Typography>
          );
        }
        return (
          <Tooltip title={`${row.scheduledDate} at ${row.scheduledTime || "N/A"}`}>
            <Chip
              icon={<Schedule sx={{ fontSize: 14 }} />}
              label={formatScheduleTime(row.scheduledDate, row.scheduledTime)}
              size="small"
              sx={{
                bgcolor: alpha(COLORS.assigned, 0.1),
                color: COLORS.assigned,
                fontWeight: 500,
                "& .MuiChip-icon": { color: COLORS.assigned },
              }}
            />
          </Tooltip>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 280,
      sortable: false,
      filterable: false,
      renderCell: (params) => {
        const status = params.row.status;

        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              height: "100%",
              px: 0.5,
            }}
          >
            {/* Left side - Action buttons */}
            <Stack direction="row" spacing={1} alignItems="center">
              {status === "PENDING" && (
                <>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<Schedule />}
                    onClick={() => openScheduleDialog(params.row)}
                    sx={{
                      borderRadius: 2,
                      textTransform: "none",
                      fontSize: "0.75rem",
                      px: 1.5,
                      py: 0.5,
                      background: GRADIENTS.info,
                    }}
                  >
                    Assign
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<Block />}
                    onClick={() => openConfirmDialog(params.row.id, "REJECTED")}
                    sx={{
                      borderRadius: 2,
                      textTransform: "none",
                      fontSize: "0.75rem",
                      px: 1.5,
                      py: 0.5,
                    }}
                  >
                    Reject
                  </Button>
                </>
              )}

              {(status === "APPROVED" || status === "ASSIGNED") && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<Done />}
                  onClick={() => openConfirmDialog(params.row.id, "COMPLETED")}
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    fontSize: "0.75rem",
                    px: 1.5,
                    py: 0.5,
                    background: GRADIENTS.success,
                  }}
                >
                  Complete
                </Button>
              )}

              {status === "COMPLETED" && (
                <Chip
                  icon={<CheckCircle sx={{ fontSize: 16 }} />}
                  label="Done"
                  size="small"
                  sx={{
                    bgcolor: alpha(COLORS.completed, 0.1),
                    color: COLORS.completed,
                    fontWeight: 600,
                  }}
                />
              )}

              {(status === "CANCELLED" || status === "REJECTED") && (
                <Chip
                  icon={<Close sx={{ fontSize: 16 }} />}
                  label={status === "CANCELLED" ? "Cancelled" : "Rejected"}
                  size="small"
                  sx={{
                    bgcolor: alpha(COLORS.cancelled, 0.1),
                    color: COLORS.cancelled,
                    fontWeight: 600,
                  }}
                />
              )}
            </Stack>

            {/* Right side - View Details */}
            <Tooltip title="View Details">
              <IconButton
                size="small"
                onClick={() => handleViewDetails(params.row)}
                sx={{
                  bgcolor: alpha(COLORS.primary, 0.1),
                  color: COLORS.primary,
                  ml: "auto",
                  "&:hover": {
                    bgcolor: COLORS.primary,
                    color: "white",
                  },
                }}
              >
                <Visibility fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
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
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            background: GRADIENTS.primary,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            mb: 1,
          }}
        >
          Manage Pickup Requests
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Review, assign, and manage all e-waste pickup requests
        </Typography>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={6} md={3}>
          <SummaryCard
            title="Total Requests"
            value={stats.total}
            icon={<Assignment />}
            gradient="linear-gradient(135deg, #1F2937 0%, #111827 100%)"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <SummaryCard
            title="Pending"
            value={stats.pending}
            icon={<AccessTime />}
            gradient={GRADIENTS.warning}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <SummaryCard
            title="Assigned"
            value={stats.assigned}
            icon={<EventAvailable />}
            gradient={GRADIENTS.info}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <SummaryCard
            title="Completed"
            value={stats.completed}
            icon={<CheckCircle />}
            gradient={GRADIENTS.success}
          />
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
            alignItems: { xs: "stretch", md: "center" },
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ background: GRADIENTS.primary }}>
              <FilterList />
            </Avatar>
            <Typography variant="h6" fontWeight={600}>
              Filters
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ flex: 1, maxWidth: { md: 600 } }}
          >
            <TextField
              select
              label="Status"
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{
                minWidth: 160,
                "& .MuiOutlinedInput-root": { borderRadius: 3, bgcolor: "#f8f9fa" },
              }}
            >
              <MenuItem value="ALL">All Status</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="APPROVED">Assigned</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
              <MenuItem value="CANCELLED">Cancelled</MenuItem>
              <MenuItem value="REJECTED">Rejected</MenuItem>
            </TextField>

            <TextField
              placeholder="Search..."
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                flex: 1,
                minWidth: 200,
                "& .MuiOutlinedInput-root": { borderRadius: 3, bgcolor: "#f8f9fa" },
              }}
            />

            <Tooltip title="Refresh">
              <IconButton
                onClick={fetchData}
                sx={{
                  bgcolor: "white",
                  border: "1px solid",
                  borderColor: "divider",
                  "&:hover": { bgcolor: COLORS.primary, color: "white" },
                }}
              >
                <Refresh />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </Paper>

      {/* Data Grid */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
        }}
      >
        {loading && <LinearProgress />}
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          paginationMode="server"
          rowCount={rowCount}
          paginationModel={pageModel}
          onPaginationModelChange={setPageModel}
          pageSizeOptions={[5, 10, 20, 50]}
          disableRowSelectionOnClick
          autoHeight
          rowHeight={60}
          sx={{
            border: "none",
            minHeight: 500,
            "& .MuiDataGrid-columnHeaders": { bgcolor: "#f8f9fa" },
            "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 700 },
          }}
        />
      </Paper>

      {/* ==================== UPDATED: SCHEDULE DIALOG ==================== */}
      <Dialog
        open={scheduleDialogOpen}
        onClose={() => !scheduling && closeScheduleDialog()}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <Box sx={{ background: GRADIENTS.info, color: "white", p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar sx={{ bgcolor: "rgba(255,255,255,0.2)" }}>
              <Schedule />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Assign & Schedule Pickup
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Request #{scheduleRequest?.id}
              </Typography>
            </Box>
          </Box>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {scheduleRequest && (
            <Box>
              {/* Request Summary */}
              <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: "#f8f9fa", borderRadius: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Request Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Waste Type</Typography>
                    <Typography fontWeight={600}>{scheduleRequest.wasteType || "N/A"}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Weight</Typography>
                    <Typography fontWeight={600}>{scheduleRequest.weight || 0} kg</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary">Address</Typography>
                    <Typography fontWeight={600}>{scheduleRequest.fullAddress || "N/A"}</Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* User Preferred Schedule */}
              {(scheduleRequest.preferredDate || scheduleRequest.preferredTime) && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    mb: 3,
                    bgcolor: alpha(COLORS.pending, 0.1),
                    borderRadius: 2,
                    border: `1px solid ${alpha(COLORS.pending, 0.3)}`,
                  }}
                >
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    👤 User's Preferred Schedule
                  </Typography>
                  <Stack direction="row" spacing={4}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Date</Typography>
                      <Typography fontWeight={600}>{scheduleRequest.preferredDate || "Not specified"}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Time</Typography>
                      <Typography fontWeight={600}>{scheduleRequest.preferredTime || "Not specified"}</Typography>
                    </Box>
                  </Stack>
                </Paper>
              )}

              {/* ==================== NEW: Pickup Person Selection ==================== */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  mb: 3,
                  bgcolor: alpha(COLORS.primary, 0.05),
                  borderRadius: 2,
                  border: `1px solid ${alpha(COLORS.primary, 0.2)}`,
                }}
              >
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  👷 Select Pickup Person *
                </Typography>
                <FormControl fullWidth sx={{ mt: 1 }} required error={!selectedPickupPersonId}>
                  <InputLabel id="pickup-person-label">Pickup Person</InputLabel>
                  <Select
                    labelId="pickup-person-label"
                    value={selectedPickupPersonId}
                    label="Pickup Person"
                    onChange={(e) => setSelectedPickupPersonId(e.target.value)}
                    disabled={loadingPickupPersons}
                    sx={{ 
                      borderRadius: 2,
                      bgcolor: "white",
                    }}
                    startAdornment={
                      loadingPickupPersons ? (
                        <CircularProgress size={20} sx={{ mr: 1 }} />
                      ) : (
                        <PersonOutline sx={{ mr: 1, color: "text.secondary" }} />
                      )
                    }
                  >
                    {loadingPickupPersons ? (
                      <MenuItem disabled>Loading pickup persons...</MenuItem>
                    ) : pickupPersons.length === 0 ? (
                      <MenuItem disabled>No pickup persons available</MenuItem>
                    ) : (
                      pickupPersons.map((person) => (
                        <MenuItem key={person.id} value={person.id}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Avatar 
                              sx={{ 
                                width: 28, 
                                height: 28, 
                                bgcolor: alpha(COLORS.assigned, 0.1),
                                color: COLORS.assigned,
                                fontSize: 12,
                              }}
                            >
                              {person.name?.charAt(0)?.toUpperCase() || "P"}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={500}>
                                {person.name || `Person #${person.id}`}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {person.email || "No email"}
                              </Typography>
                            </Box>
                          </Box>
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {!selectedPickupPersonId && !loadingPickupPersons && (
                    <FormHelperText>Please select a pickup person</FormHelperText>
                  )}
                </FormControl>
              </Paper>

              {/* Schedule Input */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  bgcolor: alpha(COLORS.assigned, 0.05),
                  borderRadius: 2,
                  border: `1px solid ${alpha(COLORS.assigned, 0.2)}`,
                }}
              >
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  📅 Set Pickup Schedule *
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Scheduled Date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      required
                      error={!scheduledDate}
                      helperText={!scheduledDate ? "Required" : ""}
                      inputProps={{ min: new Date().toISOString().split("T")[0] }}
                      sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="time"
                      label="Scheduled Time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      required
                      error={!scheduledTime}
                      helperText={!scheduledTime ? "Required" : ""}
                      sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                    />
                  </Grid>
                </Grid>
              </Paper>

              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
                * All fields are required for assignment
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, borderTop: "1px solid", borderColor: "divider" }}>
          <Button 
            onClick={closeScheduleDialog} 
            disabled={scheduling} 
            sx={{ borderRadius: 2, textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleAssignPickup}
            disabled={scheduling || !scheduledDate || !scheduledTime || !selectedPickupPersonId}
            startIcon={scheduling ? <CircularProgress size={16} color="inherit" /> : <EventAvailable />}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              background: GRADIENTS.info,
              minWidth: 180,
              "&.Mui-disabled": {
                background: "#e0e0e0",
              },
            }}
          >
            {scheduling ? "Assigning..." : "Assign & Schedule"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ==================== DETAILS DIALOG ==================== */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <Box sx={{ background: GRADIENTS.primary, color: "white", p: 3 }}>
          <Typography variant="h5" fontWeight={700}>
            Request Details #{selectedRequest?.id}
          </Typography>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {selectedRequest && (
            <Grid container spacing={3}>
              {/* Basic Info */}
              <Grid item xs={12}>
                <Paper elevation={0} sx={{ p: 2, bgcolor: "#f8f9fa", borderRadius: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Waste Type</Typography>
                      <Typography fontWeight={600}>{selectedRequest.wasteType || "N/A"}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Weight</Typography>
                      <Typography fontWeight={600}>{selectedRequest.weight || 0} kg</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Status</Typography>
                      <Box>
                        <Chip
                          size="small"
                          label={STATUS_CONFIG[selectedRequest.status]?.label || selectedRequest.status}
                          sx={{
                            bgcolor: STATUS_CONFIG[selectedRequest.status]?.bgColor,
                            color: STATUS_CONFIG[selectedRequest.status]?.color,
                            fontWeight: 600,
                          }}
                        />
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary">Email</Typography>
                      <Typography fontWeight={600} sx={{ wordBreak: "break-all" }}>
                        {selectedRequest.userEmail || "N/A"}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              {/* Address */}
              <Grid item xs={12}>
                <Paper elevation={0} sx={{ p: 2, bgcolor: "#f8f9fa", borderRadius: 2 }}>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Home sx={{ color: COLORS.address }} />
                    <Box>
                      <Typography fontWeight={600}>{selectedRequest.fullAddress || "N/A"}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        PIN: {selectedRequest.pincode || "N/A"}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>

              {/* ==================== NEW: Assigned Pickup Person Info ==================== */}
              {getPickupPersonName(selectedRequest) && (
                <Grid item xs={12}>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      p: 2, 
                      bgcolor: alpha(COLORS.assigned, 0.1), 
                      borderRadius: 2,
                      border: `1px solid ${alpha(COLORS.assigned, 0.3)}`,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar sx={{ bgcolor: COLORS.assigned }}>
                        <Person />
                      </Avatar>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Assigned Pickup Person
                        </Typography>
                        <Typography fontWeight={600}>
                          {getPickupPersonName(selectedRequest)}
                        </Typography>
                        {selectedRequest.pickupPersonEmail && (
                          <Typography variant="body2" color="text.secondary">
                            {selectedRequest.pickupPersonEmail}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              )}

              <Grid item xs={12}><Divider /></Grid>

              {/* Images */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  <ImageIcon fontSize="small" sx={{ mr: 1, verticalAlign: "middle" }} />
                  Uploaded Images
                </Typography>
                {selectedRequest.images && Object.keys(selectedRequest.images).length > 0 ? (
                  <Grid container spacing={2}>
                    {Object.entries(selectedRequest.images).map(([key, url]) => (
                      <Grid item xs={6} sm={4} md={3} key={key}>
                        <Paper elevation={0} sx={{ borderRadius: 2, overflow: "hidden", border: "1px solid #eee" }}>
                          <Box
                            component="img"
                            src={url}
                            alt={key}
                            sx={{ width: "100%", height: 120, objectFit: "cover", cursor: "pointer" }}
                            onClick={() => window.open(url, "_blank")}
                          />
                          <Box sx={{ p: 1, bgcolor: "#f8f9fa", textAlign: "center" }}>
                            <Typography variant="caption" fontWeight={600}>
                              {key.replace(/_/g, " ")}
                            </Typography>
                          </Box>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Paper elevation={0} sx={{ p: 3, bgcolor: "#f8f9fa", textAlign: "center", borderRadius: 2 }}>
                    <Typography color="text.secondary">No images uploaded</Typography>
                  </Paper>
                )}
              </Grid>

              <Grid item xs={12}><Divider /></Grid>

              {/* Schedule Info */}
              <Grid item xs={12}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Paper elevation={0} sx={{ p: 2, bgcolor: "#f8f9fa", borderRadius: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        User Preferred
                      </Typography>
                      <Typography>Date: {selectedRequest.preferredDate || "Not provided"}</Typography>
                      <Typography>Time: {selectedRequest.preferredTime || "Not provided"}</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        bgcolor: selectedRequest.scheduledDate ? alpha(COLORS.assigned, 0.1) : "#f8f9fa",
                        borderRadius: 2,
                        border: selectedRequest.scheduledDate ? `1px solid ${alpha(COLORS.assigned, 0.3)}` : "none",
                      }}
                    >
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Scheduled Pickup
                      </Typography>
                      <Typography fontWeight={selectedRequest.scheduledDate ? 600 : 400}>
                        Date: {selectedRequest.scheduledDate || "Not scheduled"}
                      </Typography>
                      <Typography fontWeight={selectedRequest.scheduledTime ? 600 : 400}>
                        Time: {selectedRequest.scheduledTime || "Not scheduled"}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, borderTop: "1px solid", borderColor: "divider" }}>
          <Button onClick={() => setDetailsOpen(false)} sx={{ borderRadius: 2, textTransform: "none" }}>
            Close
          </Button>

          {selectedRequest?.status === "PENDING" && (
            <>
              <Button
                variant="outlined"
                color="error"
                startIcon={<Block />}
                onClick={() => {
                  setDetailsOpen(false);
                  openConfirmDialog(selectedRequest.id, "REJECTED");
                }}
                sx={{ borderRadius: 2, textTransform: "none" }}
              >
                Reject
              </Button>
              <Button
                variant="contained"
                startIcon={<Schedule />}
                onClick={() => {
                  setDetailsOpen(false);
                  openScheduleDialog(selectedRequest);
                }}
                sx={{ borderRadius: 2, textTransform: "none", background: GRADIENTS.info }}
              >
                Assign & Schedule
              </Button>
            </>
          )}

          {(selectedRequest?.status === "APPROVED" || selectedRequest?.status === "ASSIGNED") && (
            <Button
              variant="contained"
              startIcon={<Done />}
              onClick={() => {
                setDetailsOpen(false);
                openConfirmDialog(selectedRequest.id, "COMPLETED");
              }}
              sx={{ borderRadius: 2, textTransform: "none", background: GRADIENTS.success }}
            >
              Mark Complete
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* ==================== CONFIRM DIALOG ==================== */}
      <Dialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false, id: null, action: null })}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar
              sx={{
                bgcolor: confirmDialog.action === "REJECTED" ? alpha(COLORS.cancelled, 0.1) : alpha(COLORS.completed, 0.1),
                color: confirmDialog.action === "REJECTED" ? COLORS.cancelled : COLORS.completed,
              }}
            >
              {confirmDialog.action === "REJECTED" ? <Block /> : <Done />}
            </Avatar>
            <Typography variant="h6" fontWeight={700}>
              Confirm {confirmDialog.action === "REJECTED" ? "Rejection" : "Completion"}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to{" "}
            <strong style={{ color: confirmDialog.action === "REJECTED" ? COLORS.cancelled : COLORS.completed }}>
              {confirmDialog.action === "REJECTED" ? "reject" : "mark as completed"}
            </strong>{" "}
            this request?
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button 
            onClick={() => setConfirmDialog({ open: false, id: null, action: null })} 
            sx={{ borderRadius: 2, textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => handleStatusChange(confirmDialog.id, confirmDialog.action)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              background: confirmDialog.action === "REJECTED" ? GRADIENTS.danger : GRADIENTS.success,
            }}
          >
            Confirm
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
          sx={{ borderRadius: 3 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}