export function stopOscillatorNodes(nodes: OscillatorNode[]): void {
    for (const o of nodes) {
        try {
            o.stop();
            o.disconnect();
        } catch {
            /* ignore */
        }
    }
}
