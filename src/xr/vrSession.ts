/** Mirrors options used by three.js VRButton (Quest / PCVR). */

export const VR_SESSION_INIT: XRSessionInit = {
    optionalFeatures: ['local-floor', 'bounded-floor', 'layers'],
};

export async function requestImmersiveVRSession(): Promise<XRSession | null> {
    if (!('xr' in navigator) || !navigator.xr) {
        return null;
    }

    const ok = await navigator.xr.isSessionSupported('immersive-vr');

    if (!ok) {
        return null;
    }

    return navigator.xr.requestSession('immersive-vr', VR_SESSION_INIT);
}
