
const API_URL = "http://localhost:5000/api/auth";

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

export const registerUser = (userData) =>
  request("/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const loginUser = (credentials) =>
  request("/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const getCurrentUser = () =>
  request("/me");

export const logoutUser = () =>
  request("/logout", {
    method: "POST",
  });

export const forgotPassword = (email) =>
  request("/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const resetPassword = (data) =>
  request("/reset-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
