import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Chip,
  Button,
  TextField,
  Paper,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Avatar,
  IconButton,
  Tooltip,
  Stack,
  InputAdornment,
  LinearProgress,
  Snackbar,
  Alert,
  Divider,
  alpha,
  Badge,
  Menu,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import {
  Search,
  FilterList,
  Refresh,
  PersonAdd,
  AdminPanelSettings,
  Person,
  Email,
  Visibility,
  TrendingUp,
  Group,
  SupervisorAccount,
  VerifiedUser,
  Close,
  Check,
  CalendarToday,
  Shield,
  LocalShipping,
  MoreVert,
  KeyboardArrowDown,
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
  admin: "#10B981",
  user: "#F59E0B",
  pickupPerson: "#3B82F6",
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

// ==================== ROLE CONFIG ====================
const ROLE_CONFIG = {
  ADMIN: {
    color: COLORS.admin,
    icon: <AdminPanelSettings sx={{ fontSize: 16 }} />,
    gradient: GRADIENTS.success,
    label: "Admin",
  },
  USER: {
    color: COLORS.user,
    icon: <Person sx={{ fontSize: 16 }} />,
    gradient: GRADIENTS.warning,
    label: "User",
  },
  PICKUP_PERSON: {
    color: COLORS.pickupPerson,
    icon: <LocalShipping sx={{ fontSize: 16 }} />,
    gradient: GRADIENTS.info,
    label: "Pickup Person",
  },
};

// ==================== STAT CARD COMPONENT ====================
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
    <Box
      sx={{
        position: "absolute",
        bottom: -40,
        left: -40,
        width: 100,
        height: 100,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.05)",
      }}
    />
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", zIndex: 1 }}>
      <Box>
        <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5, fontWeight: 500 }}>
          {title}
        </Typography>
        <Typography variant="h3" fontWeight={800}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ opacity: 0.8, mt: 1, display: "block" }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      <Avatar
        sx={{
          width: 56,
          height: 56,
          bgcolor: "rgba(255,255,255,0.2)",
          backdropFilter: "blur(10px)",
        }}
      >
        {icon}
      </Avatar>
    </Box>
  </Paper>
);

// ==================== MAIN COMPONENT ====================
export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  // ==================== NEW: Promotion Dialog State ====================
  const [promotionDialog, setPromotionDialog] = useState({
    open: false,
    type: null, // 'ADMIN' or 'PICKUP_PERSON'
  });

  const token = localStorage.getItem("token");

  // ==================== FETCH USERS ====================
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data || []);
    } catch (err) {
      console.error(err);
      setSnackbar({
        open: true,
        message: "Failed to fetch users",
        severity: "error",
      });
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // ==================== OPEN PROMOTION DIALOG ====================
  const openPromotionDialog = (user, type) => {
    setSelectedUser(user);
    setPromotionDialog({ open: true, type });
  };

  // ==================== CLOSE PROMOTION DIALOG ====================
  const closePromotionDialog = () => {
    setPromotionDialog({ open: false, type: null });
    setSelectedUser(null);
  };

  // ==================== CONFIRM PROMOTION ====================
  const confirmPromotion = async () => {
    if (!selectedUser || !promotionDialog.type) return;

    try {
      // Different API endpoints based on promotion type
      const endpoint =
        promotionDialog.type === "ADMIN"
          ? `http://localhost:8080/admin/users/promote/${selectedUser.id}`
          : `http://localhost:8080/admin/users/promote/pickup-person/${selectedUser.id}`;

      await axios.patch(endpoint, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const roleLabel = promotionDialog.type === "ADMIN" ? "Admin" : "Pickup Person";
      setSnackbar({
        open: true,
        message: `${selectedUser.name} has been promoted to ${roleLabel}!`,
        severity: "success",
      });

      fetchUsers();
    } catch (err) {
      console.error(err);
      const roleLabel = promotionDialog.type === "ADMIN" ? "Admin" : "Pickup Person";
      setSnackbar({
        open: true,
        message: `Failed to promote user to ${roleLabel}`,
        severity: "error",
      });
    }

    closePromotionDialog();
  };

  // ==================== VIEW DETAILS ====================
  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setDetailsOpen(true);
  };

  // ==================== FILTERED USERS ====================
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "ALL" ? true : u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // ==================== STATS ====================
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const userCount = users.filter((u) => u.role === "USER").length;
  const pickupPersonCount = users.filter((u) => u.role === "PICKUP_PERSON").length;

  // ==================== HELPER: Get Role Config ====================
  const getRoleConfig = (role) => {
    return ROLE_CONFIG[role] || ROLE_CONFIG.USER;
  };

  // ==================== COLUMNS ====================
  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 80,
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
      field: "name",
      headerName: "User",
      width: 240,
      renderCell: (params) => {
        const roleConfig = getRoleConfig(params.row.role);
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              width: "100%",
              height: "100%",
            }}
          >
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              badgeContent={
                params.row.role !== "USER" ? (
                  <Avatar
                    sx={{
                      width: 16,
                      height: 16,
                      bgcolor: roleConfig.color,
                      border: "2px solid white",
                    }}
                  >
                    {params.row.role === "ADMIN" ? (
                      <Shield sx={{ fontSize: 10 }} />
                    ) : (
                      <LocalShipping sx={{ fontSize: 10 }} />
                    )}
                  </Avatar>
                ) : null
              }
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  background: roleConfig.gradient,
                  fontWeight: 600,
                  fontSize: 14,
                  flexShrink: 0,
                }}
              >
                {params.value?.charAt(0)?.toUpperCase() || "U"}
              </Avatar>
            </Badge>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {params.value || "Unknown"}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  display: "block",
                }}
              >
                ID: {params.row.id}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: "email",
      headerName: "Email",
      width: 260,
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            width: "100%",
            height: "100%",
          }}
        >
          <Email sx={{ fontSize: 18, color: "text.secondary", flexShrink: 0 }} />
          <Typography
            variant="body2"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {params.value || "N/A"}
          </Typography>
        </Box>
      ),
    },
    {
      field: "role",
      headerName: "Role",
      width: 160,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => {
        const roleConfig = getRoleConfig(params.value);
        return (
          <Chip
            icon={roleConfig.icon}
            label={roleConfig.label}
            size="small"
            sx={{
              bgcolor: alpha(roleConfig.color, 0.1),
              color: roleConfig.color,
              fontWeight: 600,
              "& .MuiChip-icon": {
                color: roleConfig.color,
              },
            }}
          />
        );
      },
    },
    {
      field: "createdAt",
      headerName: "Joined",
      width: 140,
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            width: "100%",
            height: "100%",
          }}
        >
          <CalendarToday sx={{ fontSize: 14, color: "text.secondary", flexShrink: 0 }} />
          <Typography variant="body2" color="text.secondary">
            {params.value ? format(new Date(params.value), "MMM dd, yyyy") : "N/A"}
          </Typography>
        </Box>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 280,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{
            width: "100%",
            height: "100%",
          }}
        >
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

          {/* ==================== UPDATED: Show both promotion options for USER role ==================== */}
          {params.row.role === "USER" && (
            <>
              <Tooltip title="Promote to Admin">
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<AdminPanelSettings sx={{ fontSize: 14 }} />}
                  onClick={() => openPromotionDialog(params.row, "ADMIN")}
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    fontSize: "0.75rem",
                    px: 1.5,
                    py: 0.5,
                    background: GRADIENTS.success,
                    boxShadow: `0 4px 14px ${alpha(COLORS.success, 0.4)}`,
                    "&:hover": {
                      transform: "translateY(-1px)",
                      boxShadow: `0 6px 20px ${alpha(COLORS.success, 0.5)}`,
                    },
                  }}
                >
                  Admin
                </Button>
              </Tooltip>

              <Tooltip title="Promote to Pickup Person">
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<LocalShipping sx={{ fontSize: 14 }} />}
                  onClick={() => openPromotionDialog(params.row, "PICKUP_PERSON")}
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    fontSize: "0.75rem",
                    px: 1.5,
                    py: 0.5,
                    background: GRADIENTS.info,
                    boxShadow: `0 4px 14px ${alpha(COLORS.info, 0.4)}`,
                    "&:hover": {
                      transform: "translateY(-1px)",
                      boxShadow: `0 6px 20px ${alpha(COLORS.info, 0.5)}`,
                    },
                  }}
                >
                  Pickup
                </Button>
              </Tooltip>
            </>
          )}

          {params.row.role === "ADMIN" && (
            <Chip
              icon={<VerifiedUser sx={{ fontSize: 14 }} />}
              label="Admin"
              size="small"
              sx={{
                bgcolor: alpha(COLORS.admin, 0.1),
                color: COLORS.admin,
                fontWeight: 600,
                "& .MuiChip-icon": { color: COLORS.admin },
              }}
            />
          )}

          {params.row.role === "PICKUP_PERSON" && (
            <Chip
              icon={<LocalShipping sx={{ fontSize: 14 }} />}
              label="Pickup Person"
              size="small"
              sx={{
                bgcolor: alpha(COLORS.pickupPerson, 0.1),
                color: COLORS.pickupPerson,
                fontWeight: 600,
                "& .MuiChip-icon": { color: COLORS.pickupPerson },
              }}
            />
          )}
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
            User Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage user accounts and permissions
          </Typography>
        </Box>

        <Tooltip title="Refresh Users">
          <IconButton
            onClick={fetchUsers}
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
      </Box>

      {/* ==================== STAT CARDS ==================== */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="TOTAL USERS"
            value={totalUsers}
            subtitle="All registered users"
            icon={<Group sx={{ fontSize: 28 }} />}
            gradient={GRADIENTS.dark}
            color="#1F2937"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="ADMINISTRATORS"
            value={adminCount}
            subtitle="Admin access users"
            icon={<AdminPanelSettings sx={{ fontSize: 28 }} />}
            gradient={GRADIENTS.success}
            color={COLORS.success}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="PICKUP PERSONS"
            value={pickupPersonCount}
            subtitle="Assigned for pickups"
            icon={<LocalShipping sx={{ fontSize: 28 }} />}
            gradient={GRADIENTS.info}
            color={COLORS.info}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="REGULAR USERS"
            value={userCount}
            subtitle="Standard accounts"
            icon={<Person sx={{ fontSize: 28 }} />}
            gradient={GRADIENTS.warning}
            color={COLORS.warning}
          />
        </Grid>
      </Grid>

      {/* ==================== FILTERS ==================== */}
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
            <Box>
              <Typography variant="h6" fontWeight={600}>
                Filter Users
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {filteredUsers.length} users found
              </Typography>
            </Box>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ flex: 1, maxWidth: { md: 500 } }}
          >
            <TextField
              placeholder="Search by name or email..."
              size="small"
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                  bgcolor: "#f8f9fa",
                },
              }}
            />

            <TextField
              select
              label="Role"
              size="small"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              sx={{
                minWidth: 180,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                  bgcolor: "#f8f9fa",
                },
              }}
            >
              <MenuItem value="ALL">All Roles</MenuItem>
              <MenuItem value="ADMIN">Admins Only</MenuItem>
              <MenuItem value="PICKUP_PERSON">Pickup Persons</MenuItem>
              <MenuItem value="USER">Users Only</MenuItem>
            </TextField>
          </Stack>
        </Box>
      </Paper>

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
          rows={filteredUsers}
          columns={columns}
          loading={loading}
          pageSizeOptions={[5, 10, 20, 50]}
          disableRowSelectionOnClick
          autoHeight
          rowHeight={60}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          sx={{
            border: "none",
            minHeight: 400,
            "& .MuiDataGrid-columnHeaders": {
              bgcolor: "#f8f9fa",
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

      {/* ==================== UNIFIED PROMOTION DIALOG ==================== */}
      <Dialog
        open={promotionDialog.open}
        onClose={closePromotionDialog}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar
              sx={{
                bgcolor:
                  promotionDialog.type === "ADMIN"
                    ? alpha(COLORS.success, 0.1)
                    : alpha(COLORS.info, 0.1),
                color: promotionDialog.type === "ADMIN" ? COLORS.success : COLORS.info,
              }}
            >
              {promotionDialog.type === "ADMIN" ? <AdminPanelSettings /> : <LocalShipping />}
            </Avatar>
            <Typography variant="h6" fontWeight={700}>
              Promote to {promotionDialog.type === "ADMIN" ? "Admin" : "Pickup Person"}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Are you sure you want to promote this user to{" "}
            <strong>{promotionDialog.type === "ADMIN" ? "Admin" : "Pickup Person"}</strong>?
          </Typography>

          {selectedUser && (
            <Paper
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: "#f8f9fa",
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Avatar
                sx={{
                  width: 48,
                  height: 48,
                  background: getRoleConfig(selectedUser.role).gradient,
                  fontWeight: 600,
                }}
              >
                {selectedUser.name?.charAt(0)?.toUpperCase() || "U"}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>
                  {selectedUser.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedUser.email}
                </Typography>
              </Box>
            </Paper>
          )}

          {/* Warning message based on promotion type */}
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              bgcolor:
                promotionDialog.type === "ADMIN"
                  ? alpha(COLORS.warning, 0.1)
                  : alpha(COLORS.info, 0.1),
              border: "1px solid",
              borderColor:
                promotionDialog.type === "ADMIN"
                  ? alpha(COLORS.warning, 0.3)
                  : alpha(COLORS.info, 0.3),
            }}
          >
            <Typography
              variant="body2"
              color={promotionDialog.type === "ADMIN" ? COLORS.warning : COLORS.info}
            >
              {promotionDialog.type === "ADMIN" ? (
                <>
                  ⚠️ This user will gain full administrative privileges including managing
                  other users, requests, and inventory.
                </>
              ) : (
                <>
                  🚛 This user will be able to handle pickup assignments and complete
                  e-waste collection tasks.
                </>
              )}
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button
            onClick={closePromotionDialog}
            startIcon={<Close />}
            sx={{ borderRadius: 2, textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmPromotion}
            variant="contained"
            startIcon={<Check />}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              background: promotionDialog.type === "ADMIN" ? GRADIENTS.success : GRADIENTS.info,
              px: 3,
            }}
          >
            Yes, Promote
          </Button>
        </DialogActions>
      </Dialog>

      {/* ==================== USER DETAILS DIALOG ==================== */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}
      >
        <Box
          sx={{
            background: selectedUser ? getRoleConfig(selectedUser.role).gradient : GRADIENTS.warning,
            color: "white",
            p: 3,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                bgcolor: "rgba(255,255,255,0.2)",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              {selectedUser?.name?.charAt(0)?.toUpperCase() || "U"}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {selectedUser?.name || "Unknown User"}
              </Typography>
              <Chip
                icon={selectedUser ? getRoleConfig(selectedUser.role).icon : null}
                label={selectedUser ? getRoleConfig(selectedUser.role).label : "User"}
                size="small"
                sx={{
                  mt: 0.5,
                  bgcolor: "rgba(255,255,255,0.2)",
                  color: "white",
                  fontWeight: 600,
                  "& .MuiChip-icon": { color: "white" },
                }}
              />
            </Box>
          </Box>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {selectedUser && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: alpha(COLORS.info, 0.1),
                      color: COLORS.info,
                    }}
                  >
                    <Email sx={{ fontSize: 18 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="overline" color="text.secondary">
                      Email Address
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {selectedUser.email || "N/A"}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={6}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: alpha(COLORS.purple, 0.1),
                      color: COLORS.purple,
                    }}
                  >
                    <Person sx={{ fontSize: 18 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="overline" color="text.secondary">
                      User ID
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      #{selectedUser.id}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={6}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: alpha(COLORS.success, 0.1),
                      color: COLORS.success,
                    }}
                  >
                    <CalendarToday sx={{ fontSize: 18 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="overline" color="text.secondary">
                      Joined
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {selectedUser.createdAt
                        ? format(new Date(selectedUser.createdAt), "MMM dd, yyyy")
                        : "N/A"}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Account Status
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip
                    icon={<VerifiedUser sx={{ fontSize: 14 }} />}
                    label="Email Verified"
                    size="small"
                    sx={{
                      bgcolor: alpha(COLORS.success, 0.1),
                      color: COLORS.success,
                      fontWeight: 500,
                    }}
                  />
                  <Chip
                    icon={<Check sx={{ fontSize: 14 }} />}
                    label="Active"
                    size="small"
                    sx={{
                      bgcolor: alpha(COLORS.info, 0.1),
                      color: COLORS.info,
                      fontWeight: 500,
                    }}
                  />
                  {selectedUser.role === "PICKUP_PERSON" && (
                    <Chip
                      icon={<LocalShipping sx={{ fontSize: 14 }} />}
                      label="Can Handle Pickups"
                      size="small"
                      sx={{
                        bgcolor: alpha(COLORS.pickupPerson, 0.1),
                        color: COLORS.pickupPerson,
                        fontWeight: 500,
                      }}
                    />
                  )}
                </Stack>
              </Grid>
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

          {/* Show promotion buttons in details dialog for USER role */}
          {selectedUser?.role === "USER" && (
            <>
              <Button
                variant="outlined"
                startIcon={<LocalShipping />}
                onClick={() => {
                  setDetailsOpen(false);
                  openPromotionDialog(selectedUser, "PICKUP_PERSON");
                }}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  borderColor: COLORS.info,
                  color: COLORS.info,
                  "&:hover": {
                    borderColor: COLORS.info,
                    bgcolor: alpha(COLORS.info, 0.1),
                  },
                }}
              >
                Promote to Pickup
              </Button>
              <Button
                variant="contained"
                startIcon={<AdminPanelSettings />}
                onClick={() => {
                  setDetailsOpen(false);
                  openPromotionDialog(selectedUser, "ADMIN");
                }}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  background: GRADIENTS.success,
                }}
              >
                Promote to Admin
              </Button>
            </>
          )}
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