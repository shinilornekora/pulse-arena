import './editor.css';
import { BeatmapEditorApp } from './EditorApp';

const root = document.getElementById('editor-root');

if (!root) {
    throw new Error('Missing #editor-root');
}

const app = new BeatmapEditorApp(root);
app.start();
