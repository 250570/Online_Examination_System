const UPLOADS_URL =
  import.meta.env.VITE_UPLOADS_URL || "http://localhost:8000/uploads";

export function uploadUrl(path) {
  if (!path) return "";
  return `${UPLOADS_URL}/${path}`;
}
