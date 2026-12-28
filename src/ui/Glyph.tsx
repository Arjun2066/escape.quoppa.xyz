/** Engraved symbols for cryptex rings and ledgers. */
const P: Record<string, React.ReactNode> = {
  sun: <><circle cx="24" cy="24" r="9" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x="22.2" y="3" width="3.6" height="8" rx="1" transform={`rotate(${i * 45} 24 24)`} />)}</>,
  moon: <path d="M31 6a19 19 0 1 0 0 36A15.5 15.5 0 0 1 31 6z" />,
  star: <path d="m24 4 5.4 13.6L44 18.6 32.8 28l3.6 14.4L24 34.4l-12.4 8L15.200 28 4 18.600l14.600-1z" />,
  hourglass: <path d="M10 4h28v5H10zM10 39h28v5H10zM13 10h22c0 8-6 11-8.500 14C29 27 35 30 35 38H13c0-8 6-11 8.500-14C19 21 13 18 13 10z" />,
  eye: <path fillRule="evenodd" d="M24 10C13 10 5 18.500 2 24c3 5.500 11 14 22 14s19-8.500 22-14c-3-5.500-11-14-22-14zm0 5c8 0 13.500 5.500 16.300 9C37.500 27.500 32 33 24 33S10.500 27.500 7.700 24C10.500 20.500 16 15 24 15zm0 3.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z" />,
  key: <path fillRule="evenodd" d="M24 3a10 10 0 0 0-2.500 19.700V45h5v-4h7v-4.500h-7V33h5v-4.500h-5v-5.800A10 10 0 0 0 24 3zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z" />,
  gear: <path fillRule="evenodd" d="M21 3h6l1 5.500 4 1.700 4.700-3.200 4.300 4.300-3.200 4.700 1.700 4L45 21v6l-5.500 1-1.700 4 3.200 4.700-4.300 4.300-4.700-3.200-4 1.700L27 45h-6l-1-5.500-4-1.700-4.700 3.200L7 36.700l3.200-4.700-1.700-4L3 27v-6l5.500-1 1.700-4L7 11.300 11.300 7l4.700 3.200 4-1.700zm3 14a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />,
  crown: <path d="m5 13 9 9 10-15 10 15 9-9-4 23H9zM9 39h30v4H9z" />,
  anchor: <path fillRule="evenodd" d="M24 3a6 6 0 0 0-2.500 11.400V18H14v4.500h7.500v16C15 37.500 11 33 10 28l-5 3c2 8 9.500 14 19 14s17-6 19-14l-5-3c-1 5-5 9.500-11.500 10.500v-16H34V18h-7.500v-3.600A6 6 0 0 0 24 3zm0 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />,
  feather: <path d="M42 5C24 5 11 15 11 31l-6 11 3 2 6-9c16 1 27-11 28-30zM16 29c4-8 10-13 18-17-6 6-11 11-15 17z" />,
};
export const GLYPH_NAMES = Object.keys(P);
export const isGlyph = (s: string) => s in P;

export function Glyph({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  if (!P[name]) return <span className={`font-display font-bold ${className ?? ''}`} style={{ fontSize: size * (name.length > 2 ? 0.4 : 0.85), lineHeight: 1 }}>{name}</span>;
  return <svg viewBox="0 0 48 48" width={size} height={size} fill="currentColor" className={className} role="img" aria-label={name}>{P[name]}</svg>;
}
