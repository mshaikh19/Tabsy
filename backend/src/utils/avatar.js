const generateDiceBearAvatar = (seed, options = {}) => {
  const {
    style = "glyphs",
    size = 200,
    backgroundColor = "b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf",
    scale = 80,
    radius = 0,
  } = options;

  const encodedSeed = encodeURIComponent(seed);
  const params = new URLSearchParams({
    seed: encodedSeed,
    size: String(size),
    backgroundColor,
    scale: String(scale),
  });

  if (radius) params.set("radius", String(radius));

  return `https://api.dicebear.com/9.x/${style}/svg?${params.toString()}`;
};

const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarUrl = (user) => {
  if (user.avatarUrl) return user.avatarUrl;
  if (user.avatarEmoji) return `https://api.dicebear.com/9.x/glyphs/svg?seed=${encodeURIComponent(user.avatarEmoji)}&size=200`;
  return generateDiceBearAvatar(user.email || user.name || "user");
};

module.exports = {
  generateDiceBearAvatar,
  getInitials,
  getAvatarUrl,
};