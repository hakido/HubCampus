// src/services/authService.js
import axiosInstance from "../utils/axiosInstance";

/* ========================================================================
   🔐 LOGIN USER
   =========================================================================*/
export const loginUser = async (user_id, password) => {
  console.log("🔵 [authService.login] called with:", { user_id });

  try {
    console.log("➡️ Sending POST /auth/login");
    const loginResponse = await axiosInstance.post("/auth/login", {
      user_id,
      password,
    });

    console.log("🟢 [authService.login] /auth/login response:", loginResponse);

    const data = loginResponse?.data;
    if (!data) {
      console.error("❌ [authService.login] Missing login response data:", loginResponse);
      throw new Error("Empty login response from server.");
    }

    const { access_token, user } = data;

    // Token validation
    if (!access_token) {
      console.error("❌ [authService.login] No access_token found:", data);
      throw new Error("Invalid login response: no access_token.");
    }

    console.log("🔐 Token received:", access_token.substring(0, 15) + "...");

    // Store token
    localStorage.setItem("token", access_token);
    console.log("💾 token saved → localStorage.token");

    // If backend returned user in login response
    if (user) {
      console.log("🟢 [authService.login] User included in login response.");

      // Store user object
      localStorage.setItem("user", JSON.stringify(user));

      const permissions = user.permissions?.map((p) => p.name) ?? [];
      const roles = user.roles ?? [];

      localStorage.setItem("permissions", JSON.stringify(permissions));
      localStorage.setItem("roles", JSON.stringify(roles));

      console.log("💾 User, permissions & roles saved from login response.");
      return { access_token, user };
    }

    /* --------------------------------------------------------------------
       If backend does NOT return the user, fetch fresh using /auth/me
    -------------------------------------------------------------------- */
    console.log("➡️ Sending GET /auth/me");
    const meResponse = await axiosInstance.get("/auth/me");

    console.log("🟢 [authService.login] /auth/me response:", meResponse);

    const userProfile = meResponse?.data;
    if (!userProfile) {
      console.error("❌ [authService.login] Missing /auth/me user data");
      throw new Error("Failed to load user profile");
    }

    // Store user
    localStorage.setItem("user", JSON.stringify(userProfile));

    // Store permissions
    const permissions = userProfile.permissions?.map((p) => p.name) ?? [];
    localStorage.setItem("permissions", JSON.stringify(permissions));

    // Store roles
    const roles = userProfile.roles ?? [];
    localStorage.setItem("roles", JSON.stringify(roles));

    console.log("💾 User + roles + permissions saved (from /auth/me).");

    return {
      access_token,
      user: userProfile,
      token_type: data.token_type ?? "bearer",
    };

  } catch (error) {
    console.error("🔴 [authService.login] Login failed:", {
      error,
      response: error?.response,
      data: error?.response?.data,
    });

    const apiDetail = error?.response?.data?.detail;

    if (apiDetail) {
      throw new Error(apiDetail);
    }

    throw new Error("Invalid credentials. Please try again.");
  }
};


/* ========================================================================
   📌 GET CURRENT USER ( /auth/me )
   =========================================================================*/
export const getMe = async () => {
  console.log("🔵 [authService.getMe] called");

  try {
    const res = await axiosInstance.get("/auth/me");

    console.log("🟢 [authService.getMe] response:", res);

    if (!res.data) {
      throw new Error("Empty /auth/me response");
    }

    return res.data;
  } catch (error) {
    console.error("🔴 [authService.getMe] failed:", {
      error,
      response: error?.response,
      data: error?.response?.data,
    });

    throw error;
  }
};


/* ========================================================================
   🔄 REFRESH TOKEN
   =========================================================================*/
export const refreshAccessToken = async () => {
  console.log("🔄 [authService.refresh] called");

  try {
    const res = await axiosInstance.post("/auth/refresh");
    console.log("🟢 [authService.refresh] response:", res);

    const { access_token } = res.data;

    if (access_token) {
      localStorage.setItem("token", access_token);
      return access_token;
    }

    console.warn("⚠️ No access_token in refresh response");
    return null;
  } catch (error) {
    console.error("🔴 [authService.refresh] failed:", error);
    return null;
  }
};


/* ========================================================================
   🚪 LOGOUT
   =========================================================================*/
export const handleLogout = () => {
  console.log("🔵 [authService.logout] Logging out…");

  try {
    const theme = localStorage.getItem("theme") || "light";

    console.log("🗑 Clearing all auth data from localStorage…");

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("permissions");
    localStorage.removeItem("roles");

    localStorage.setItem("theme", theme);

    window.location.href = "/auth/login";
  } catch (error) {
    console.error("🔴 [authService.logout] Error:", error);
    window.location.href = "/auth/login";
  }
};


export const authService = {
  login: loginUser,
  getMe,
  refresh: refreshAccessToken,
  logout: handleLogout,
};

export default authService;
