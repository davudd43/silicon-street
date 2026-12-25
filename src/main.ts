import './styles/tokens.css';
import './styles/main.css';
import { GameEngine } from './core/GameEngine';

window.addEventListener('DOMContentLoaded', () => {
  const engine = new GameEngine();
  (window as unknown as { __SILICON_STREET__?: GameEngine }).__SILICON_STREET__ = engine;
});
