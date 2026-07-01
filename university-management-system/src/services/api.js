
import axios from "axios";
import { toast } from "react-toastify";

export const API_BASE_URL = "https://localhost:7062/api/";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// No JWT
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {

    const status = error.response?.status;

    const message =
      error.response?.data?.message ||
      error.response?.data?.title ||
      error.message ||
      "Something went wrong.";

    if (status === 401) {

      localStorage.removeItem("ums-user");

      toast.error("Invalid Username or Password");

    }
    else if (status === 403) {

      toast.error("Access Denied");

    }
    else if (status >= 500) {

      toast.error("Server Error");

    }
    else if (!error.response) {

      toast.error("Cannot connect to server");

    }

    return Promise.reject({
      status,
      message
    });

  }
);

export default api;
