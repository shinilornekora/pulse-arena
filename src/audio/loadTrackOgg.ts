/** Fetch and decode `/audio/track.ogg` when the server returns it. */
export async function tryLoadTrackOgg(): Promise<{ ok: true; element: HTMLAudioElement } | { ok: false; message: string }> {
    try {
        const res = await fetch('/audio/track.ogg', { method: 'GET' });

        if (!res.ok) {
            return { ok: false, message: `track.ogg missing (${res.status})` };
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const el = new Audio();
        el.src = url;
        el.preload = 'auto';
        await new Promise<void>((resolve, reject) => {
            el.oncanplaythrough = () => resolve();
            el.onerror = () => reject(new Error('decode'));
            el.load();
        });

        return { ok: true, element: el };
    } catch {
        return { ok: false, message: 'Could not load /audio/track.ogg — using built-in tick audio.' };
    }
}
