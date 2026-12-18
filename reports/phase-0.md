# Phase 0 validation report

## Cloud host

Debian GNU/Linux 13 x86-64, Intel Xeon Platinum 8573C, five visible CPUs via nproc with a four-CPU quota. Blender ran with four threads. Memory limit 32 GiB, about 60 GiB free on the workspace volume at inspection. Non-root agent, no sudo executable. Home cache writes were restricted. GitHub HTTPS remote discovery succeeded against an initially empty repository. The package-manager network preset allowed npm downloads with the cache set to /workspace/scratch/npm. No additional network grants required.

Debian Blender 4.3.2+dfsg-2 was preinstalled at /usr/bin/blender. No installer or fallback runner was needed. See README.md for exact commands and tool versions.

## Checks

| Check | Observed result |
| --- | --- |
| Original request | cmp matched the uploaded 20,506-byte file |
| Blender background mode | Passed with native glTF export and NumPy |
| BLEND | 4,564,640 bytes, reopened in Blender, editable mesh and two packed maps |
| GLB | 4,616,832 bytes, one primitive, 95,316 indices, 31,772 triangles, two embedded PNG maps, 4:2:1 bounds |
| Repeat generation | Matching SHA-256 after seeding both noise sources |
| npm ci | 25 packages installed from the lockfile |
| npm run build | TypeScript and Vite passed. Static files total 5,325,202 bytes, before HTTP compression |
| Production browser smoke | 2 passed, 0 failed. Desktop 1440 × 900 and touch-enabled 390 × 844 viewport on headless Chromium 156.0.8078.79 |
| Browser assertions | Served GLB bytes matched the export. Named mesh loaded. Centre pixel showed clay colour. Orbit and zoom changed rendered pixels. Reset restored the sampled region and cleared rotation state. Measurement toggle showed three labels within horizontal bounds. Notes opened and closed. No page or console errors or HTTP errors observed. |

[Desktop](desktop.png) · [Desktop dimensions](desktop-dimensions.png) · [Phone viewport](mobile.png) · [Phone viewport dimensions](mobile-dimensions.png)

## Limits

The exporter reported the optional Draco library missing and an unwritable extensions cache. Neither is required for this standard GLB. npm warned about esbuild's install script policy and Vite flagged the 595.67 kB minified JS bundle (152.14 kB gzip). The actual installation, build and render worked. The static byte total is not measured network traffic. Chromium used software WebGL. The phone viewport test used a tap for dimensions and a simulated mouse drag for orbit. No physical handset, pinch gesture, sustained FPS, hosting or historical accuracy test was performed.
