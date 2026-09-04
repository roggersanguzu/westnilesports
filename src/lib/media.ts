export function optimizedMediaUrl(url: string, width = 1200) {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/(?:[^/]*\/)*f_auto/.test(url)) return url;
  return url.replace("/upload/", `/upload/f_auto/q_auto:eco/c_limit,w_${Math.max(160, Math.min(width, 1920))}/`);
}
