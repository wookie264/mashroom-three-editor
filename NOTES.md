# NOTES — Three.js Editor Migration Analysis

## 1. Original Three.js Editor Problems

The original Three.js editor (and many legacy WebGL implementations) suffers from several architectural issues that make it difficult to integrate into modern web applications:

- **Global State Usage**: It heavily relies on global singletons or globally accessible variables (`window.editor`, `signals`), making it nearly impossible to have multiple independent editor instances on the same page.
- **Permanent Animation Loops**: The animation loop often runs continuously in the global scope. If the editor view is hidden or the component is destroyed, the loop continues to consume CPU/GPU cycles unless manually stopped.
- **Lack of Cleanup**: Three.js objects (Geometries, Materials, Textures, WebGLContexts) must be manually disposed. The original architecture often lacks a strict ownership model, leading to memory leaks where detached DOM nodes or JS objects retain references to heavy GPU resources.
- **Risks in Modern React Environments**: In React 18+ (especially with Strict Mode), components mount, unmount, and remount strictly to test resilience. Legacy Three.js code often initializes once globally; when React remounts, it may create duplicate canvases, contexts, or event listeners without cleaning up the old ones, leading to errors and performance degradation.

## 2. How My React Implementation Fixes These Issues

The implementation in `mashroom-three-editor` solves these problems by strictly adhering to React's lifecycle and ownership models:

- **Scoped State Ownership**: The `scene` and `renderer` are not global. They are created inside custom hooks (`useThreeScene`, `useThreeRenderer`) which are tied to the lifecycle of the `EditorCanvas` component. If you mount two `EditorCanvas` components, they will have completely isolated scenes and renderers.
- **Enforced Lifecycle Guarantees**:
    - **Initialization**: Resources are created lazily when the component mounts.
    - **Stability**: `useRef` is used effectively to maintain references to mutable Three.js objects (like the camera or specific meshes) without triggering unnecessary React re-renders.
    - **Resilience**: The code handles React Strict Mode correctly. If the component unmounts and remounts, the cleanup functions run, disposing of the old context, and a fresh one is created.
- **Cleanup on Unmount**: The `useEffect` hooks in `useThreeScene` and `useThreeRenderer` return cleanup functions. When the component unmounts:
    - The renderer calls `.dispose()` to free the WebGL context.
    - The scene hook traverses all objects and disposes of their geometries and materials, preventing GPU memory leaks.
- **Next.js Safety**: By checking for `canvasRef.current` and using `useEffect`, the code ensures that Three.js (which requires the `window` and DOM) only runs on the client side, avoiding Server-Side Rendering (SSR) crashes.

## 3. Animation Loop Management

The animation loop is managed via the `useAnimationLoop` custom hook, providing a robust abstraction over `requestAnimationFrame`:

1.  **Starting**: When `EditorCanvas` mounts, `useAnimationLoop` is called with an `animate` callback. Inside the hook's `useEffect`, `requestAnimationFrame` is triggered immediately.
2.  **Updating**: The hook uses a `callbackRef` pattern. This allows the `animate` function defined in `EditorCanvas` (which captures the current `scene` and `renderer`) to be updated without stopping and restarting the loop. This is a critical performance optimization.
3.  **Stopping**: The `useEffect` in `useAnimationLoop` returns a cleanup function. When `EditorCanvas` unmounts, `cancelAnimationFrame` is called immediately.
4.  **Comparison**: Unlike the original editor, which might keep a loop running in the background, this implementation guarantees that if the component is removed from the DOM, the loop stops instantly, freeing up the main thread.

## 4. Memory & Performance Improvements

- **Leak Prevention**:
    - **WebGL Contexts**: `useThreeRenderer` ensures `renderer.dispose()` is called, preventing the "Too many active WebGL contexts" error.
    - **GPU Memory**: `useThreeScene` implements a traversal cleanup strategy. It iterates through the scene graph on unmount and calls `.dispose()` on every geometry and material found.
- **Resource Management**: The `EditorCanvas` explicitly cleans up its own local objects (the cube, its geometry, and material) in addition to the generic scene cleanup. This ownership model (creator cleans up) is excellent.
- **CPU Usage**: The loop only runs when the component is mounted.
- **Edge Cases**:
    - The current `window` resize listener in `EditorCanvas` is global. While it cleans up correctly, using a `ResizeObserver` on the container would be more robust for performance if the container size changes without a window resize.

## 5. React Correctness Review

- **useEffect Usage**: The dependency arrays are largely correct. `useThreeScene` creates the scene once (correct). `useThreeRenderer` depends on `canvasRef` (correct). `EditorCanvas` correctly depends on `[scene, renderer]`.
- **Refs vs State**: The implementation correctly uses `useRef` for mutable Three.js objects (camera, cube, loop request ID). This avoids triggering React reconciliations for every frame, which is essential for 60FPS performance.
- **Client-Only Execution**: The checks for `canvasRef.current` inside effects ensure that code runs only when the DOM is ready, which is safe for Next.js SSR.
- **Concerns**:
    - The camera is created inside a `useEffect` in `EditorCanvas` rather than a hook or state. While functional, this means `cameraRef.current` is `null` for the first render cycle. The animation loop handles this safely with a check (`if (... cameraRef.current)`), but it delegates camera management to the view layer rather than a logic layer.

## 6. What Is NOT Implemented

Comparing this codebase to a full Three.js editor, several key features are missing (evidenced by empty files or missing logic):

- **Camera Abstraction**: `useThreeCamera.ts` and `createCamera.ts` are empty. Camera logic is currently hardcoded in `EditorCanvas`.
- **Resize Logic**: `useResize.ts` is empty. Resizing is currently handled via a basic window event listener in the component.
- **Transform Controls**: `TransformControlsUI.tsx` is empty. There is no ability to move, rotate, or scale objects interactively.
- **Scene Graph/UI**: There is no UI to list objects, change properties, or add new meshes.
- **Serialization**: No code exists to save/load scenes (JSON export/import).
- **Acceptability**: For a technical challenge focusing on *architecture* and *migration*, this is acceptable. The core loop, state management, and cleanup infrastructure are the hardest parts to get right in React; features can be added on top of this solid foundation.

## 7. What I Would Improve in Production

- **Architecture**:
    - Implement the missing `useThreeCamera` hook to decouple camera logic from the canvas component.
    - Introduce a React Context (`SceneContext`) to allow deeply nested UI components (like a Sidebar) to access and modify the scene without prop drilling.
- **Performance**:
    - Replace `window.addEventListener('resize')` with a `ResizeObserver` hook monitoring the parent container. This allows the editor to be resizable within a layout (e.g., collapsible sidebars) without relying on the window size.
- **UX**:
    - Implement `OrbitControls` or `TransformControls` (from `three/examples/...`) to allow user interaction.
- **Testing**:
    - Add unit tests for the hooks to verify that `dispose` methods are called upon unmount (mocking Three.js objects).
