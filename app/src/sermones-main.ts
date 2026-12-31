import './styles/base.css';
import { renderSermones } from './ui/sermones';

const root = document.querySelector<HTMLElement>('#app');
if (root) void renderSermones(root);
