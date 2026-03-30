/** Small DOM helpers — editor UI only. */
export function createEl<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, textContent?: string): HTMLElementTagNameMap[K] {
    const n = document.createElement(tag);

    if (className) {
        n.className = className;
    }

    if (textContent !== undefined) {
        n.textContent = textContent;
    }

    return n;
}
