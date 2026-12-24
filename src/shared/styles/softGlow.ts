/**
 * A soft circular glow as a CSS background. Eased stops avoid the visible
 * ring a single linear fade leaves, and no blur filter is needed.
 */
export const softGlow = (color: string) =>
  `radial-gradient(closest-side, ${color} 0%, color-mix(in srgb, ${color} 55%, transparent) 35%, color-mix(in srgb, ${color} 20%, transparent) 65%, transparent 100%)`;
