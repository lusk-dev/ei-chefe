import { getImage } from 'astro:assets';
import bgHero from '../assets/images/bg-hero.webp';

export function loadHeroImage() {
  return getImage({
    src: bgHero,
    widths: [640, 960, 1280, 1920],
    sizes: '100vw',
    format: 'webp',
  });
}
