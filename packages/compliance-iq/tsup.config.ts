import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'react/jsx-runtime'
  ],
  // Bundle everything else, including @synteraiq/design-system
  noExternal: [
    '@synteraiq/design-system'
  ],
  tsconfig: 'tsconfig.build.json'
});