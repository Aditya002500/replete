---
name: Expo web + react-native-maps
description: react-native-maps imports native-only RN internals and crashes the entire web Metro bundle (not just the map component) when imported directly in a shared file like app/index.tsx.
---

`react-native-maps` (even pinned to the Expo-Go-compatible version) imports `codegenNativeCommands` and other native-only internals. If any shared route file imports it directly, Metro's web bundle fails entirely — the whole app (not just the map) breaks on web.

**Why:** Expo Router bundles all routes together for web, so a single bad native-only import anywhere in the route tree takes down the whole app, not just the screen using it.

**How to apply:** Never import `react-native-maps` directly in a file that gets bundled for web. Create a platform-split wrapper component (`AppMap.native.tsx` / `AppMap.web.tsx` + a shared `.types.ts` for the prop contract) and import the extensionless name (`@/components/AppMap`) from screens — Metro resolves the right file per platform automatically. For the web fallback, prefer a client-rendered tile map (e.g. Leaflet + OSM tile layer via a raw `<div>` + imperative Leaflet API) over embedding a third-party site in an `<iframe>` — embeds like `openstreetmap.org/export/embed.html` can return anti-bot/WebGL-challenge pages instead of the map in some environments.
