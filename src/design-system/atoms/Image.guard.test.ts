import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const designSystemRoot = join(__dirname, '..');

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return collectSourceFiles(path);
    }

    if (entry.name.endsWith('.tsx') && !entry.name.endsWith('.test.tsx')) {
      return [path];
    }

    return [];
  });
}

describe('Image guard', () => {
  it('requires a width prop on every design-system Image usage', () => {
    const usages = collectSourceFiles(designSystemRoot).flatMap((file) => {
      const source = readFileSync(file, 'utf8');
      return [...source.matchAll(/<Image\b[\s\S]*?\/>/g)].map((match) => ({
        file,
        snippet: match[0],
      }));
    });

    for (const usage of usages) {
      expect(usage.snippet).toMatch(/\bwidth=/);
    }
  });

  it('requires recyclingKey when Image is marked as a list cell', () => {
    const usages = collectSourceFiles(designSystemRoot).flatMap((file) => {
      const source = readFileSync(file, 'utf8');
      return [...source.matchAll(/<Image\b[\s\S]*?\/>/g)].map((match) => match[0]);
    });

    for (const snippet of usages) {
      if (/\binList\b/.test(snippet)) {
        expect(snippet).toMatch(/\brecyclingKey=/);
      }
    }
  });
});
