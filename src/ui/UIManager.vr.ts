/** WebXR availability copy + CTA state for the menu panel. */
export async function refreshVRAvailability(status: HTMLElement, vrImmersiveBtn: HTMLButtonElement): Promise<void> {
    if (!window.isSecureContext) {
        const httpsHint = `https://${location.host}${location.pathname}${location.search}`;
        status.textContent = `Opened over HTTP. For Quest, use HTTPS — e.g. npm run dev:https, then ${httpsHint}`;
        vrImmersiveBtn.disabled = true;

        return;
    }

    if (!('xr' in navigator) || !navigator.xr) {
        status.textContent = 'WebXR not exposed. Use Meta Quest Browser inside the headset for immersive VR.';
        vrImmersiveBtn.disabled = true;

        return;
    }

    try {
        const ok = await navigator.xr.isSessionSupported('immersive-vr');

        if (ok) {
            status.textContent = 'VR available. Use “Enter VR” and allow the system prompt.';
            vrImmersiveBtn.disabled = false;
        } else {
            status.textContent = 'This browser does not report immersive-vr support.';
            vrImmersiveBtn.disabled = true;
        }
    } catch {
        status.textContent = 'Could not query WebXR.';
        vrImmersiveBtn.disabled = true;
    }
}
