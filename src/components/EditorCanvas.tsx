'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import * as THREE from 'three';
import { useThreeScene } from '@/hooks/useThreeScene';
import { useThreeRenderer } from '@/hooks/useThreeRenderer';
import { useThreeCamera } from '@/hooks/useThreeCamera';
import { useAnimationLoop } from '@/hooks/useAnimationLoop';
import { useOrbitControls } from '@/hooks/useOrbitControls';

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

    const cubeRef = useRef<THREE.Mesh | null>(null);

    // We don't need a local cameraRef anymore as we use the managed `camera` state
    // But if we wanted to access it in animate without dependency, we could ref-sync it.
    // For now, we pass `camera` to animate directly.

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

        // --- Add Cube (Specific to this component) ---
        const geometry = new THREE.BoxGeometry();
        // Use StandardMaterial for lighting/shadows
        const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
        const cube = new THREE.Mesh(geometry, material);
        cube.position.y = 0.5;
        cube.castShadow = true;
        scene.add(cube);
        cubeRef.current = cube;

        // --- Cleanup ---
        return () => {
            window.removeEventListener('resize', handleResize);

            // Cleanup component-specific objects
            scene.remove(cube);
            geometry.dispose();
            material.dispose();
        };
    }, [scene, renderer, camera, container]);

    // --- Animation Loop ---
    const animate = useCallback(() => {
        if (cubeRef.current) {
            cubeRef.current.rotation.x += 0.01;
            cubeRef.current.rotation.y += 0.01;
        }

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
            style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}
        >
            <canvas
                ref={canvasRef}
                style={{ display: 'block', width: '100%', height: '100%' }}
            />
        </div>
    );
};

export default EditorCanvas;
