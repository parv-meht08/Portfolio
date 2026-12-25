import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { duration, ease } from './motion.js';

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);

// The same curves Motion uses, under names GSAP understands.
CustomEase.create('site-out', ease.out.join(','));
CustomEase.create('site-in-out', ease.inOut.join(','));
gsap.defaults({ ease: 'site-out', duration: duration.base });

export { gsap, ScrollTrigger, useGSAP };
