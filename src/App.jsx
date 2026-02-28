import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import PickupRequest from "./pages/PickupRequest";
import MyRequests from "./pages/MyRequests";
import AuthLayout from "./components/user/AuthLayout";
import TopbarLayout from "./components/user/TopbarLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLayout from "./components/admin/AdminLayout";
import RequireAuth from "./utils/RequireAuth";
import AdminRequests from "./pages/admin/AdminRequests";
import AdminInventory from "./pages/admin/AdminInventory";
import UpdatePickupRequest from "./pages/UpdatePickupRequest";
import AdminUsers from "./pages/admin/AdminUsers";
import Notifications from "./pages/Notifications";
import LandingPage from "./pages/LandingPage";
import PickupPersonDashboard from "./pages/PickupPersonDashboard";
import PickupPersonHistory from "./pages/PickupPersonHistory";
import PickupPersonLayout from "./layout/PickupPersonLayout";




function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<LandingPage />} />


        {/* Public */}
        <Route
          path="/login"
          element={
            <AuthLayout>
              <Login />
            </AuthLayout>
          }
        />

        <Route
          path="/register"
          element={
            <AuthLayout>
              <Register />
            </AuthLayout>
          }
        />

        {/* USER Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <RequireAuth role="USER">
              <TopbarLayout>
                <Dashboard />
              </TopbarLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/pickup"
          element={
            <RequireAuth role="USER">
              <TopbarLayout>
                <PickupRequest />
              </TopbarLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/requests"
          element={
            <RequireAuth role="USER">
              <TopbarLayout>
                <MyRequests />
              </TopbarLayout>
            </RequireAuth>
          }
        />

        {/* USER Notifications */}
        <Route
          path="/notifications"
          element={
            <RequireAuth role="USER">
              <TopbarLayout>
                <Notifications />
              </TopbarLayout>
            </RequireAuth>
          }
        />

        {/* ADMIN Protected */}
        <Route
          path="/admin/dashboard"
          element={
            <RequireAuth role="ADMIN">
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/admin/requests"
          element={
            <RequireAuth role="ADMIN">
              <AdminLayout>
                <AdminRequests />
              </AdminLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/admin/inventory"
          element={
            <RequireAuth role="ADMIN">
              <AdminLayout>
                <AdminInventory />
              </AdminLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/admin/users"
          element={
            <RequireAuth role="ADMIN">
              <AdminLayout>
                <AdminUsers />
              </AdminLayout>
            </RequireAuth>
          }
        />

        {/* ADMIN Notifications */}
        <Route
          path="/admin/notifications"
          element={
            <RequireAuth role="ADMIN">
              <AdminLayout>
                <Notifications />
              </AdminLayout>
            </RequireAuth>
          }
        />

        {/* User request update */}
        <Route
          path="/update-request/:id"
          element={
            <RequireAuth role="USER">
              <TopbarLayout>
                <UpdatePickupRequest />
              </TopbarLayout>
            </RequireAuth>
          }
        />

       <Route
          path="/pickup-person"
          element={
            <RequireAuth allowedRoles={["PICKUP_PERSON"]}>
              <PickupPersonLayout />
            </RequireAuth>
          }
        >
          <Route path="dashboard" element={<PickupPersonDashboard />} />
          <Route path="history" element={<PickupPersonHistory />} />
        </Route>


      </Routes>
    </BrowserRouter>
  );
}

export default App;
