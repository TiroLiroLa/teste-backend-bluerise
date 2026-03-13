function durationToSeconds(duration) {
  const match = String(duration).trim().match(/^(\d+)([smhd])$/i);

  if (!match) {
    throw new Error('Formato de duracao invalido. Use exemplos como 15m, 7d, 30s.');
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();

  const units = {
    s: 1,
    m: 60,
    h: 3600,
    d: 86400,
  };

  return value * units[unit];
}

module.exports = {
  durationToSeconds,
};
