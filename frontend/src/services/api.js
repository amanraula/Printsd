const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const token = options.token || localStorage.getItem("printsd_token");
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body instanceof FormData ? options.body : options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  requestOtp: (phoneNumber) => request("/api/auth/request-otp", { method: "POST", body: { phoneNumber } }),
  verifyOtp: (phoneNumber, otp) => request("/api/auth/verify-otp", { method: "POST", body: { phoneNumber, otp } }),
  adminLogin: (email, password) => request("/api/admin/login", { method: "POST", body: { email, password } }),
  estimate: (requirements) => request("/api/orders/estimate", { method: "POST", body: { requirements } }),
  createOrder: (formData) => request("/api/orders", { method: "POST", body: formData }),
  myOrders: (statusGroup = "active") => request(`/api/orders?statusGroup=${statusGroup}`),
  myOrder: (orderId) => request(`/api/orders/${orderId}`),
  deleteOrder: (orderId) => request(`/api/orders/${orderId}`, { method: "DELETE" }),
  adminOrders: (statusGroup = "active") => request(`/api/admin/orders?statusGroup=${statusGroup}`),
  adminOrder: (orderId) => request(`/api/admin/orders/${orderId}`),
  updateOrder: (orderId, body) => request(`/api/admin/orders/${orderId}`, { method: "PATCH", body }),
  pricing: () => request("/api/pricing"),
  updatePricing: (body) => request("/api/pricing", { method: "PUT", body }),
  trackEvent: (body) => request("/api/analytics/events", { method: "POST", body }),
  analytics: () => request("/api/analytics/summary")
};

export { API_URL };
