import { useState, useEffect } from 'react';
import * as THREE from 'three';

export function useThreeRenderer(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
    const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        const rendererInstance = new THREE.WebGLRenderer({
            canvas: canvasRef.current,
            antialias: true,
            alpha: true,
        });
        rendererInstance.shadowMap.enabled = true;
        rendererInstance.shadowMap.type = THREE.PCFSoftShadowMap;

        // Default size configuration could go here, but usually handled by resize logic
        // We'll just create and return it.

        setRenderer(rendererInstance);

        return () => {
            rendererInstance.dispose();
            setRenderer(null);
        };
    }, [canvasRef]);

    return renderer;
}
