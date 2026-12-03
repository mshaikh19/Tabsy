const MAX_SIZE = 8 * 1024 * 1024;

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read the receipt file."));
    reader.readAsDataURL(file);
  });

const sha256 = async (file) => {
  if (window.crypto?.subtle) {
    const buffer = await file.arrayBuffer();
    const digest = await window.crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return `local-${file.size}-${file.lastModified}`;
};

export const fileToReceipt = async (file) => {
  if (!file) return null;
  if (file.size > MAX_SIZE) throw new Error("Receipt must be 8 MB or smaller.");
  if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
    throw new Error("Receipt must be a JPG, PNG, or PDF.");
  }
  const [url, hash] = await Promise.all([readAsDataUrl(file), sha256(file)]);
  return { url, hash, filename: file.name };
};