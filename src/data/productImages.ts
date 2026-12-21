import heroAthletic from '../assets/hero-athletic.jpg';
import wheyProtein from '../assets/products/whey-protein.jpg';
import wheyIsolate from '../assets/products/whey-isolate.jpg';
import micellarCasein from '../assets/products/micellar-casein.jpg';
import wheyHydro from '../assets/products/whey-hydro.jpg';
import creatine300 from '../assets/products/creatine-300.jpg';
import creatine500 from '../assets/products/creatine-500.jpg';
import creatineCaps from '../assets/products/creatine-caps.jpg';
import bcaaTub from '../assets/products/bcaa-tub.jpg';
import eaaTub from '../assets/products/eaa-tub.jpg';
import glutamine from '../assets/products/glutamine.jpg';
import preworkoutStim from '../assets/products/preworkout-stim.jpg';
import preworkoutNonstim from '../assets/products/preworkout-nonstim.jpg';
import citrulline from '../assets/products/citrulline.jpg';
import massGainerBag from '../assets/products/mass-gainer-bag.jpg';
import massGainerXl from '../assets/products/mass-gainer-xl.jpg';
import omega3 from '../assets/products/omega3.jpg';
import multivitamin from '../assets/products/multivitamin.jpg';
import vitaminD3 from '../assets/products/vitamin-d3.jpg';
import zma from '../assets/products/zma.jpg';
import proteinBarBox from '../assets/products/protein-bar-box.jpg';
import proteinCookieBox from '../assets/products/protein-cookie-box.jpg';
import shaker700 from '../assets/products/shaker-700.jpg';
import liftingStraps from '../assets/products/lifting-straps.jpg';
import pillBox from '../assets/products/pill-box.jpg';

export const HERO_IMAGE = heroAthletic;

export const PRODUCT_IMAGES: Record<string, string> = {
  'whey-protein': wheyProtein,
  'whey-isolate': wheyIsolate,
  'micellar-casein': micellarCasein,
  'whey-hydro': wheyHydro,
  'creatine-300': creatine300,
  'creatine-500': creatine500,
  'creatine-caps': creatineCaps,
  'bcaa-tub': bcaaTub,
  'eaa-tub': eaaTub,
  'glutamine': glutamine,
  'preworkout-stim': preworkoutStim,
  'preworkout-nonstim': preworkoutNonstim,
  'citrulline': citrulline,
  'mass-gainer-bag': massGainerBag,
  'mass-gainer-xl': massGainerXl,
  'omega3': omega3,
  'multivitamin': multivitamin,
  'vitamin-d3': vitaminD3,
  'zma': zma,
  'protein-bar-box': proteinBarBox,
  'protein-cookie-box': proteinCookieBox,
  'shaker-700': shaker700,
  'lifting-straps': liftingStraps,
  'pill-box': pillBox,
};

export const IMAGE_PRESET_OPTIONS = Object.keys(PRODUCT_IMAGES);

export function resolveProductImage(image: string): string {
  if (!image) return PRODUCT_IMAGES['whey-protein'];
  if (image in PRODUCT_IMAGES) return PRODUCT_IMAGES[image];
  if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('data:')) {
    return image;
  }
  return PRODUCT_IMAGES['whey-protein'];
}
