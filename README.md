# SYNTHESIS — AI Image Studio & Benchmarks

## Run in Visual Studio Code / Visual Studio

1. Install **Node.js 20+** (https://nodejs.org/)
2. Open this folder in **VS Code** (or Visual Studio 2022 as a Node.js/TypeScript folder)
3. Open the integrated terminal (`Ctrl + ~`) and run:

```bash
npm install
npm run dev
```

4. Open the printed localhost URL (usually `http://localhost:5173`).

## Build for Production Deployment (Vercel / Netlify / Cloudflare Pages / Azure Static Web Apps)

```bash
npm run build
```

Deploy the generated `dist/` folder, or connect this Git repository directly to Vercel/Netlify (Build command: `npm run build`, Output directory: `dist`).
