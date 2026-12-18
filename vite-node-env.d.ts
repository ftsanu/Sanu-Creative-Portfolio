declare const process: {
  cwd(): string;
};

declare module 'node:fs' {
  export interface Dirent {
    name: string;
    isFile(): boolean;
  }
  export function existsSync(path: string): boolean;
  export function readdirSync(
    path: string,
    options: { withFileTypes: true }
  ): Dirent[];
}

declare module 'node:path' {
  export function resolve(...paths: string[]): string;
  export function extname(p: string): string;
}
