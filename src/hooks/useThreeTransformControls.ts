import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

export function useThreeTransformControls(
    camera: THREE.Camera | null,
    renderer: THREE.WebGLRenderer | null,
    scene: THREE.Scene | null,
    orbitControls: any // We need to disable orbit controls while dragging
) {
    const [transformControls, setTransformControls] = useState<TransformControls | null>(null);

    useEffect(() => {
        if (!camera || !renderer || !scene) return;

        const controls = new TransformControls(camera, renderer.domElement);

        // Add controls to scene so the helper lines are visible
        // TransformControls extends Object3D, but type definitions can sometimes be loose.
        // We cast to Object3D to satisfy the scene.add signature if TS complains.
        // SAFETY CHECK: Ensure it is a valid Object3D before adding
        if ((controls as any).isObject3D) {
            scene.add(controls as unknown as THREE.Object3D);
        } else {
            console.warn('TransformControls instance is not an Object3D. It might not render correctly.');
        }

        // Event Listeners for dragging
        // We disable orbit controls when dragging the transform gizmo to prevent conflict
        const callbackCahange = (event: any) => {
            if (orbitControls) {
                orbitControls.enabled = !event.value;
            }
        };

        controls.addEventListener('dragging-changed', callbackCahange);

        setTransformControls(controls);

        return () => {
            controls.removeEventListener('dragging-changed', callbackCahange);
            controls.detach();
            if ((controls as any).isObject3D) {
                scene.remove(controls as unknown as THREE.Object3D);
            }
            controls.dispose();
            setTransformControls(null);
        };
    }, [camera, renderer, scene, orbitControls]);

    return transformControls;
}
