'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import * as THREE from 'three';
import { useThreeScene } from '@/hooks/useThreeScene';
import { useThreeRenderer } from '@/hooks/useThreeRenderer';
import { useThreeCamera } from '@/hooks/useThreeCamera';
import { useAnimationLoop } from '@/hooks/useAnimationLoop';
import { useOrbitControls } from '@/hooks/useOrbitControls';
import { useThreeTransformControls } from '@/hooks/useThreeTransformControls';
import EditorToolbar from './EditorToolbar'; // Keeping for reference or removing if replaced?
import EditorMenubar from './EditorMenubar';

const EditorCanvas: React.FC = () => {
    // Use State for Container Ref (Callback Ref pattern) to ensure re-render when DOM is ready
    const [container, setContainer] = useState<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Custom hooks
    const scene = useThreeScene();
    const renderer = useThreeRenderer(canvasRef);
    // Camera dependent on container existence
    const camera = useThreeCamera(container);

    // Controls now receive a valid camera object once it's created
    const controls = useOrbitControls(camera, renderer);

    // Editor State
    const [selectedObject, setSelectedObject] = useState<THREE.Object3D | null>(null);

    // Transform Controls
    const transformControls = useThreeTransformControls(camera, renderer, scene, controls);

    // Attach/Detach transform controls when selection changes
    useEffect(() => {
        if (transformControls) {
            if (selectedObject) {
                transformControls.attach(selectedObject);
            } else {
                transformControls.detach();
            }
        }
    }, [selectedObject, transformControls]);

    useEffect(() => {
        if (!container || !renderer || !scene || !camera) return;
        console.log("EditorCanvas mounted with all resources");

        // --- Resize Handler ---
        const handleResize = () => {
            if (!container) return;

            const width = container.clientWidth;
            const height = container.clientHeight;

            // Avoid 0-size errors
            if (width === 0 || height === 0) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();

            renderer.setSize(width, height);
        };

        // Initial sizing
        handleResize();

        window.addEventListener('resize', handleResize);

        // --- Cleanup ---
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [scene, renderer, camera, container]);

    // --- Interaction Handlers ---
    const handlePointerDown = useCallback((event: React.PointerEvent) => {
        if (!container || !camera || !scene) return;

        // Calculate mouse position
        const rect = container.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(x, y), camera);

        // Check for TransformControls interaction first
        // If we click on the gizmo, we should NOT interpret it as a scene selection/deselection
        if (transformControls) {
            // We need to check if we hit the transform controls visual helper
            // The helper is added to the scene, so regular raycast works if recursive
            // FIX: Check if isObject3D to prevent "cannot read property test of undefined" errors (layers issue)
            if ((transformControls as any).isObject3D) {
                const controlsIntersects = raycaster.intersectObjects([transformControls as unknown as THREE.Object3D], true);
                if (controlsIntersects.length > 0) {
                    return; // Let TransformControls handle this interaction
                }
            }
        }

        // Standard Selection Logic
        const intersects = raycaster.intersectObjects(scene.children, false);

        // Filter: Only Meshes, and ignore GridHelper/GroundPlane/Helpers
        const validIntersects = intersects.filter(hit => {
            const obj = hit.object;
            return obj instanceof THREE.Mesh &&
                obj.name !== 'GridHelper' &&
                obj.name !== 'GroundPlane' &&
                obj.name !== 'DirectionalLight' && // Helpers sometimes have names
                obj.visible;
        });

        if (validIntersects.length > 0) {
            setSelectedObject(validIntersects[0].object);
        } else {
            setSelectedObject(null);
        }
    }, [camera, scene, container, transformControls]);

    // --- Toolbar Handlers ---
    const handleAddCube = () => {
        if (!scene) return;
        const geometry = new THREE.BoxGeometry();
        const material = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff });
        const cube = new THREE.Mesh(geometry, material);
        cube.position.y = 0.5;
        cube.castShadow = true;
        cube.receiveShadow = true;
        scene.add(cube);
        setSelectedObject(cube);
    };

    const handleAddSphere = () => {
        if (!scene) return;
        const geometry = new THREE.SphereGeometry(0.5, 32, 32);
        const material = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff });
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.y = 0.5;
        sphere.castShadow = true;
        sphere.receiveShadow = true;
        scene.add(sphere);
        setSelectedObject(sphere);
    };

    const handleReset = () => {
        if (!scene) return;

        // --- PROPER CLEANUP (Fixes Memory Leak) ---
        // Iterate backwards to safely remove items while looping
        for (let i = scene.children.length - 1; i >= 0; i--) {
            const obj = scene.children[i];

            // Only remove Meshes (keep lights, grid, etc. if desired, strictly mimicking 'Clear Scene')
            // For a true 'Reset', we might want to keep the infrastructure (Grid/Lights) but kill all user objects.
            if (obj instanceof THREE.Mesh && obj.name !== 'GridHelper' && obj.name !== 'GroundPlane') {
                // Dispose Geometry
                if (obj.geometry) obj.geometry.dispose();

                // Dispose Material
                if (obj.material) {
                    if (Array.isArray(obj.material)) {
                        obj.material.forEach(m => m.dispose());
                    } else {
                        obj.material.dispose();
                    }
                }

                scene.remove(obj);
            }
        }
        setSelectedObject(null);
    };


    // --- Animation Loop ---
    const animate = useCallback(() => {
        // No auto-rotation logic anymore, this is an Editor.

        if (controls) {
            controls.update();
        }

        if (renderer && scene && camera) {
            renderer.render(scene, camera);
        }
    }, [renderer, scene, camera, controls]);

    useAnimationLoop(animate);

    return (
        <div
            ref={setContainer}
            className="w-full h-full relative bg-neutral-900 overflow-hidden"
            onPointerDown={handlePointerDown}
        >
            <EditorMenubar
                onAddCube={handleAddCube}
                onAddSphere={handleAddSphere}
                onReset={handleReset}
            />

            <canvas
                ref={canvasRef}
                style={{ display: 'block', width: '100%', height: '100%' }}
            />
        </div>
    );
};

export default EditorCanvas;
