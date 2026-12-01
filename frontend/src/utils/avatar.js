export function avatarUrl(seed, style = "glyphs") {
  const s = encodeURIComponent(String(seed || "Tabsy"));
  return `https://api.dicebear.com/11.x/${style}/svg?seed=${s}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

