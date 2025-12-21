import { useState, useEffect } from 'react';
import * as THREE from 'three';

export function useThreeScene() {
    const [scene] = useState(() => {
        const sceneInstance = new THREE.Scene();
        sceneInstance.background = new THREE.Color(0x000000);
        return sceneInstance;
    });

    useEffect(() => {
        // --- Setup Scene Objects ---

        // Add GridHelper
        const gridHelper = new THREE.GridHelper(20, 20);
        gridHelper.name = 'GridHelper';
        scene.add(gridHelper);

        // Add Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        ambientLight.name = 'AmbientLight';
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 10, 7);
        dirLight.castShadow = true;
        dirLight.name = 'DirectionalLight';
        scene.add(dirLight);

        // Add Ground Plane for Shadows
        const planeGeometry = new THREE.PlaneGeometry(20, 20);
        const planeMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        plane.rotation.x = -Math.PI / 2;
        plane.receiveShadow = true;
        plane.name = 'GroundPlane';
        scene.add(plane);

        return () => {
            // --- Cleanup ---
            scene.remove(gridHelper);
            scene.remove(ambientLight);
            scene.remove(dirLight);
            scene.remove(plane);

            gridHelper.dispose();
            dirLight.dispose();

            planeGeometry.dispose();
            planeMaterial.dispose();

            // Note: We do NOT dispose the scene itself here as the hook returns a stable reference
            // but we want to ensure it's clean for re-population if this effect re-runs.
        };
    }, [scene]);

    // Cleanup entire scene on unmount of the hook (component using it)
    useEffect(() => {
        return () => {
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    object.geometry.dispose();
                    if (object.material instanceof THREE.Material) {
                        object.material.dispose();
                    }
                }
            });
            scene.clear();
        };
    }, [scene]);

    return scene;
}
