import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const distDir = new URL('../../../dist', import.meta.url).pathname;

// Mark dist/cjs as CommonJS so Node loads .js files there as CJS even though root package.json has "type": "module".
writeFileSync(join(distDir, 'cjs', 'package.json'), JSON.stringify({ type: 'commonjs' }, null, 2) + '\n');

// Ensure 'use client' directive is preserved at the top of react/client bundles for Next.js App Router.
for (const format of ['esm', 'cjs']) {
  for (const file of ['react.js', 'client.js']) {
    const filePath = join(distDir, format, file);
    if (!existsSync(filePath)) continue;
    const content = readFileSync(filePath, 'utf8');
    if (!content.startsWith("'use client'") && !content.startsWith('"use client"')) {
      writeFileSync(filePath, `'use client';\n${content}`);
    }
  }
}
