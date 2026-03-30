import '@/styles/global.css';
import { Game } from '@/app/Game';

if (!window.isSecureContext && location.protocol === 'http:') {
    const bar = document.createElement('div');
    bar.className = 'https-only-banner';
    bar.setAttribute('role', 'status');
    const target = `https://${location.host}${location.pathname}`;
    bar.innerHTML = `<strong>Для VR на Quest нужен HTTPS.</strong> Сейчас <code>http://</code> — WebXR отключён. На ПК: <code>npm run dev:https</code>, затем откройте в шлеме: <code>${target}</code>`;
    document.body.prepend(bar);
}

const root = document.querySelector<HTMLElement>('#app');

if (!root) {
    throw new Error('Missing #app');
}

const game = new Game(root);
void game.init();
