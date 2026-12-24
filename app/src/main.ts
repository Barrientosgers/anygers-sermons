import './styles/base.css';
import { renderInicio } from './ui/inicio';

const root = document.querySelector<HTMLElement>('#app');
if (root) renderInicio(root);
