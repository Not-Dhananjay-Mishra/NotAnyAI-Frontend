const getBackendUrls = () => {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  // Use Vite environment variables if defined, or fall back to localhost/production endpoints
  const apiBase =
    import.meta.env.VITE_API_URL ||
    (isLocal ? "http://localhost:8000" : "https://notanyai-backend.onrender.com");
  const wsBase =
    import.meta.env.VITE_WS_URL ||
    (isLocal ? "ws://localhost:8000" : "wss://notanyai-backend.onrender.com");

  return { apiBase, wsBase };
};

export const { apiBase: BACKEND_URL, wsBase: WSS_URL } = getBackendUrls();
