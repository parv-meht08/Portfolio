import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { duration, ease } from './motion.js';

// Import this through loadGsap.js, so it stays out of the first download.
gsap.registerPlugin(ScrollTrigger, CustomEase);

// The same curves Motion uses, under names GSAP understands.
CustomEase.create('site-out', ease.out.join(','));
CustomEase.create('site-in-out', ease.inOut.join(','));
gsap.defaults({ ease: 'site-out', duration: duration.base });

export { gsap, ScrollTrigger };
