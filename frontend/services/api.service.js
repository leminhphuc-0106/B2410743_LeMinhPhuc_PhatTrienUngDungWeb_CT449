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

export { TOKEN_KEY };
export default api;
