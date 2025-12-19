# Code Analysis: Three.js Editor

## What this code does
This code implements a *3D Scene Editor* for the web (similar to the official Three.js Editor or Blender).

- **Editor.js (The Brain):**  
  Manages the application state, including the scene, camera, objects, and undo/redo history.  
  It acts as a central hub that emits signals when something changes (selection, transforms, materials, etc.).

- **Viewport.js (The View):**  
  Renders the scene using Three.js and handles all user interaction, such as object selection, camera movement, and helpers (grid, axes).

---

## Critical Issues & Risks

Below is a list of architectural and lifecycle problems that make this code unsafe in a React component lifecycle, especially in a Next.js App Router environment.

### Issue 1: The “Zombie” Animation Loop (Unmounting Break)
The code starts a render loop using renderer.setAnimationLoop, but it never stops it.

*Result:*  
When a React component unmounts (for example, when navigating to another page), the animation loop continues running ~60 times per second, attempting to render to a non-existent canvas. This causes errors, unnecessary CPU/GPU usage, and potential device overheating.

In React StrictMode (enabled by default in Next.js), this problem is amplified because components may mount twice in development, duplicating animation loops.

---

### Issue 2: Memory Leaks from Event Listeners (“Backpack” Problem)
The code attaches multiple event listeners to global objects such as window, document, and editor.signals, but never removes them.

*Result:*  
Each time the editor is mounted, new listeners are added on top of the old ones. Over time, memory usage grows continuously until performance degrades or the browser tab crashes.

---

### Issue 3: GPU Memory Is Never Released
When objects are removed from the scene, the code removes them from JavaScript but does not call .dispose() on geometries, materials, or textures.

*Result:*  
GPU memory fills up with “ghost” resources that are no longer visible. Eventually, the WebGL context may be lost, forcing the browser to reset the renderer.

---

### Issue 4: Global Mutable State (Singletons)
Several values are shared globally at the module or browser level:

- _DEFAULT_CAMERA: A singleton camera shared by all editor instances
- signals: An implicit global dependency (expected to exist on window)
- link: A shared DOM element used for file saving

*Result:*  
Multiple editor instances on the same page will conflict with each other, mutating the same camera and shared state. Unmounting and remounting an editor can lead to unpredictable behavior.

---

### Issue 5: Direct DOM Manipulation (React Danger)
Viewport.js manually creates and appends DOM elements using appendChild.

*Result:*  
React expects to be the sole owner of the DOM tree. Direct DOM manipulation causes React to lose track of elements, leading to crashes, duplicated canvases, or unexpected removals during re-renders.

This code also assumes a browser-only environment (window, document), making it incompatible with server-side rendering without explicit client-only isolation.

---

### Issue 6: Unbatched Rendering (Performance Thrashing)
Adding or modifying objects often triggers an immediate call to render().

*Result:*  
Loading a scene with many objects causes multiple rapid redraws in a single frame, freezing the browser. Rendering should be batched or driven by a controlled animation loop.

---

## Summary
The original Three.js editor code works in a traditional imperative JavaScript environment but relies heavily on global state, unmanaged side effects, and implicit lifecycles.

Without significant refactoring, it is unsafe to use directly inside a React + Next.js application, where component mounting, unmounting, and strict lifecycle control are essential.