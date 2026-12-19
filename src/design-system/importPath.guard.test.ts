import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = join(__dirname, '../..');

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === 'design-system' || entry.name === 'node_modules') {
        return [];
      }

      return collectSourceFiles(path);
    }

    if (/\.(ts|tsx)$/.test(entry.name)) {
      return [path];
    }

    return [];
  });
}

describe('design system import path', () => {
  it('is imported only through @ds outside the design-system folder', () => {
    const files = [
      ...collectSourceFiles(join(projectRoot, 'src')),
      ...collectSourceFiles(join(projectRoot, 'app')),
    ];

    for (const file of files) {
      const source = readFileSync(file, 'utf8');

      expect(source).not.toMatch(/from ['"]@\/design-system/);
      expect(source).not.toMatch(/from ['"]\.\.\/.*design-system/);
    }
  });
});
