import axios from "axios";
import { API_BASE_URL } from "../utils/constant";


const api = axios.create({

  baseURL: API_BASE_URL,
  timeout: 90000,

  headers: {
    "Content-Type":
      "application/json",
  },

});


// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

api.interceptors.request.use(

  (config) => {

    const token =
      localStorage.getItem(
        "access_token"
      );


    if (token && !["/auth/login", "/auth/register"].includes(config.url)) {

      config.headers =
        config.headers || {};

      config.headers.Authorization =
        `Bearer ${token}`;

    }


    return config;

  },

  (error) => {

    return Promise.reject(error);

  }

);


// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

api.interceptors.response.use(

  (response) => {

    return response;

  },

  (error) => {

    const status =
      error.response?.status;


    if (status === 401) {

      // ------------------------------------------------------
      // Remove invalid token
      // ------------------------------------------------------

      localStorage.removeItem(
        "access_token"
      );


      // ------------------------------------------------------
      // Redirect to login
      // ------------------------------------------------------

      if (
        window.location.pathname !== "/"
      ) {

        window.location.href = "/";

      }

    }


    return Promise.reject(error);

  }

);


export default api;
