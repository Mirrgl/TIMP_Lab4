import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  withCredentials: true, // httpOnly-cookie шлём автоматически
});

// Утилита: читаем значение cookie по имени.
function getCookie(name) {
  const match = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([$?*|{}()[\]\\/+^])/g, "\\$1") + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : "";
}

// Request-интерсептор: на мутирующие методы добавляем CSRF-токен из cookie.
api.interceptors.request.use((config) => {
  if (config.method && config.method !== "get" && config.method !== "head") {
    const csrf = getCookie("csrfToken");
    if (csrf) {
      config.headers["X-CSRF-Token"] = csrf;
    }
  }
  return config;
});

// Response-интерсептор: 401 отправляет в логин, 403 — можно перехватить в компонентах.
// При 401 не прокидываем ошибку дальше — эмитим событие для AuthContext.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      window.dispatchEvent(new CustomEvent("auth:logout", { detail: "unauthorized" }));
    }
    return Promise.reject(err);
  },
);
