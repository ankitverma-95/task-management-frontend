import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000", 
  withCredentials: true,
});

// Add Access Token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto refresh expired token
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;

    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;

      const refresh = await axios.post(
        "http://localhost:4000/auth/refresh",
        {},
        { withCredentials: true }
      );

      const newToken = refresh.data.accessToken;
      localStorage.setItem("access_token", newToken);

      api.defaults.headers.Authorization = `Bearer ${newToken}`;
      original.headers.Authorization = `Bearer ${newToken}`;

      return api(original);
    }

    return Promise.reject(err);
  }
);

export default api;
