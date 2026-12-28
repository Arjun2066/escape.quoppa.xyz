declare module 'virtual:rooms' {
  const rooms: { slug: string; title: string; description: string; author: string; difficulty: 'easy' | 'medium' | 'hard'; minutes: number; cover: string }[];
  export default rooms;
}
