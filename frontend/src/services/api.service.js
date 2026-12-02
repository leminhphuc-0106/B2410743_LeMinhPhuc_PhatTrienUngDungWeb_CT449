import axios from "axios";

const TOKEN_KEY = "library_token";

const api = axios.create({
  baseURL: "http://localhost:5000",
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
};

export const categoryApi = {
  findAll() {
    return api.get("/api/categories");
  },
};

export const publisherApi = {
  findAll() {
    return api.get("/api/publishers");
  },
};

export const authorApi = {
  findAll() {
    return api.get("/api/authors");
  },
};

export const dashboardApi = {
  overview() {
    return api.get("/api/dashboard/overview");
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
};

export const staffApi = {
  profile() {
    return api.get("/api/employees/profile");
  },
  findAll() {
    return api.get("/api/employees");
  },
  update(id, payload) {
    return api.put(`/api/employees/${id}`, payload);
  },
};

export const borrowApi = {
  findAll() {
    return api.get("/api/borrowings");
  },
  findByReader(id) {
    return api.get(`/api/borrowings/reader/${id}`);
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
};

export { TOKEN_KEY };
export default api;
