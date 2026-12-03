import axios from "axios";
import { API_BASE_URL } from "../utils/media.js";

const TOKEN_KEY = "library_token";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem("library_session");
      localStorage.removeItem("library_user");
      window.dispatchEvent(new Event("library:auth-change"));
    }

    const message =
      error.response?.data?.message ||
      "Không thể kết nối tới máy chủ. Vui lòng thử lại.";

    const normalized = new Error(message);
    normalized.status = error.response?.status;

    return Promise.reject(normalized);
  }
);

export const authApi = {
  loginReader(payload) {
    return api.post("/api/readers/login", payload);
  },
  loginStaff(payload) {
    return api.post("/api/employees/login", payload);
  },
  registerReader(payload) {
    return api.post("/api/readers/register", payload);
  },
};

export const bookApi = {
  findAll(params) {
    return api.get("/api/books", { params });
  },
  search(TenSach) {
    return api.get("/api/books/search", { params: { TenSach } });
  },
  findOne(id) {
    return api.get(`/api/books/${id}`);
  },
  create(payload) {
    return api.post("/api/books", payload);
  },
  update(id, payload) {
    return api.put(`/api/books/${id}`, payload);
  },
  delete(id) {
    return api.delete(`/api/books/${id}`);
  },
  updateStock(id, payload) {
    return api.put(`/api/books/${id}/stock`, payload);
  },
  updateStatus(id, payload) {
    return api.put(`/api/books/${id}/status`, payload);
  },
};

export const readerBookApi = {
  findAll(params) {
    return api.get("/api/reader/books", { params });
  },
  featured(params) {
    return api.get("/api/reader/books/featured", { params });
  },
  search(TenSach) {
    return api.get("/api/reader/books/search", { params: { TenSach } });
  },
  findOne(id) {
    return api.get(`/api/reader/books/${id}`);
  },
};

export const categoryApi = {
  findAll() {
    return api.get("/api/categories");
  },
  create(payload) {
    return api.post("/api/categories", payload);
  },
  update(id, payload) {
    return api.put(`/api/categories/${id}`, payload);
  },
  delete(id) {
    return api.delete(`/api/categories/${id}`);
  },
};

export const publisherApi = {
  findAll() {
    return api.get("/api/publishers");
  },
  create(payload) {
    return api.post("/api/publishers", payload);
  },
  update(id, payload) {
    return api.put(`/api/publishers/${id}`, payload);
  },
  delete(id) {
    return api.delete(`/api/publishers/${id}`);
  },
};

export const authorApi = {
  findAll() {
    return api.get("/api/authors");
  },
  create(payload) {
    return api.post("/api/authors", payload);
  },
  update(id, payload) {
    return api.put(`/api/authors/${id}`, payload);
  },
  delete(id) {
    return api.delete(`/api/authors/${id}`);
  },
};

export const dashboardApi = {
  overview() {
    return api.get("/api/dashboard/overview");
  },
  topBorrowed(params) {
    return api.get("/api/dashboard/top-borrowed", { params });
  },
  activity() {
    return api.get("/api/dashboard/activity");
  },
};

export const readerApi = {
  profile() {
    return api.get("/api/readers/profile");
  },
  findAll() {
    return api.get("/api/readers");
  },
  update(id, payload) {
    return api.put(`/api/readers/${id}`, payload);
  },
  setStatus(id, payload) {
    return api.put(`/api/readers/${id}/status`, payload);
  },
  changePassword(payload) {
    return api.put("/api/readers/change-password", payload);
  },
};

export const staffApi = {
  profile() {
    return api.get("/api/employees/profile");
  },
  findAll() {
    return api.get("/api/employees");
  },
  create(payload) {
    return api.post("/api/employees/register", payload);
  },
  update(id, payload) {
    return api.put(`/api/employees/${id}`, payload);
  },
  setStatus(id, payload) {
    return api.put(`/api/employees/${id}/status`, payload);
  },
  setRole(id, payload) {
    return api.put(`/api/employees/${id}/role`, payload);
  },
  changePassword(payload) {
    return api.put("/api/employees/change-password", payload);
  },
};

export const borrowApi = {
  findAll() {
    return api.get("/api/borrowings");
  },
  findByReader(id) {
    return api.get(`/api/borrowings/reader/${id}`);
  },
  request(payload) {
    return api.post("/api/borrowings/request", payload);
  },
  create(payload) {
    return api.post("/api/borrowings", payload);
  },
  approve(id) {
    return api.put(`/api/borrowings/${id}/approve`);
  },
  reject(id, payload) {
    return api.put(`/api/borrowings/${id}/reject`, payload);
  },
  requestRenew(id) {
    return api.put(`/api/borrowings/${id}/renew`);
  },
  approveRenew(id, payload) {
    return api.put(`/api/borrowings/${id}/approve-renew`, payload);
  },
  returnBook(id) {
    return api.put(`/api/borrowings/${id}/return`, {});
  },
  delete(id) {
    return api.delete(`/api/borrowings/${id}`);
  },
  overdue() {
    return api.get("/api/borrowings/overdue");
  },
  stats(params) {
    return api.get("/api/borrowings/stats", { params });
  },
};

export const reviewApi = {
  findAll() {
    return api.get("/api/reviews");
  },
  findByBook(id) {
    return api.get(`/api/reviews/book/${id}`);
  },
  findByReader(id) {
    return api.get(`/api/reviews/reader/${id}`);
  },
  create(payload) {
    return api.post("/api/reviews", payload);
  },
  update(id, payload) {
    return api.put(`/api/reviews/${id}`, payload);
  },
  delete(id) {
    return api.delete(`/api/reviews/${id}`);
  },
};

export const fineApi = {
  findAll() {
    return api.get("/api/fines");
  },
  findByReader(id) {
    return api.get(`/api/fines/reader/${id}`);
  },
  my() {
    return api.get("/api/fines/my");
  },
  create(payload) {
    return api.post("/api/fines", payload);
  },
  update(id, payload) {
    return api.put(`/api/fines/${id}`, payload);
  },
  recordPayment(id) {
    return api.put(`/api/fines/${id}/payment`);
  },
  summary() {
    return api.get("/api/fines/summary");
  },
};

export { TOKEN_KEY };
export default api;
