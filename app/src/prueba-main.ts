import './styles/base.css';
import { renderPrueba } from './ui/prueba';

const root = document.querySelector<HTMLElement>('#app');
if (root) renderPrueba(root);
