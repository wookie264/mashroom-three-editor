# Project# Mashroom Three.js Editor Assessment

## Scope & Limitations
Due to the time constraints and the focus on architectural quality over quantity, I implemented a **"Vertical Slice"** of the editor features, focusing on the core requirements:
*   **Reimplementation**: A robust Scene Graph, Object Creation, and Transformation system.
*   **Architecture**: Hook-based state management, Strict TypeScript, and proper Lifecycle handling.

**Intentionally Omitted:**
*   Advanced features like Texture/Material editing, File Export/Import, and Scripting were intentionally omitted to ensure the core migration was robust, type-safe, and performant. This allows for a clearer demonstration of the "Migrate to React/TS" challenge.ion

## Issues in the Original Example
The legacy Three.js implementation presented several challenges for a modern React application:

1.  **Memory Leaks**: In the original imperative code, resources like geometries, materials, and textures were not automatically disposed of when the container was removed. This leads to GPU memory leaks and degraded performance over time.
2.  **Monolithic Structure**: The logic for the scene, camera, and renderer was often tightly coupled in a single global scope or function. This made the code difficult to test, reuse, or extend (e.g., adding a second view).
3.  **Strict Mode Conflicts**: React Strict Mode mounts and unmounts components twice in development. The original code did not handle cleanup calls (`dispose`, `removeEventListener`), causing issues like duplicate canvases and ghost animation loops.

## Migration Approach
To adapt the code to React + TypeScript, we focused on encapsulation and strict lifecycle management:

*   **Hooks for Logic**: We extracted core Three.js responsibilities into custom hooks (`useThreeScene`, `useThreeCamera`, `useThreeRenderer`). This separates the "what" (Scene) from the "how" (Renderer).
*   **React State for references**: We used `useState` for objects that other parts of the app depend on (like `OrbitControls`). This ensures that dependent effects (like the animation loop) only run when their dependencies are fully initialized.
*   **Lifecycle Management**: Every hook uses `useEffect` to strictly manage initialization and cleanup. When a component unmounts, we traverse the scene to dispose of all meshes and materials, ensuring zero memory leaks.

## Architectural Decisions

### Separation of Scene and Renderer
We chose to decouple the `THREE.Scene` instance from the `THREE.WebGLRenderer`.
*   **Reason**: This allows for flexibility. The scene is data; the renderer is the presentation. We could purely swap the renderer (e.g., to WebGPU) without altering the scene logic.

### Dependency Injection
Dependencies (camera, scene, renderer) are passed as arguments to hooks (like `useOrbitControls`).
*   **Reason**: This avoids global state and makes the data flow explicit. It makes unit testing easier as we can mock these dependencies.

### Editor Interaction (Raycasting & TransformControls)
We implemented object selection using a `Raycaster` triggered by pointer events on the canvas wrapper.
*   **Logic**: When an object is selected, we attach a `TransformControls` instance to it.
*   **Constraint**: We explicitly disable `OrbitControls` while the user is dragging the transform gizmo to prevent conflicting camera movements, ensuring a smooth editing experience.

### 'use client' Directive
We explicitly marked the components as Client Components.
*   **Reason**: Three.js depends on the browser's `window` and `canvas` APIs, which are not available during Next.js server-side rendering.

## Trade-offs & Open Questions

*   **Manual Object Management**: We implemented the scene graph manually (adding meshes via code) rather than using a declarative library like `@react-three/fiber` (R3F).
    *   *Trade-off*: This requires more boilerplate code but provides complete transparency and control over the Three.js instance, demonstrating a deeper understanding of the underlying library for this assessment.
*   **Resize Logic**: Resizing is currently handled by listening to the global `window` resize event.
    *   *Open Question*: In a complex layout, the canvas might resize even if the window doesn't (e.g., collapsing a sidebar). A `ResizeObserver` on the parent container would be more robust but was omitted for simplicity.

## If This Were Production
If this were a production-grade application, I would:

1.  **Switch to @react-three/fiber**: For maintainability and declarative code, R3F is the industry standard for React Three.js apps. It handles the boilerplate (loop, resize, disposal) automatically.
2.  **Add Asset Loading States**: I would implement `React.Suspense` with a fallback UI (spinner) to handle the asynchronous loading of heavy 3D models and textures.
3.  **Implement Visual Regression Testing**: Automated tests that capture and compare canvas screenshots to prevent visual regressions during updates.
