# Project Report: Moving Three.js into React

## 1. Why the Old Way Didn't Work
In traditional Three.js tutorials, you often see all the code in one big file. This causes a few problems when you try to build a real app:

*   **Memory Leaks (The "Trash" Problem)**: In 3D programming, if you delete an object from the screen, it stays in your graphics card's memory unless you manually double-check and throw it away. It's easy to forget this, which slows down your computer.
*   **Messy Code (The "Spaghetti" Problem)**: When everything (lights, camera, objects) is defined in one global place, it's hard to separate them. If you wanted two 3D windows on the same page, the code would get very confused.
*   **React Conflicts**: React draws the screen whenever things change. The old way of doing Three.js assumes it runs once and never stops. When these two meet, you might get two scenes running on top of each other or flashing screens.

## 2. How We Moved It to React
We used **React Hooks** to organize the 3D world. Think of Hooks as specialized workers who handle just one job each.

*   **`useThreeScene`**: The "Set Designer". It builds the stage, puts up the lights, and lays down the floor. It effectively says, "Here is the empty world."
*   **`useThreeCamera`**: The "Cameraman". It sets up the camera, decides where to point it, and makes sure the aspect ratio matches your screen size.
*   **`useThreeRenderer`**: The "Painter". It takes what the Cameraman sees and actually draws the picture onto the `<canvas>` element in your browser.

By splitting these up, our main component (`EditorCanvas`) just acts like a manager, telling these workers when to start working.

## 3. Key Decisions We Made

### Separate Workers (Hooks)
We kept the Scene separate from the Renderer. This is like keeping the script of a play separate from the theater building. If we want to move the play to a different theater (different renderer), we don't have to rewrite the script.

### Using `useState` for Controls
We switched to `useState` for the mouse controls (`OrbitControls`).
*   **Why?** React needs to know when the controls are ready so it can tell the animation loop, "Okay, the user can now spin the camera." If we didn't do this, the rotation might not work for the first split-second.

### "Client-Side Only"
We told Next.js to only run this code in the browser (`'use client'`).
*   **Why?** 3D graphics need a browser window (`window`) and a graphics card. Servers don't have screens, so trying to run this code on the server would crash the app.

## 4. Things We Left Simple (Trade-offs)

*   **Manual Control**: We are writing a lot of "manual" code to add cubes and lights. There is a popular library called `@react-three-fiber` that does this automatically (like HTML tags `<mesh />`), but doing it manually helps you understand exactly how Three.js works under the hood.
*   **Resizing**: Currently, the canvas resizes when the window resizes. In a complex dashboard, we might want it to resize when just the side-panel moves.

## 5. Next Steps for a Pro App

If you wanted to turn this into a professional product, here is what we would do:

1.  **Switch to React Three Fiber (R3F)**: It makes writing 3D code much faster and easier, functioning more like standard HTML/React.
2.  **Loading Spinners**: Add a "Loading..." screen while big 3D models are downloading.
3.  **Better Tests**: Add automated tests to take screenshots of the canvas and make sure updates don't break the visuals.
