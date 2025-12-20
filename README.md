# Mashroom Three.js Editor

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![CI Status](https://github.com/wookie264/mashroom-three-editor/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-13+-black.svg)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0+-38B2AC.svg)
![CI Status](https://github.com/<your-username>/mashroom-three-editor/actions/workflows/ci.yml/badge.svg)

A professional, production-ready migration of the legacy Three.js editor to a modern **Next.js (App Router)**, **TypeScript**, and **React Hooks** architecture.

---

## 📑 Table of Contents
- [Project Overview](#-project-overview)
- [Features](#-features)
- [Key Fixes & Improvements](#-key-fixes--improvements)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [CI/CD](#-cicd)
- [Notes & Architecture](#-notes--architecture)
- [Troubleshooting](#-troubleshooting)
- [License](#-license)

---

## 📖 Project Overview

This project is a technical proof-of-concept demonstrating how to migrate imperative, legacy WebGL code (typical of the original Three.js editor) into a declarative, type-safe React environment.

**Goal:** Transform the monolithic and globally-scoped original editor into a **modular, hook-based system** that is safe for modern React lifecycles, free of memory leaks, and capable of concurrent rendering (e.g., inside Next.js layouts).

---

## ✨ Features

- **Modern Stack**: Built with Next.js 13+ (App Router), strict TypeScript, and Tailwind CSS.
- **Hook-Based Architecture**: Rendering, Camera, Scene, and Controls logic are separated into reusable custom hooks.
- **Lazy Loading**: The heavy 3D editor component is lazy-loaded (`next/dynamic`) to ensure optimal initial page load and client-side safety.
- **Interactive Controls**: Integrated `OrbitControls` for smooth navigation.
- **Responsive Layout**: The canvas automatically resizes to fit its parent container without stretching or distortion.
- **Robust Animation Loop**: A custom `useAnimationLoop` hook ensures the loop stops immediately upon component unmount.
- **Visuals**:
    - **Green Cube**: Rotating 3D mesh.
    - **Lighting**: Ambient and Directional lights with shadow casting.
    - **Helpers**: Grid helper and shadow-receiving ground plane.

---

## 🔧 Key Fixes & Improvements

We identified and resolved several critical architectural issues found in the original Three.js implementations:

1.  **Race Condition Fixed (Black Screen)**:
    *   *Issue:* Camera initialization inside `useEffect` often happened after the render loop had started, resulting in valid Scene/Renderer but null Camera.
    *   *Fix:* Implemented a **Callback Ref** pattern to guarantee the camera and dependencies initialize strictly *after* the DOM is ready.

2.  **"Zombie" Loops Terminated**:
    *   *Issue:* Original examples often leave `requestAnimationFrame` running globally.
    *   *Fix:* Our `useAnimationLoop` hook automatically cancels the frame request when the component unmounts, preventing CPU waste and errors.

3.  **Global Namespace Pollution Removed**:
    *   *Issue:* Relied on `window.scene` or `window.camera`.
    *   *Fix:* All state is encapsulated within the `EditorCanvas` component scope. Multiple editors can now run on the same page without conflict.

4.  **Memory Leak Prevention**:
    *   *Issue:* Geometries and Materials remaining in GPU memory.
    *   *Fix:* Automatic traversal and `dispose()` calls on all scene objects during unmount.  

---

## 📂 Project Structure

```bash
src/
├── app/
│   └── page.tsx              # Entry point. Lazy loads EditorCanvas.
├── components/
│   ├── EditorCanvas.tsx      # Main View Component. Orchestrates hooks.
│   └── EditorErrorBoundary.tsx # Error boundary for WebGL crashes.
└── hooks/
    ├── useThreeScene.ts      # Scene Graph, Lights, Grid Helpers.
    ├── useThreeRenderer.ts   # WebGLRenderer, Shadows, Pixel Ratio.
    ├── useThreeCamera.ts     # Camera state & Resize logic.
    ├── useOrbitControls.ts   # Interaction controls.
    └── useAnimationLoop.ts   # Safe RequestAnimationFrame wrapper.
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js `20.x` or later.
- npm, yarn, or pnpm.

### 1. Clone & Install
```bash
git clone https://github.com/wookie264/mashroom-three-editor.git
cd mashroom-three-editor
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. You should see the rotating cube and grid.

### 3. Build for Production
```bash
npm run build
npm start
```

---

## ⚙️ CI/CD

The project employs a robust **GitHub Actions** workflow (`.github/workflows/ci.yml`) to ensure code quality on every push.

**Workflow Steps:**
1.  **Checkout Code**: Pulls the latest commit.
2.  **Setup Node.js**: Installs the specified Node version.
3.  **Type Check**: Runs `npx tsc --noEmit` to verify type safety without generating output files.
4.  **Build**: Runs `npm run build` to verify the Next.js production build succeeds.

![Workflow Badge](https://github.com/wookie264/mashroom-three-editor/actions/workflows/ci.yml/badge.svg)

---

## 📝 Notes & Architecture

For a deep dive into the migration process, technical decisions, and regression verification, please refer to the internal documentation:

*   **[REPORT.md](./REPORT.md)**: Comprehensive technical report on the migration strategy and findings.
*   **[NOTES.md](./NOTES.md)**: Raw development notes and issue tracking.
*   **[BLACK_SCREEN_FIX.md](./BLACK_SCREEN_FIX.md)**: Detailed post-mortem of the camera race condition fix.

---

## 🛠 Troubleshooting

**1. Black Screen / Loading Forever?**
*   Ensure that `EditorCanvas.tsx` is using the latest `useThreeCamera` hook with the `useState` callback ref pattern.
*   Check the browser console for specific WebGL errors.

**2. "Window is not defined"**
*   This is a Next.js SSR issue. Ensure `EditorCanvas` is imported with `next/dynamic` and `ssr: false` in `page.tsx`.

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
