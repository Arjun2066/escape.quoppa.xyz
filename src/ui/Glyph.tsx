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
  lion: <path fillRule="evenodd" d="M24 1.5L27.2 7.8L32.6 3.2L33.2 10.3L39.9 8.1L37.7 14.8L44.8 15.4L40.2 20.8L46.5 24L40.2 27.2L44.8 32.6L37.7 33.2L39.9 39.9L33.2 37.7L32.6 44.8L27.2 40.2L24 46.5L20.8 40.2L15.4 44.8L14.8 37.7L8.1 39.9L10.3 33.2L3.2 32.6L7.8 27.2L1.5 24L7.8 20.8L3.2 15.4L10.3 14.8L8.1 8.1L14.8 10.3L15.4 3.2L20.8 7.8zM24 11.5a12.5 12.5 0 1 0 0 25 12.5 12.5 0 0 0 0-25zM24 14c6 0 10 4.5 10 10 0 4-3 6-4.5 9-1 2-3 3-5.5 3s-4.5-1-5.5-3C17 30 14 28 14 24c0-5.5 4-10 10-10zM17.5 21.5l5 2.5-4 1.5zM30.5 21.5l-5 2.5 4 1.5zM21 28h6l-2.2 3v1.8h-1.6V31z" />,
  eagle: <path fillRule="evenodd" d="M27 14L32 10L43 5L47 13L43 14.5L46.5 21L41 21L43 27.5L37 26L38 32.5L32 29L29 31L30 36L34 44L28 42L24 46.5L24 46.5L20 42L14 44L18 36L19 31L16 29L10 32.5L11 26L5 27.5L7 21L1.5 21L5 14.5L1 13L5 5L16 10L21 14zM24 2.5c4 0 5.5 3 5 6.5L28 15h-8l-1-4-6-1.5c1.5-4 5-7 11-7zM23 6.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" />,
  serpent: <><path d="M9 7.5c3-4 9-4.5 12-1.5 2 2 1.5 5-1 6-3 1.2-8 1-11.5-.5zM8.5 9.5L2 8l2.5 2L2 12.5z" /><path d="M18 9.5C30 5 41 9 40 16 39 24 13 20 11 29 9.5 38 24 42 33 39c5-2 8-5 11-3" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" /></>,
  badger: <><path fillRule="evenodd" d="M24 5C13 5 8 12 8 19c0 8 6 12 9 18 1.5 4 4 7 7 7s5.5-3 7-7c3-6 9-10 9-18 0-7-5-14-16-14zM15.5 11c-3 4-2.5 9 .5 14 2 3.5 3.5 7 4.5 10 .8-6-.5-10-1.5-14-.8-4-1.5-7-3.5-10zM32.5 11c3 4 2.5 9-.5 14-2 3.5-3.5 7-4.5 10-.8-6 .5-10 1.5-14 .8-4 1.5-7 3.5-10zM21.5 37h5L24 40.5z" /><path d="M8 5a5 5 0 0 0-3 8l3 2c.5-4 2.5-6.5 5-8.5A5 5 0 0 0 8 5zM40 5a5 5 0 0 1 3 8l-3 2c-.5-4-2.5-6.5-5-8.5A5 5 0 0 1 40 5z" /></>,
};
export const GLYPH_NAMES = Object.keys(P);
export const isGlyph = (s: string) => s in P;

export function Glyph({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  if (!P[name]) return <span className={`font-display font-bold ${className ?? ''}`} style={{ fontSize: size * (name.length > 2 ? 0.4 : 0.85), lineHeight: 1 }}>{name}</span>;
  return <svg viewBox="0 0 48 48" width={size} height={size} fill="currentColor" className={className} role="img" aria-label={name}>{P[name]}</svg>;
}
