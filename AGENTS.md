# AGENTS.md

## Cursor Cloud specific instructions

"Into the Animal Cell" is a single, fully client-side React + TypeScript + Three.js (`@react-three/fiber` / `drei`) educational 3D game built with Vite. There is no backend, database, or external service — everything runs in the browser.

### Services / commands
- **Dev server:** `npm run dev` (Vite, serves on `http://localhost:5173`). Use `npm run dev -- --host 0.0.0.0` if you need it reachable from outside the VM.
- **Build (also the only typecheck):** `npm run build` runs `tsc -b && vite build`. There is no separate typecheck script, so use the build to verify types.
- **Preview built output:** `npm run preview`.
- **Lint:** none configured (no ESLint/Prettier setup in the repo). Do not expect a `lint` script.
- **Tests:** none configured (no test runner or test files). Do not expect a `test` script.

### Non-obvious notes
- The app renders WebGL. Verifying real changes requires loading it in a browser (WebGL works in the VM's Chrome) — a headless HTTP 200 check is not sufficient proof the 3D scene renders.
- On startup the app preloads all `.glb` models and textures from `public/assets/` and shows a loading overlay until done; wait for it to reach 100% before the 3D cell scene and quest UI appear.
- Vite build warns that the JS chunk is >500 kB (Three.js). This is expected and not an error.
- Path alias `@/` maps to `src/` (configured in both `vite.config.ts` and `tsconfig.json`).
