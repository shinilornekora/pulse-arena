export async function tryPlayHtmlAudio(el: HTMLAudioElement, onEnded: () => void): Promise<{ ok: true } | { ok: false; error: string }> {
    el.currentTime = 0;
    el.onended = onEnded;
    el.volume = 0.55;

    try {
        await el.play();

        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
}
