import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const SNAPS_VIRTUAL_ID = 'virtual:archive-snaps';
const RESOLVED_SNAPS_VIRTUAL_ID = '\0' + SNAPS_VIRTUAL_ID;
const SUPPORTED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function scanSnapsDirectory(rootDir: string) {
  const snapsDir = path.resolve(rootDir, 'public/media/archive/snaps');
  if (!fs.existsSync(snapsDir)) return [];

  const entries = fs
    .readdirSync(snapsDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        SUPPORTED_IMAGE_EXTS.has(path.extname(entry.name).toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  return entries.map((entry, idx) => {
    const filename = entry.name;
    const baseName = filename.replace(/\.[^.]+$/, '');
    const readableTitle = baseName.replace(/[_-]+/g, ' ').trim();
    const urlPath = encodeURI(`/media/archive/snaps/${filename}`);

    return {
      id: `snap-${String(idx + 1).padStart(2, '0')}`,
      filename,
      title: readableTitle,
      alt: `Photograph ${readableTitle}`,
      src: urlPath,
    };
  });
}

function archiveSnapsPlugin(): Plugin {
  let rootDir = process.cwd();
  return {
    name: 'archive-snaps-manifest',
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === SNAPS_VIRTUAL_ID) return RESOLVED_SNAPS_VIRTUAL_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_SNAPS_VIRTUAL_ID) return null;
      const snaps = scanSnapsDirectory(rootDir);
      return `export default ${JSON.stringify(snaps)};`;
    },
    configureServer(server) {
      const snapsDir = path.resolve(rootDir, 'public/media/archive/snaps');
      server.watcher.add(snapsDir);
      const invalidate = (filePath: string) => {
        if (path.resolve(filePath).startsWith(snapsDir)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_SNAPS_VIRTUAL_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: 'full-reload' });
          }
        }
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), archiveSnapsPlugin()],
});
