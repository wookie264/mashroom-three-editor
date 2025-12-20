import { useState, useEffect } from 'react';
import * as THREE from 'three';

export function useThreeScene() {
    const [scene] = useState(() => {
        const sceneInstance = new THREE.Scene();
        sceneInstance.background = new THREE.Color(0x000000);

        // Add GridHelper
        const gridHelper = new THREE.GridHelper(20, 20);
        sceneInstance.add(gridHelper);

        return sceneInstance;
    });

    useEffect(() => {
        return () => {
            // Cleanup scene resources
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    object.geometry.dispose();
                    if (object.material instanceof THREE.Material) {
                        object.material.dispose();
                    } else if (Array.isArray(object.material)) {
                        object.material.forEach((m: THREE.Material) => m.dispose());
                    }
                }
            });
            scene.clear();
        };
    }, [scene]);

    return scene;
}
