# UI-COMPONENTS

## Getting Started

1. Make sure you have [NodeJS](https://nodejs.org/) and [npm](https://www.npmjs.com/) installed.
2. Install your dependencies

   ```
   npm install
   ```

3. Start Storybook

   ```
   npm run storybook # Runs storybook
   ```

## Path import alias

This project utilizes alias only for the storybook implementation, the modules to be exposed in the package are not aliased since the package will be consumed by the core apps and they may not have the same alias configuration nor the same folder structure.

## Adding dependencies

Ensure that new dependencies are added to both devDependencies and peerDependencies if required in the client's project.

### When to Avoid Peer Dependencies

While most dependencies should be peer dependencies to avoid version conflicts and duplicate packages, there are specific cases where a dependency should be a direct dependency instead:

- When a third-party library encounters rendering errors due to its unique distribution method or packaging structure, making it incompatible with peer dependency resolution.

This exception helps prevent runtime errors and ensures consistent behavior across different client implementations.

## Installing in Your Client Session

When installing the package, you have access to different export paths optimized for specific use cases.

### Default ESM Export (Recommended)

The package’s default export path `'./'` uses ECMAScript modules (ESM), providing an optimized build for modern JavaScript environments. This approach is recommended for most applications:

```bash
npm install @synteriq/ui-components
```

```typescript
import { SomeComponent } from '@synteriq/ui-components';
```

This setup is efficient and works seamlessly with frameworks like Next.js, Vite, and other ESM-compatible environments.
