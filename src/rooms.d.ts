declare module 'virtual:rooms' {
  const rooms: { slug: string; title: string; description: string; author: string; difficulty: 'easy' | 'medium' | 'hard'; minutes: number; cover: string }[];
  /** Layer pictures that also come in a phone size, as "/levels/room/path". Empty while developing. */
  export const small: string[];
  export default rooms;
}
