# StationeersLua Documentation

Documentation site for [StationeersLua](https://github.com/orbitalfoundrymodteam/StationeersLua) — Lua scripting for Stationeers programmable chips.

Built with [VitePress](https://vitepress.dev/).

## Extension REST API (Swagger)

OpenAPI 3 spec: `docs/public/openapi/extension-api.yaml`

Swagger reference UI: [Guide → Extension REST API (Swagger)](docs/guide/extension-rest-api.md) (embedded in the VitePress site).

## Local Development

```bash
npm install
npm run docs:dev
```

## Build

```bash
npm run docs:build
npm run docs:preview
```

## Deploy

Push to `main` — GitHub Actions will automatically build and deploy to GitHub Pages.

### GitHub Pages Setup

1. Go to **Settings → Pages** in your GitHub repo
2. Set **Source** to **GitHub Actions**
3. Push to `main` and the workflow will deploy automatically

### Custom domain

The site is served from `https://stationeerslua.orbitalfoundry.cc/`, set under **Settings → Pages → Custom domain**. It sits at the root of the domain, so `base` in `docs/.vitepress/config.mts` stays:

```ts
base: '/',
```
