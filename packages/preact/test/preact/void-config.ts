import { createRequire } from 'node:module';
import { join } from 'node:path';
import type { VoidConfig } from 'void/config';

/** Stand-ins for the config helpers upstream tests import from Void's source, which the package does not export. */
export function readConfig(root: string): VoidConfig {
  const file = join(root, 'void.config.ts');
  const loaded: { default: VoidConfig } = createRequire(file)(file);
  return loaded.default;
}

export function renderVoidConfig(config: VoidConfig): string {
  return `import { defineConfig } from 'void/config';\n\nexport default defineConfig(${JSON.stringify(config, null, 2)});\n`;
}
