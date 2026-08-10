export function extractImageUrls(text = "") {
  const pattern = /!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]+)/gi;
  const exts = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"];
  const seen = new Set();
  const urls = [];
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const url = (match[1] || match[2]).replace(/[.,;)]+$/, "");
    const path = new URL(url).pathname.toLowerCase();
    if (exts.some((e) => path.endsWith(e)) && !seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }
  return urls;
}