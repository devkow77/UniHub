export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return "";

  return url.startsWith("/uploads/")
    ? `${import.meta.env.VITE_API_URL}${url}`
    : url;
}
