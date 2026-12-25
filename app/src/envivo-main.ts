import './styles/base.css';
import { renderEnVivo } from './ui/envivo';

const root = document.querySelector<HTMLElement>('#app');
if (root) renderEnVivo(root, import.meta.env.VITE_WORKER_URL);
