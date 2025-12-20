'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { useThreeScene } from '@/hooks/useThreeScene';
import { useThreeRenderer } from '@/hooks/useThreeRenderer';
import { useAnimationLoop } from '@/hooks/useAnimationLoop';

const EditorCanvas: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Custom hooks
    const scene = useThreeScene();
    const renderer = useThreeRenderer(canvasRef);
    const cubeRef = useRef<THREE.Mesh | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

    useEffect(() => {
        if (!containerRef.current || !renderer || !scene) return;
        console.log("EditorCanvas mounted with renderer");

        // --- Setup Camera ---
        const camera = new THREE.PerspectiveCamera(
            75,
            containerRef.current.clientWidth / containerRef.current.clientHeight,
            0.1,
            1000
        );
        camera.position.z = 5;
        camera.position.y = 2;
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        // Initial Resize to match container
        renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);

        // --- Add Cube (Specific to this component) ---
        const geometry = new THREE.BoxGeometry();
        const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const cube = new THREE.Mesh(geometry, material);
        cube.position.y = 0.5;
        scene.add(cube);
        cubeRef.current = cube;

        // --- Resize Handler ---
        const handleResize = () => {
            if (!containerRef.current) return;

            const width = containerRef.current.clientWidth;
            const height = containerRef.current.clientHeight;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();

            renderer.setSize(width, height);
        };

        window.addEventListener('resize', handleResize);

        // --- Cleanup ---
        return () => {
            window.removeEventListener('resize', handleResize);

            // Cleanup component-specific objects
            scene.remove(cube);
            geometry.dispose();
            material.dispose();
        };
    }, [scene, renderer]);

    // --- Animation Loop ---
    const animate = useCallback(() => {
        if (cubeRef.current) {
            cubeRef.current.rotation.x += 0.01;
            cubeRef.current.rotation.y += 0.01;
        }
        if (renderer && scene && cameraRef.current) {
            renderer.render(scene, cameraRef.current);
        }
    }, [renderer, scene]);

    useAnimationLoop(animate);

    return (
        <div
            ref={containerRef}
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
