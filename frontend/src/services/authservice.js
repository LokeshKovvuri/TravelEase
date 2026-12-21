import api from "./api";
import { API_BASE_URL } from "../utils/constant";

export async function checkAuthReadiness() {
  const url = new URL("/health", API_BASE_URL).toString();
  // Retry only harmless health checks within a fixed deadline. Never retry passwords automatically.
  const delays = [3000, 7000, 12000];
  const deadline = Date.now() + 90000;
  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(1, Math.min(30000, deadline - Date.now())));
    try {
      const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
      if (!response.ok) {
        const error = new Error("Account service unavailable");
        error.response = { status: response.status };
        throw error;
      }
      if ((await response.json()).status !== "healthy") throw new Error("Account service unavailable");
      return;
    } catch (error) {
      if (attempt === delays.length || Date.now() + delays[attempt] >= deadline || (error.response && ![502, 503, 504].includes(error.response.status))) {
        throw new Error("Account service unavailable");
      }
    } finally {
      clearTimeout(timer);
    }
    await new Promise(resolve => setTimeout(resolve, delays[attempt]));
  }
}



// ============================================================
// LOGIN
// ============================================================

export const login = async (
  email,
  password
) => {

  const formData =
    new URLSearchParams();

  formData.append(
    "username",
    email
  );

  formData.append(
    "password",
    password
  );


  await checkAuthReadiness();

  const response =
    await api.post(
      "/auth/login",
      formData,
      {
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
      }
    );


  const data =
    response.data;


  const token =
    data?.access_token;


  if (!token) {

    throw new Error(
      "Authentication token was not returned by the server."
    );

  }


  localStorage.setItem(
    "access_token",
    token
  );


  const savedToken =
    localStorage.getItem(
      "access_token"
    );


  if (!savedToken) {

    throw new Error(
      "Authentication token could not be saved."
    );

  }


  console.log(
    "JWT saved successfully."
  );


  return data;
};


// ============================================================
// LOGOUT
// ============================================================

export const logout = () => {

  localStorage.removeItem(
    "access_token"
  );

};


// ============================================================
// GET TOKEN
// ============================================================

export const getToken = () => {

  return localStorage.getItem(
    "access_token"
  );

};


// ============================================================
// CHECK AUTHENTICATION
// ============================================================

export const isAuthenticated = () => {

  return Boolean(
    localStorage.getItem(
      "access_token"
    )
  );

};