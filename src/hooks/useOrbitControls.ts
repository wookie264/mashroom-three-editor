import { useEffect, useState } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as THREE from 'three';

export function useOrbitControls(
    camera: THREE.Camera | null,
    renderer: THREE.WebGLRenderer | null
) {
    const [controls, setControls] = useState<OrbitControls | null>(null);

    useEffect(() => {
        if (!camera || !renderer) return;

        const controlsInstance = new OrbitControls(camera, renderer.domElement);
        controlsInstance.enableDamping = true;
        controlsInstance.dampingFactor = 0.05;

        setControls(controlsInstance);

        return () => {
            controlsInstance.dispose();
            setControls(null);
        };
    }, [camera, renderer]);

    return controls;
}
