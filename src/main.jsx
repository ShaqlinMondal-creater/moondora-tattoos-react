import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BrandIntro, { BrandLockup, BrandWordmark } from './components/BrandIntro.jsx';
import SymbolicAtmosphere from './components/SymbolicAtmosphere.jsx';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

let brandIntroAttempted = false;
const works = ['Anubis', 'Butterfly', 'Koi', 'Eagle', 'Botanical', 'Mandala', 'Mahadev', 'Rose', 'Fine line', 'Ganesha', 'Warrior', 'Lettering'].map((name, id) => ({
  name,
  id,
  category: ['Mythology', 'Colour', 'Japanese', 'Blackwork', 'Floral', 'Geometric', 'Mythology', 'Blackwork', 'Fine line', 'Mythology', 'Japanese', 'Fine line'][id]
}));
const photo = (id) => `${import.meta.env.BASE_URL}assets/${id}.webp`;
let pendingArtworkTransition = null;
let artworkNavigationRequest = 0;

function decodeImage(image) {
  image.loading = 'eager';
  if (typeof image.decode === 'function') return image.decode();
  if (image.complete) {
    return image.naturalWidth > 0
      ? Promise.resolve()
      : Promise.reject(new Error(`Artwork image failed to load: ${image.src}`));
  }

  return new Promise((resolve, reject) => {
    image.addEventListener('load', resolve, { once: true });
    image.addEventListener('error', () => reject(new Error(`Artwork image failed to load: ${image.src}`)), { once: true });
  });
}

function setTransitionImage(image, className, rect) {
  image.className = className;
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
  image.style.cssText = '';
  Object.assign(image.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`
  });
  document.body.appendChild(image);
}

async function navigateToArtwork(event, work) {
  const sourceImage = event.currentTarget.querySelector('img');
  if (!sourceImage) {
    window.location.hash = `artwork/${work.id}`;
    return;
  }

  const request = ++artworkNavigationRequest;
  const currentHash = window.location.hash;
  const flightImage = sourceImage.cloneNode(false);
  const previousSource = document.querySelector('.artwork-main-image');
  const previousImage = previousSource?.cloneNode(false);

  try {
    await Promise.all([
      decodeImage(sourceImage),
      decodeImage(flightImage),
      ...(previousImage ? [decodeImage(previousImage)] : [])
    ]);
  } catch (error) {
    console.error('Unable to decode artwork images for the transition:', error);
    return;
  }

  if (request !== artworkNavigationRequest || window.location.hash !== currentHash || !sourceImage.isConnected) return;

  const { left, top, width, height } = sourceImage.getBoundingClientRect();
  if (!width || !height) {
    window.location.hash = `artwork/${work.id}`;
    return;
  }

  const rect = { left, top, width, height };
  let preservedRect;
  if (previousImage && previousSource?.isConnected) {
    const bounds = previousSource.getBoundingClientRect();
    if (bounds.width && bounds.height) {
      preservedRect = { left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height };
      previousImage.className = 'artwork-preserved-image';
      previousImage.style.cssText = '';
      Object.assign(previousImage.style, {
        left: `${preservedRect.left}px`,
        top: `${preservedRect.top}px`,
        width: `${preservedRect.width}px`,
        height: `${preservedRect.height}px`
      });
      document.body.appendChild(previousImage);
    }
  }

  setTransitionImage(flightImage, 'artwork-flight-image', rect);
  pendingArtworkTransition = {
    id: work.id,
    rect,
    flightImage,
    previousImage: preservedRect ? previousImage : null
  };
  window.location.hash = `artwork/${work.id}`;
}

function Reveal({ children, className = '' }) {
  return <section className={`story-scene ${className}`}>{children}</section>;
}

function CharacterReveal({ text }) {
  return text.split('').map((character, index) => (
    <span className="hero-title-char" aria-hidden="true" key={`${character}-${index}`}>
      {character === ' ' ? '\u00a0' : character}
    </span>
  ));
}

function MagneticLink({ href, children, className = 'cta', onClick }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let bounds;
    const moveX = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power2.out' });
    const moveY = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power2.out' });
    const measure = () => { bounds = el.getBoundingClientRect(); };
    const move = (event) => {
      if (!bounds) return;
      moveX((event.clientX - bounds.left - bounds.width / 2) * 0.1);
      moveY((event.clientY - bounds.top - bounds.height / 2) * 0.1);
    };
    const reset = () => {
      bounds = null;
      moveX(0);
      moveY(0);
    };
    el.addEventListener('pointerenter', measure);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', reset);
    return () => {
      el.removeEventListener('pointerenter', measure);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', reset);
      gsap.killTweensOf(el);
    };
  }, []);
  return <a ref={ref} className={className} href={href} onClick={onClick}>{children}</a>;
}

function Sketch() {
  const scenes = ['Sacred geometry', 'Lotus', 'Lunar phases', 'Mandala', 'Trishul-inspired line art', 'Koi fish', 'Botanical illustration', 'Abstract flowing ink'];
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const ref = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    let timer;
    let transition;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting && playing && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        timer = window.setInterval(() => {
          if (!svgRef.current) return;
          transition = gsap.to(svgRef.current, {
            autoAlpha: 0,
            scale: .97,
            duration: .3,
            ease: 'power2.inOut',
            onComplete: () => setScene((value) => (value + 1) % scenes.length)
          });
        }, 6000);
      }
    }, { threshold: 0.25 });
    if (ref.current) observer.observe(ref.current);
    return () => {
      clearInterval(timer);
      transition?.kill();
      if (svgRef.current) gsap.set(svgRef.current, { autoAlpha: 1, scale: 1 });
      observer.disconnect();
    };
  }, [playing]);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const reveal = gsap.fromTo(svg, {
      autoAlpha: 0,
      scale: .97,
      rotate: 1.2
    }, {
      autoAlpha: 1,
      scale: 1,
      rotate: 0,
      duration: .52,
      ease: 'power2.out'
    });
    return () => reveal.kill();
  }, [scene]);

  const drawings = [
    <g key="geometry">{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="150" cy="150" rx="48" ry="118" transform={`rotate(${i * 15} 150 150)`}/>)}</g>,
    <g key="lotus"><path d="M150 236C90 196 96 132 150 52C204 132 210 196 150 236Z"/>{[-68,-34,34,68].map((angle) => <path key={angle} transform={`rotate(${angle} 150 236)`} d="M150 236C90 196 102 132 150 78C198 132 210 196 150 236Z"/>)}<path d="M35 238C95 256 205 256 265 238"/></g>,
    <g key="lunar">{[0,1,2,3,4].map((i) => <g key={i} transform={`translate(${42+i*54} 150)`}><circle r="23"/>{i !== 0 && i !== 4 && <path d={`M0 -23 Q${(i-2)*18} 0 0 23 A23 23 0 0 1 0 -23`}/>}</g>)}</g>,
    <g key="mandala">{Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i*22.5} 150 150)`} d="M150 150Q125 85 150 28Q175 85 150 150Z"/>)}<circle cx="150" cy="150" r="34"/></g>,
    <g key="trishul"><path d="M150 256V58M150 58Q122 96 150 130Q178 96 150 58M150 130Q98 92 94 138M150 130Q202 92 206 138M116 256H184"/><circle cx="150" cy="58" r="8"/></g>,
    <g key="koi"><path d="M62 176C82 118 132 104 170 132C202 155 218 126 238 112C232 152 218 174 180 180C142 186 116 214 62 176Z"/><path d="M170 132Q190 166 180 180M238 112L270 92M238 112L270 132M62 176L36 198"/><circle cx="218" cy="142" r="3"/></g>,
    <g key="botanical"><path d="M150 264C148 206 152 150 150 48"/>{[70,105,145,185,220].map((y,i) => <g key={y} transform={`translate(150 ${y}) rotate(${i%2?25:-25})`}><path d="M0 0C-42-48-74-24-62 14C-28 24-8 18 0 0Z"/><path d="M0 0C42-48 74-24 62 14C28 24 8 18 0 0Z"/></g>)}</g>,
    <g key="ink">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${20+i*8} ${230-i*8}C${220-i*12} 290 ${35+i*20} 20 ${280-i*9} ${60+i*12}`}/>)}</g>
  ];

  return (
    <div ref={ref} className="sketch">
      <div className="paperhead">FIELD NOTES / 0{scene + 1}</div>
      <svg ref={svgRef} key={scene} viewBox="0 0 300 300" role="img" aria-label={scenes[scene]}>
        {drawings[scene]}
      </svg>
      <p className="sketch-title" aria-live="polite">{scenes[scene]}</p>
      <button className="sketch-pause" type="button" aria-pressed={!playing} onClick={() => setPlaying((value) => !value)}>
        {playing ? 'Pause motion' : 'Play motion'}
      </button>
    </div>
  );
}

function Gallery({ featured = false, onSelect = () => {} }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(featured ? 9 : works.length);
  const dialog = useRef(null);
  const galleryRef = useRef(null);

  useEffect(() => {
    if (featured && selected !== null && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [featured, selected]);

  const filtered = works.filter((work) => filter === 'All' || work.category === filter);
  const shown = filtered.slice(0, visible);

  useLayoutEffect(() => {
    if (featured || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !galleryRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.work', galleryRef.current).forEach((card) => {
        gsap.fromTo(card, { autoAlpha: 0, y: 22 }, {
          autoAlpha: 1,
          y: 0,
          duration: .65,
          ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 92%', once: true }
        });
      });
    }, galleryRef);
    return () => ctx.revert();
  }, [featured, filter, visible]);

  return (
    <>
      {!featured && <div className="filters" aria-label="Filter gallery">{['All', ...new Set(works.map((work) => work.category))].map((category) => <button key={category} aria-pressed={category === filter} onClick={() => { setFilter(category); setVisible(works.length); }}>{category}</button>)}</div>}
      <div className="gallery" ref={galleryRef}>
        {shown.map((work) => (
          <button className="work" key={work.id} onClick={(event) => featured ? setSelected(work) : onSelect(event, work)} aria-label={`View ${work.name}`}>
            <span className="work-image"><img loading="lazy" decoding="async" src={photo(work.id)} alt={`${work.name} tattoo artwork`} /></span>
            <span className="work-meta"><small>{work.category}</small><strong>{work.name}</strong><i>View ↗</i></span>
          </button>
        ))}
      </div>
      {visible < filtered.length && <button className="cta outline-button" type="button" onClick={() => setVisible((value) => value + 4)}>Show more <span>↓</span></button>}
      {featured && (
        <dialog ref={dialog} onClose={() => setSelected(null)}>
          <button className="dialog-close" type="button" onClick={() => dialog.current.close()} aria-label="Close">×</button>
          {selected && <><img src={photo(selected.id)} alt={selected.name} /><p>{selected.name} — {selected.category}</p></>}
        </dialog>
      )}
    </>
  );
}

function GalleryPage() {
  return (
    <section className="wrap archive gallery-page">
      <p className="eyebrow">Portfolio / 01—12</p>
      <h2>Selected <em>works.</em></h2>
      <Gallery onSelect={navigateToArtwork} />
    </section>
  );
}

function ArtworkPage({ work }) {
  const [transitioning, setTransitioning] = useState(() => Boolean(
    pendingArtworkTransition
    && pendingArtworkTransition.id === work.id
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const relatedWorks = works
    .filter((item) => item.id !== work.id)
    .sort((a, b) => Number(b.category === work.category) - Number(a.category === work.category));

  useLayoutEffect(() => {
    const transition = pendingArtworkTransition && pendingArtworkTransition.id === work.id
      ? pendingArtworkTransition
      : null;
    if (transition) {
      pendingArtworkTransition = null;
      if (window.scrollY) {
        const root = document.documentElement;
        const previousBehavior = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, 0);
        root.style.scrollBehavior = previousBehavior;
      }
    }

    let flightImage = transition?.flightImage;
    let previousImage = transition?.previousImage;
    let flightTween;
    let cancelled = false;
    const image = imageRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealDestination = () => {
      if (image) gsap.set(image, { autoAlpha: 1 });
      setTransitioning(false);
      flightImage?.remove();
      previousImage?.remove();
    };

    if (transition && image && frameRef.current && flightImage) {
      decodeImage(image).then(() => {
        if (cancelled) return;
        if (reducedMotion) {
          revealDestination();
          return;
        }

        const target = frameRef.current.getBoundingClientRect();
        flightTween = gsap.to(flightImage, {
          left: target.left,
          top: target.top,
          width: target.width,
          height: target.height,
          duration: .92,
          ease: 'power3.inOut',
          onComplete: revealDestination
        });
      }).catch((error) => {
        if (cancelled) return;
        console.error('Unable to decode the destination artwork:', error);
        revealDestination();
      });
    } else {
      flightImage?.remove();
      previousImage?.remove();
    }

    return () => {
      cancelled = true;
      flightTween?.kill();
      flightImage?.remove();
      previousImage?.remove();
    };
  }, [work.id]);

  return (
    <section className="artwork-page" aria-label={`${work.name} artwork`}>
      <a className="artwork-back" href="#gallery"><span aria-hidden="true">←</span> Back to Gallery</a>
      <div className="artwork-layout">
        <article className="artwork-main">
          <div className="artwork-image-frame" ref={frameRef}>
            <img
              ref={imageRef}
              className={`artwork-main-image${transitioning ? ' is-transition-hidden' : ''}`}
              src={photo(work.id)}
              alt={`${work.name} tattoo artwork`}
            />
          </div>
        </article>

        <aside className="artwork-related" aria-label="Related tattoo artwork">
          <div className="artwork-related-list" role="region" aria-label="Related artwork images" tabIndex={0}>
            {relatedWorks.map((item) => (
              <button className="artwork-related-card" key={item.id} type="button" onClick={(event) => navigateToArtwork(event, item)} aria-label={`View ${item.name}`}>
                <img loading="lazy" decoding="async" src={photo(item.id)} alt="" />
                <span className="artwork-related-overlay" aria-hidden="true">
                  <strong>{item.name}</strong>
                  <small>{item.category}</small>
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

const Book = ({ className = 'cta' }) => <MagneticLink href="#booking" className={className}><span>Begin your story</span><i aria-hidden="true">↗</i></MagneticLink>;

function Process() {
  const stages = [
    ['Consultation', 'Share the idea, meaning, placement and references that matter to you.', 'circle'],
    ['Concept and inspiration', 'Explore visual language, symbolism and the direction of the artwork.', 'compass'],
    ['Custom design', 'Refine scale, detail and composition around the individual canvas.', 'pen'],
    ['Tattoo session', 'Translate the finished concept into a considered mark through careful craft.', 'needle'],
    ['Healing and aftercare', 'Protect the work with clear guidance and attentive healing practices.', 'shield']
  ];
  return (
    <div className="process">
      {stages.map(([title, description, icon], index) => (
        <article className="process-step" key={title}>
          <div className="process-number">0{index + 1}</div>
          <div className="process-icon" aria-hidden="true">
            {icon === 'circle' && <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="7"/><path d="M32 11v42M11 32h42"/></svg>}
            {icon === 'compass' && <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="23"/><path d="M43 21L35 35l-14 8 8-14 14-8z"/><circle cx="32" cy="32" r="3"/></svg>}
            {icon === 'pen' && <svg viewBox="0 0 64 64"><path d="M17 47l5-15L45 9l10 10-23 23-15 5zM22 32l10 10M45 9l10 10"/></svg>}
            {icon === 'needle' && <svg viewBox="0 0 64 64"><path d="M43 9L20 32l12 12 23-23M20 32l-9 9 12 12 9-9M11 41l12 12"/></svg>}
            {icon === 'shield' && <svg viewBox="0 0 64 64"><path d="M32 8l20 8v13c0 14-8 23-20 27-12-4-20-13-20-27V16l20-8z"/><path d="M23 32l6 6 12-14"/></svg>}
          </div>
          <h3>{title}</h3>
          <p>{description}</p>
        </article>
      ))}
    </div>
  );
}

function Home({ brandIntroActive, navbarLogoRef }) {
  const story = useRef(null);
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo('.hero-atmosphere', { autoAlpha: 0 }, {
          autoAlpha: .84, duration: 1.4, ease: 'power2.out'
        }, 0)
        .fromTo('.heroCopy .eyebrow', { y: 16, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .55
        }, 0)
        .fromTo('.hero-title-char', { yPercent: 118, rotateX: -38, autoAlpha: 0 }, {
          yPercent: 0, rotateX: 0, autoAlpha: 1, duration: .82, stagger: .025, ease: 'power4.out'
        }, .18)
        .fromTo('.hero-line', { y: 20, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .55
        }, 1)
        .fromTo('.heroCopy .cta', { y: 18, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .5
        }, 1.14);

      gsap.fromTo('.heroimage img', { scale: 1.035, xPercent: -1 }, {
        scale: 1.12, xPercent: 1, duration: 22, ease: 'none'
      });

      gsap.fromTo('.philosophy-image', { scale: 1.13, yPercent: -4 }, {
        scale: 1.02,
        yPercent: 4,
        ease: 'none',
        scrollTrigger: { trigger: '.philosophy', start: 'top bottom', end: 'bottom top', scrub: .9 }
      });
      gsap.timeline({ scrollTrigger: { trigger: '.philosophy', start: 'top 90%', once: true } })
        .fromTo('.philosophy .eyebrow', { x: -18, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .5, immediateRender: false })
        .fromTo('.philosophy h2', { clipPath: 'inset(0 0 100% 0)', y: 24 }, {
          clipPath: 'inset(0 0 0% 0)', y: 0, duration: .68, ease: 'power3.out', immediateRender: false
        }, '-=.1')
        .fromTo('.philosophy-copy > p:last-child', { y: 18, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .45, immediateRender: false
        }, '-=.28');

      gsap.timeline({ scrollTrigger: { trigger: '.notebook', start: 'top 90%', once: true } })
        .fromTo('.notebook .sketch', { clipPath: 'inset(0 100% 0 0)' }, {
          clipPath: 'inset(0 0% 0 0)', duration: .65, ease: 'power3.inOut', immediateRender: false
        })
        .fromTo('.notebook > div:last-child > *', { y: 12, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .42, stagger: .06, immediateRender: false
        }, '-=.28');

      gsap.timeline({ scrollTrigger: { trigger: '.gallery-section', start: 'top 90%', once: true } })
        .fromTo('.gallery-section > .eyebrow', { y: 14, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .45, immediateRender: false
        })
        .fromTo('.gallery-section > h2', { clipPath: 'inset(0 0 100% 0)', y: 20 }, {
          clipPath: 'inset(0 0 0% 0)', y: 0, duration: .62, immediateRender: false
        }, '-=.12')
        .fromTo('.gallery-section .work-image', { clipPath: 'inset(0 0 100% 0)', y: 18 }, {
          clipPath: 'inset(0 0 0% 0)', y: 0, duration: .58, stagger: .035, ease: 'power3.out', immediateRender: false
        }, '-=.24');

      gsap.timeline({ scrollTrigger: { trigger: '.studio', start: 'top 90%', once: true } })
        .fromTo('.studio .imageframe', { clipPath: 'inset(0 100% 0 0)' }, {
          clipPath: 'inset(0 0% 0 0)', duration: .8, ease: 'power3.inOut', immediateRender: false
        })
        .fromTo('.studio .imageframe img', { scale: 1.12 }, {
          scale: 1, duration: .9, ease: 'power2.out', immediateRender: false
        }, '<')
        .fromTo('.studio > div:last-child > *', { x: 24, autoAlpha: 0 }, {
          x: 0, autoAlpha: 1, duration: .5, stagger: .06, immediateRender: false
        }, '-=.38');

      gsap.timeline({
        scrollTrigger: {
          trigger: '.process',
          start: 'top 88%',
          end: 'bottom 70%',
          scrub: .45
        }
      })
        .fromTo('.process', { '--process-progress': 0 }, {
          '--process-progress': 1, ease: 'none', immediateRender: false
        })
        .fromTo('.process-step', { y: 24, autoAlpha: .35 }, {
          y: 0, autoAlpha: 1, stagger: .07, ease: 'none', immediateRender: false
        }, 0);

      gsap.fromTo('.aftercare-image', { scale: 1.08, yPercent: -4 }, {
        scale: 1.02,
        yPercent: 4,
        ease: 'none',
        scrollTrigger: { trigger: '.aftercare', start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
      gsap.timeline({ scrollTrigger: { trigger: '.aftercare', start: 'top 90%', once: true } })
        .fromTo('.aftercare-copy .eyebrow', { x: -16, autoAlpha: 0 }, {
          x: 0, autoAlpha: 1, duration: .5, immediateRender: false
        })
        .fromTo('.aftercare-copy h2', { clipPath: 'inset(0 0 100% 0)', y: 22 }, {
          clipPath: 'inset(0 0 0% 0)', y: 0, duration: .7, immediateRender: false
        }, '-=.1')
        .fromTo('.aftercare-copy > p:not(.eyebrow), .aftercare-copy .cta', { y: 18, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .5, stagger: .06, immediateRender: false
        }, '-=.26');

      gsap.timeline({ scrollTrigger: { trigger: '.closing', start: 'top 90%', once: true } })
        .fromTo('.closing .eyebrow', { y: 16, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .5, immediateRender: false
        })
        .fromTo('.closing h2', { scale: .96, y: 28, autoAlpha: 0 }, {
          scale: 1, y: 0, autoAlpha: 1, duration: .75, ease: 'power3.out', immediateRender: false
        }, '-=.12')
        .fromTo('.closing .cta', { y: 16, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .55, immediateRender: false
        }, '-=.3');
    }, story.current);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={story} className="home-story">
      <section className="hero" aria-labelledby="hero-title">
        <div className="heroimage"><img src={photo(12)} alt="Tattoo artist at work" fetchPriority="high" decoding="async" /></div>
        <SymbolicAtmosphere />
        <div className="heroCopy">
          <p className="eyebrow">Independent tattoo artistry / India</p>
          <h1 id="hero-title" aria-label="Beyond the skin.">
            <span className="hero-title-line"><CharacterReveal text="Beyond" /></span>
            <span className="hero-title-line hero-title-line-accent"><em><CharacterReveal text="the skin." /></em></span>
          </h1>
          <p className="hero-line">Ink. Identity. Impermanence.</p>
          <Book />
        </div>
        <a className="scrollcue" href="#chapter">Scroll to explore <span aria-hidden="true" /></a>
      </section>
      <BrandIntro active={brandIntroActive} navbarLogoRef={navbarLogoRef} />
      <div className="ticker" aria-label="The art of permanence"><div><span>THE ART OF PERMANENCE — STORIES IN SKIN — ANCIENT SYMBOLS, MODERN EXPRESSION — BEYOND THE ORDINARY — </span><span aria-hidden="true">THE ART OF PERMANENCE — STORIES IN SKIN — ANCIENT SYMBOLS, MODERN EXPRESSION — BEYOND THE ORDINARY — </span></div></div>

      <div id="chapter">
        <Reveal className="philosophy">
          <div className="philosophy-image" aria-hidden="true" />
          <div className="philosophy-copy">
            <p className="eyebrow">01 / Philosophy</p>
            <h2 className="story-title">Some stories<br/>are <em>never erased.</em></h2>
            <p>Inspired by ancient symbolism and personal expression, each mark becomes part of a story that belongs to you.</p>
          </div>
        </Reveal>
      </div>

      <Reveal className="paper split wrap notebook">
        <Sketch />
        <div>
          <p className="eyebrow">02 / The artist's notebook</p>
          <h2 className="story-title">Every idea<br/>begins somewhere.</h2>
          <p>A continuous field of sacred geometry, organic forms and the movement of ink—drawn as studies in meaning.</p>
        </div>
      </Reveal>

      <Reveal className="wrap gallery-section">
        <p className="eyebrow">03 / Selected works</p>
        <h2 className="story-title">Living <em>canvas.</em></h2>
        <Gallery featured />
      </Reveal>

      <Reveal className="studio split wrap">
        <div className="imageframe"><img loading="lazy" decoding="async" src={photo(13)} alt="Artist portrait" /></div>
        <div>
          <p className="eyebrow">04 / Behind the ink</p>
          <h2 className="story-title">Made by<br/><em>human hands.</em></h2>
          <p>Personal artistic expression begins with listening. Symbolism is most powerful when it grows from the individual story behind an idea.</p>
          <p>From a first sketch to placement and final linework, the journey is a collaboration—balancing meaning, composition and the living character of skin.</p>
          <MagneticLink href="#about" className="cta"><span>The studio</span><i>↗</i></MagneticLink>
        </div>
      </Reveal>

      <Reveal className="wrap process-section">
        <p className="eyebrow">05 / Process</p>
        <h2 className="story-title">From thought <em>to skin.</em></h2>
        <Process />
      </Reveal>

      <Reveal className="aftercare">
        <div className="aftercare-image" aria-hidden="true" />
        <div className="aftercare-copy">
          <p className="eyebrow">06 / Aftercare</p>
          <h2 className="story-title">Art worth protecting.</h2>
          <p>Healing is part of the final work. Follow personalized dressing and aftercare instructions, avoid picking or soaking, and seek medical advice if redness, pain or fever worsens.</p>
          <MagneticLink href="#aftercare" className="cta"><span>Aftercare</span><i>↗</i></MagneticLink>
        </div>
      </Reveal>

      <Reveal className="closing">
        <p className="eyebrow">07 / Your next chapter</p>
        <h2 className="story-title">Make your <em>mark.</em></h2>
        <Book />
      </Reveal>
    </div>
  );
}

const bookingSlots = [
  '10:00 AM – 11:30 AM',
  '12:00 PM – 01:30 PM',
  '02:30 PM – 03:30 PM',
  '04:00 PM – 05:30 PM',
  '06:00 PM – 07:30 PM'
];
const bookingWeekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const bookingMonthFormatter = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });
const bookingDateFormatter = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });
const bookingDateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function Booking() {
  const [today] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  });
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const bookingDialog = useRef(null);
  const emailInput = useRef(null);

  const maximumDate = new Date(today);
  maximumDate.setDate(maximumDate.getDate() + 60);
  const firstBookableMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastBookableMonth = new Date(maximumDate.getFullYear(), maximumDate.getMonth(), 1);
  const bookedSlots = useMemo(() => new Map([
    [2, [bookingSlots[0], bookingSlots[2]]],
    [4, [bookingSlots[1]]],
    [7, [bookingSlots[0], bookingSlots[4]]],
    [10, [bookingSlots[2]]],
    [14, [bookingSlots[1], bookingSlots[3]]],
    [18, [bookingSlots[0]]],
    [23, [bookingSlots[1], bookingSlots[2]]],
    [28, [bookingSlots[4]]]
  ].map(([offset, slots]) => {
    const date = new Date(today);
    date.setDate(date.getDate() + offset);
    return [bookingDateKey(date), slots];
  })), [today]);

  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((monthStart.getDay() + daysInMonth) / 7) * 7;
  const calendarDays = Array.from({ length: cellCount }, (_, index) => {
    const day = index - monthStart.getDay() + 1;
    return day > 0 && day <= daysInMonth ? new Date(month.getFullYear(), month.getMonth(), day) : null;
  });
  const calendarWeeks = Array.from({ length: cellCount / 7 }, (_, index) => calendarDays.slice(index * 7, index * 7 + 7));
  const monthIndex = month.getFullYear() * 12 + month.getMonth();
  const firstMonthIndex = firstBookableMonth.getFullYear() * 12 + firstBookableMonth.getMonth();
  const lastMonthIndex = lastBookableMonth.getFullYear() * 12 + lastBookableMonth.getMonth();
  const canConfirm = Boolean(
    guestName.trim()
    && emailInput.current?.validity.valid
    && contactNumber.length === 10
    && paymentMethod
    && !confirmed
  );

  useEffect(() => {
    const dialog = bookingDialog.current;
    if (!dialog) return;
    if (selectedDate && selectedSlot && !dialog.open) dialog.showModal();
    if ((!selectedDate || !selectedSlot) && dialog.open) dialog.close();
  }, [selectedDate, selectedSlot]);

  const clearSelection = () => {
    setSelectedDate(null);
    setSelectedSlot('');
    setPaymentMethod('');
    setConfirmed(false);
  };
  const changeMonth = (offset) => {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    const nextMonthIndex = nextMonth.getFullYear() * 12 + nextMonth.getMonth();
    if (nextMonthIndex < firstMonthIndex || nextMonthIndex > lastMonthIndex) return;
    setMonth(nextMonth);
    clearSelection();
  };
  const selectDate = (date) => {
    setSelectedDate(date);
    setSelectedSlot('');
    setPaymentMethod('');
    setConfirmed(false);
  };

  return (
    <section className="booking-page">
      <header className="booking-heading">
        <h2>Choose your <em>moment.</em></h2>
        <p>Select a date and available time.</p>
      </header>

      <section className="booking-calendar-card" aria-label="Choose an appointment date">
        <div className="booking-calendar-heading">
          <div>
            <h3>{bookingMonthFormatter.format(month)}</h3>
          </div>
          <div className="booking-month-controls">
            <button type="button" aria-label="Previous month" disabled={monthIndex <= firstMonthIndex} onClick={() => changeMonth(-1)}>‹</button>
            <button type="button" aria-label="Next month" disabled={monthIndex >= lastMonthIndex} onClick={() => changeMonth(1)}>›</button>
          </div>
        </div>

        <div className="booking-weekdays" aria-hidden="true">
          {bookingWeekdays.map((day) => <span key={day}>{day}</span>)}
        </div>
        <div className="booking-weeks">
          {calendarWeeks.map((week, weekIndex) => {
            const expanded = week.some((date) => date && selectedDate && bookingDateKey(selectedDate) === bookingDateKey(date));
            return (
              <div className={`booking-week${expanded ? ' has-expanded' : ''}`} key={`week-${weekIndex}`}>
                {week.map((date, dayIndex) => {
                  if (!date) return <span className="booking-date-cell booking-date-cell-empty" key={`empty-${weekIndex}-${dayIndex}`} aria-hidden="true" />;
                  const dateKey = bookingDateKey(date);
                  const selected = selectedDate && bookingDateKey(selectedDate) === dateKey;
                  const isToday = bookingDateKey(today) === dateKey;
                  const unavailable = date < today || date > maximumDate;
                  const bookedForDate = bookedSlots.get(dateKey) || [];
                  return (
                    <div className={`booking-date-cell${selected ? ' is-expanded' : ''}`} key={dateKey}>
                      <button
                        type="button"
                        className={`booking-day${selected ? ' is-selected' : ''}${isToday ? ' is-today' : ''}`}
                        disabled={unavailable}
                        aria-label={bookingDateFormatter.format(date)}
                        aria-pressed={Boolean(selected)}
                        aria-current={isToday ? 'date' : undefined}
                        onClick={() => selectDate(date)}
                      >
                        {date.getDate()}
                      </button>
                      {selected && (
                        <div className="booking-day-slots" aria-live="polite">
                          <p className="booking-day-date">{bookingDateFormatter.format(date)}</p>
                          <div className="booking-time-list">
                            {bookingSlots.map((slot) => {
                              const booked = bookedForDate.includes(slot);
                              const timeSelected = selectedSlot === slot;
                              return (
                                <button
                                  type="button"
                                  key={slot}
                                  className={`booking-time${timeSelected ? ' is-selected' : ''}${booked ? ' is-booked' : ''}`}
                                  disabled={booked}
                                  aria-label={`${slot}, ${booked ? 'booked' : 'available'}`}
                                  aria-pressed={timeSelected}
                                  onClick={() => {
                                    setSelectedSlot(slot);
                                    setPaymentMethod('');
                                    setConfirmed(false);
                                  }}
                                >
                                  <span>{slot}</span>
                                  {booked && <span className="booking-slot-cross" aria-hidden="true">×</span>}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

      </section>

      <dialog ref={bookingDialog} className="booking-modal" aria-labelledby="booking-modal-title" onClose={() => {
        setSelectedSlot('');
        setPaymentMethod('');
        setConfirmed(false);
      }}>
        <form className="booking-checkout" onSubmit={(event) => {
          event.preventDefault();
          if (canConfirm) setConfirmed(true);
        }}>
          <button className="booking-modal-close" type="button" aria-label="Close booking dialog" onClick={() => bookingDialog.current?.close()}>×</button>
          <div className="booking-checkout-heading">
            <h3 id="booking-modal-title">Your session</h3>
            {selectedDate && <p>{bookingDateFormatter.format(selectedDate)} <span aria-hidden="true">·</span> {selectedSlot}</p>}
          </div>

          <label className="booking-field">
            Full name
            <input name="guestName" autoComplete="name" required value={guestName} onChange={(event) => { setGuestName(event.target.value); setConfirmed(false); }} />
          </label>
          <label className="booking-field">
            Email address
            <input ref={emailInput} name="guestEmail" type="email" autoComplete="email" required value={guestEmail} onChange={(event) => { setGuestEmail(event.target.value); setConfirmed(false); }} />
          </label>
          <label className="booking-field booking-contact-field">
            Contact number
            <span className="booking-phone-input">
              <span className="booking-phone-code">+91</span>
              <input
                name="contactNumber"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="[0-9]{10}"
                maxLength={10}
                required
                value={contactNumber}
                onChange={(event) => {
                  setContactNumber(event.target.value.replace(/\D/g, '').slice(0, 10));
                  setConfirmed(false);
                }}
              />
            </span>
          </label>

          <fieldset className="booking-payment">
            <legend>Choose payment</legend>
            <label className={`booking-payment-option${paymentMethod === 'online' ? ' is-selected' : ''}`}>
              <input type="radio" name="paymentMethod" value="online" checked={paymentMethod === 'online'} onChange={() => { setPaymentMethod('online'); setConfirmed(false); }} />
              <span><strong>Online Payment</strong></span>
            </label>
            <label className={`booking-payment-option${paymentMethod === 'studio' ? ' is-selected' : ''}`}>
              <input type="radio" name="paymentMethod" value="studio" checked={paymentMethod === 'studio'} onChange={() => { setPaymentMethod('studio'); setConfirmed(false); }} />
              <span><strong>Cash at Studio</strong></span>
            </label>
          </fieldset>

          {confirmed && (
            <p className="booking-confirmation" role="status">
              Demo confirmation only. No payment was taken and no real appointment was created.
            </p>
          )}
          <p className="booking-demo-note">Demo only · No payment will be processed.</p>
          <button className="cta booking-confirm-button" type="submit" disabled={!canConfirm}>
            <span>Confirm Booking</span><i aria-hidden="true">↗</i>
          </button>
        </form>
      </dialog>
    </section>
  );
}

function Header({ page, galleryPage = false, logoRef }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [page]);
  const links = [['home', 'Home'], ['gallery', 'Gallery'], ['about', 'About'], ['contact', 'Contact']];
  return (
    <header className={`site-header${solid ? ' solid' : ''}${page === 'booking' ? ' booking-header' : ''}${galleryPage ? ' gallery-header' : ''}`}>
      <a ref={logoRef} className="logo" href="#home" aria-label="Moondora Tattoos home"><BrandLockup /></a>
      <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen((value) => !value)}><span/><span/></button>
      <nav id="main-navigation" className={open ? 'open' : ''} aria-label="Main navigation">
        {links.map(([path, label]) => <a key={path} href={`#${path}`} aria-current={page === path ? 'page' : undefined}>{label}</a>)}
        <MagneticLink href="#booking" className="nav-booking"><span>Booking</span><i>↗</i></MagneticLink>
      </nav>
    </header>
  );
}

function Footer() {
  const backTop = (event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <a className="footer-wordmark" href="#home" aria-label="Moondora Tattoos home"><BrandWordmark /></a>
          <p className="footer-intro">Stories in skin. Personal symbols, drawn with intention.</p>
          <p className="footer-origin">Independent artistry <span aria-hidden="true">/</span> India</p>
        </div>

        <div className="footer-column">
          <p className="footer-heading">Explore</p>
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="#home">Home</a>
            <a href="#gallery">Gallery</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="#aftercare">Aftercare</a>
          </nav>
        </div>

        <div className="footer-column footer-connect">
          <p className="footer-heading">Connect</p>
          <a className="footer-link" href="https://www.instagram.com/indra_jit_moondora_tattoos/" target="_blank" rel="noopener noreferrer">
            <span>Instagram</span><i aria-hidden="true">↗</i>
          </a>
          <a className="footer-link" href="#contact">
            <span>Contact the studio</span><i aria-hidden="true">↗</i>
          </a>
          <p className="footer-note">For appointments and project inquiries.</p>
        </div>

        <div className="footer-booking">
          <p className="footer-heading">Begin with an idea</p>
          <p>Bring your story to the studio.</p>
          <MagneticLink href="#booking" className="cta"><span>Start a booking inquiry</span><i aria-hidden="true">↗</i></MagneticLink>
        </div>
      </div>

      <div className="footer-bottom">
        <small>© {new Date().getFullYear()} Moondora Tattoos</small>
        <a href="#home" onClick={backTop}><span>Back to top</span><i aria-hidden="true">↑</i></a>
      </div>

      <svg className="footer-emblem" viewBox="0 0 220 220" aria-hidden="true">
        <circle cx="110" cy="110" r="88" />
        <circle cx="110" cy="110" r="63" />
        <circle cx="110" cy="110" r="8" />
        <path d="M110 22v176M22 110h176M48 48l124 124M172 48 48 172M110 38l22 72-22 72-22-72 22-72Z" />
      </svg>
    </footer>
  );
}

function App() {
  const getPage = () => location.hash.slice(1) || 'home';
  const [page, setPage] = useState(getPage);
  const navbarLogoRef = useRef(null);
  const [brandIntroActive] = useState(() => {
    if (brandIntroAttempted) return false;
    brandIntroAttempted = true;
    return getPage() === 'home' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    const change = () => {
      if (getPage() === 'chapter') return;
      setPage(getPage());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  const dedicated = {
    gallery: <GalleryPage />,
    about: <section className="wrap split dedicated-about"><img src={photo(13)} alt="Artist portrait" /><div><p className="eyebrow">About</p><h2>Behind <em>the ink.</em></h2><p>Moondora Tattoos — independent artistry and personal expression.</p><Book /></div></section>,
    contact: <section className="wrap dedicated-contact"><p className="eyebrow">Contact</p><h2>Let's <em>talk.</em></h2><p>Prepare an inquiry for the artist.</p><Book /></section>,
    booking: <Booking />,
    aftercare: <section className="wrap aftercare-page"><p className="eyebrow">Aftercare</p><h2>Care for your <em>art.</em></h2><p>Follow your artist’s dressing and healing instructions. Avoid picking or soaking healing skin. Seek medical advice for worsening redness, pain or fever.</p></section>
  };
  const activeArtwork = page.startsWith('artwork/')
    ? works.find((work) => work.id === Number(page.slice('artwork/'.length)))
    : null;

  return (
    <>
      <Header page={activeArtwork ? 'gallery' : page} galleryPage={!activeArtwork && page === 'gallery'} logoRef={navbarLogoRef} />
      <main key={page}>{activeArtwork ? <ArtworkPage work={activeArtwork} /> : dedicated[page] || <Home brandIntroActive={brandIntroActive} navbarLogoRef={navbarLogoRef} />}</main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
