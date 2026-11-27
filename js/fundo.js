/* Fundo do site do Hamada: mesh gradient azul-noite do Paper Shaders (hero-kit), em baixa resolução
   (é um degradê, não precisa de mais), parado enquanto a página rola e quando a aba está escondida. */
import { ShaderMount, meshGradientFragmentShader, getShaderColorFromString, ShaderFitOptions } from './vendor/paper-shaders.min.mjs';

const el = document.createElement('div');
el.className = 'fundo'; el.setAttribute('aria-hidden', 'true');
document.body.prepend(el);
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cores = ['#03050b', '#070c22', '#10205e', '#04060f', '#1a2f8c'].map(getShaderColorFromString);
const VEL = .22;
const m = new ShaderMount(el, meshGradientFragmentShader, {
  u_colors: cores, u_colorsCount: cores.length, u_distortion: .85, u_swirl: .35, u_grainMixer: 0, u_grainOverlay: .06,
  u_fit: ShaderFitOptions.none, u_scale: 1.1, u_rotation: 0, u_offsetX: 0, u_offsetY: 0,
  u_originX: .5, u_originY: .5, u_worldWidth: 0, u_worldHeight: 0
}, { alpha: false, antialias: false, powerPreference: 'low-power' }, parado ? 0 : VEL, 4000, .5, 1280 * 720);

if (!parado) {
  let t = 0;
  addEventListener('scroll', () => { m.setSpeed(0); clearTimeout(t); t = setTimeout(() => m.setSpeed(VEL), 240); }, { passive: true });
  document.addEventListener('visibilitychange', () => m.setSpeed(document.hidden ? 0 : VEL));
}
