import { apiFetch } from "../config/api";

export const logout = async (navigate) => {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch (e) {
    console.warn("Backend logout failed");
  }

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/login");
};
