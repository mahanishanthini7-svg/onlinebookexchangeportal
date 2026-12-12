
import axios from "axios";

const API = axios.create({
    baseURL: "https://onlinebookexchangeportal.onrender.com/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach JWT token to API requests
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle API response errors
API.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error(
            "BookLoop API Error:",
            error.response?.data || error.message
        );

        return Promise.reject(error);
    }
);

export default API;
