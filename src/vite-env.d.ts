/// <reference types="vite/client" />

declare module 'virtual:archive-snaps' {
  export interface DetectedSnapEntry {
    id: string;
    filename: string;
    title: string;
    alt: string;
    src: string;
  }

  const snaps: DetectedSnapEntry[];
  export default snaps;
}
