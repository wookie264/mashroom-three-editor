import { useEffect, useState } from 'react';
import * as THREE from 'three';

export function useThreeCamera(container: HTMLDivElement | null) {
    const [camera, setCamera] = useState<THREE.PerspectiveCamera | null>(null);

    useEffect(() => {
        if (!container) return;

        const { clientWidth, clientHeight } = container;

        const cam = new THREE.PerspectiveCamera(75, clientWidth / clientHeight, 0.1, 1000);
        cam.position.set(3, 3, 5);
        cam.lookAt(0, 0, 0);

        setCamera(cam);

        return () => {
            setCamera(null);
        };
    }, [container]);

    return camera;
}
