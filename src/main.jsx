import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

const works = ['Anubis', 'Butterfly', 'Koi', 'Eagle', 'Botanical', 'Mandala', 'Mahadev', 'Rose', 'Fine line', 'Ganesha', 'Warrior', 'Lettering'].map((name, id) => ({
  name,
  id,
  category: ['Mythology', 'Colour', 'Japanese', 'Blackwork', 'Floral', 'Geometric', 'Mythology', 'Blackwork', 'Fine line', 'Mythology', 'Japanese', 'Fine line'][id]
}));
const photo = (id) => `${import.meta.env.BASE_URL}assets/${id}.webp`;

function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      ref.current?.classList.add('seen');
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        ref.current?.classList.add('seen');
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <section ref={ref} className={`reveal ${className}`}>{children}</section>;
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

function HeroAtmosphere() {
  const host = useRef(null);
  useEffect(() => {
    let frame = 0;
    let renderer;
    let scene;
    let camera;
    let points;
    let disposed = false;
    let inView = false;
    let lastRender = 0;
    let resizeObserver;
    let visibilityObserver;
    let move;
    let updateRendering;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower = window.matchMedia('(max-width: 700px)').matches;
    if (reduced || lowPower) return undefined;

    import('three').then((THREE) => {
      if (disposed || !host.current) return;
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      renderer.setSize(host.current.clientWidth, host.current.clientHeight);
      host.current.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, host.current.clientWidth / host.current.clientHeight, 0.1, 100);
      camera.position.z = 5;

      const count = 240;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const material = new THREE.PointsMaterial({ color: 0xe1a54e, size: 0.018, transparent: true, opacity: 0.5 });
      points = new THREE.Points(geometry, material);
      scene.add(points);

      const pointer = { x: 0, y: 0 };
      move = (event) => {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 0.32;
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 0.32;
      };
      window.addEventListener('pointermove', move);
      const animate = (time) => {
        if (disposed || !inView || document.visibilityState !== 'visible') return;
        if (time - lastRender >= 1000 / 30) {
          points.rotation.y += 0.0006;
          points.rotation.x += (pointer.y - points.rotation.x) * 0.025;
          points.rotation.z += (pointer.x - points.rotation.z) * 0.02;
          renderer.render(scene, camera);
          lastRender = time;
        }
        frame = window.requestAnimationFrame(animate);
      };
      updateRendering = () => {
        const shouldRender = inView && document.visibilityState === 'visible';
        if (shouldRender && !frame) frame = window.requestAnimationFrame(animate);
        if (!shouldRender && frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
      };
      visibilityObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        updateRendering();
      }, { threshold: 0 });
      visibilityObserver.observe(host.current);
      document.addEventListener('visibilitychange', updateRendering);
      resizeObserver = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        if (!width || !height || !renderer) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      });
      resizeObserver.observe(host.current);
    });

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      if (move) window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', updateRendering);
      visibilityObserver?.disconnect();
      resizeObserver?.disconnect();
      scene?.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement?.remove();
      }
    };
  }, []);
  return <div ref={host} className="hero-atmosphere" aria-hidden="true" />;
}

function Sketch() {
  const scenes = ['Sacred geometry', 'Lotus', 'Lunar phases', 'Mandala', 'Trishul-inspired line art', 'Koi fish', 'Botanical illustration', 'Abstract flowing ink'];
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const ref = useRef(null);

  useEffect(() => {
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting && playing && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        timer = window.setInterval(() => setScene((value) => (value + 1) % scenes.length), 6000);
      }
    }, { threshold: 0.25 });
    if (ref.current) observer.observe(ref.current);
    return () => { clearInterval(timer); observer.disconnect(); };
  }, [playing]);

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
      <svg key={scene} viewBox="0 0 300 300" role="img" aria-label={scenes[scene]}>
        {drawings[scene]}
      </svg>
      <p className="sketch-title" aria-live="polite">{scenes[scene]}</p>
      <button className="sketch-pause" type="button" aria-pressed={!playing} onClick={() => setPlaying((value) => !value)}>
        {playing ? 'Pause motion' : 'Play motion'}
      </button>
    </div>
  );
}

function Gallery({ featured = false }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(featured ? 8 : works.length);
  const dialog = useRef(null);
  useEffect(() => {
    if (selected !== null && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [selected]);
  const filtered = works.filter((work) => filter === 'All' || work.category === filter);
  const shown = filtered.slice(0, visible);
  return (
    <>
      {!featured && <div className="filters" aria-label="Filter gallery">{['All', ...new Set(works.map((work) => work.category))].map((category) => <button key={category} aria-pressed={category === filter} onClick={() => { setFilter(category); setVisible(works.length); }}>{category}</button>)}</div>}
      <div className="gallery">
        {shown.map((work) => (
          <button className="work" key={work.id} onClick={() => setSelected(work)} aria-label={`View ${work.name}`}>
            <span className="work-image"><img loading="lazy" decoding="async" src={photo(work.id)} alt={`${work.name} tattoo artwork`} /></span>
            <span className="work-meta"><small>{work.category}</small><strong>{work.name}</strong><i>View ↗</i></span>
          </button>
        ))}
      </div>
      {visible < filtered.length && <button className="cta outline-button" type="button" onClick={() => setVisible((value) => value + 4)}>Show more <span>↓</span></button>}
      <dialog ref={dialog} onClose={() => setSelected(null)}>
        <button className="dialog-close" type="button" onClick={() => dialog.current.close()} aria-label="Close">×</button>
        {selected && <><img src={photo(selected.id)} alt={selected.name} /><p>{selected.name} — {selected.category}</p></>}
      </dialog>
    </>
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

function Home() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.heroCopy > *', { y: 32, opacity: 0, duration: 1.1, stagger: 0.11, ease: 'power3.out', delay: 0.15 });
      gsap.from('.heroimage', { scale: 1.08, opacity: 0, duration: 1.8, ease: 'power2.out' });
      gsap.from('.process-step', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.process', start: 'top 82%', once: true }
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <HeroAtmosphere />
        <div className="heroimage"><img src={photo(12)} alt="Tattoo artist at work" fetchPriority="high" /></div>
        <div className="heroCopy">
          <p className="eyebrow">Independent tattoo artistry / India</p>
          <h1 id="hero-title">Beyond<br/><em>the skin.</em></h1>
          <p className="hero-line">Ink. Identity. Impermanence.</p>
          <Book />
        </div>
        <a className="scrollcue" href="#chapter">Scroll to explore <span aria-hidden="true" /></a>
      </section>
      <div className="ticker" aria-label="The art of permanence"><div><span>THE ART OF PERMANENCE — STORIES IN SKIN — ANCIENT SYMBOLS, MODERN EXPRESSION — BEYOND THE ORDINARY — </span><span aria-hidden="true">THE ART OF PERMANENCE — STORIES IN SKIN — ANCIENT SYMBOLS, MODERN EXPRESSION — BEYOND THE ORDINARY — </span></div></div>

      <div id="chapter">
        <Reveal className="philosophy">
          <div className="philosophy-image" aria-hidden="true" />
          <div className="philosophy-copy">
            <p className="eyebrow">01 / Philosophy</p>
            <h2>Some stories<br/>are <em>never erased.</em></h2>
            <p>Inspired by ancient symbolism and personal expression, each mark becomes part of a story that belongs to you.</p>
          </div>
        </Reveal>
      </div>

      <Reveal className="paper split wrap notebook">
        <Sketch />
        <div>
          <p className="eyebrow">02 / The artist's notebook</p>
          <h2>Every idea<br/>begins somewhere.</h2>
          <p>A continuous field of sacred geometry, organic forms and the movement of ink—drawn as studies in meaning.</p>
        </div>
      </Reveal>

      <Reveal className="wrap gallery-section">
        <p className="eyebrow">03 / Selected works</p>
        <h2>Living <em>canvas.</em></h2>
        <Gallery featured />
      </Reveal>

      <Reveal className="studio split wrap">
        <div className="imageframe"><img loading="lazy" decoding="async" src={photo(13)} alt="Artist portrait" /></div>
        <div>
          <p className="eyebrow">04 / Behind the ink</p>
          <h2>Made by<br/><em>human hands.</em></h2>
          <p>Personal artistic expression begins with listening. Symbolism is most powerful when it grows from the individual story behind an idea.</p>
          <p>From a first sketch to placement and final linework, the journey is a collaboration—balancing meaning, composition and the living character of skin.</p>
          <MagneticLink href="#about" className="cta"><span>The studio</span><i>↗</i></MagneticLink>
        </div>
      </Reveal>

      <Reveal className="wrap process-section">
        <p className="eyebrow">05 / Process</p>
        <h2>From thought <em>to skin.</em></h2>
        <Process />
      </Reveal>

      <Reveal className="aftercare">
        <div className="aftercare-image" aria-hidden="true" />
        <div className="aftercare-copy">
          <p className="eyebrow">06 / Aftercare</p>
          <h2>Art worth protecting.</h2>
          <p>Healing is part of the final work. Follow personalized dressing and aftercare instructions, avoid picking or soaking, and seek medical advice if redness, pain or fever worsens.</p>
          <MagneticLink href="#aftercare" className="cta"><span>Aftercare</span><i>↗</i></MagneticLink>
        </div>
      </Reveal>

      <Reveal className="closing">
        <p className="eyebrow">07 / Your next chapter</p>
        <h2>Make your <em>mark.</em></h2>
        <Book />
      </Reveal>
    </>
  );
}

function Booking() {
  const [message, setMessage] = useState('');
  return (
    <section className="wrap booking-page">
      <p className="eyebrow">Booking inquiry / Demo</p>
      <h2>Your next <em>chapter.</em></h2>
      <form onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setMessage(`Hello Moondora, my name is ${data.get('name')}. Preferred date: ${data.get('date')}. Tattoo idea: ${data.get('idea')}.`);
      }}>
        <label>Name<input name="name" required /></label>
        <label>Preferred date<input name="date" type="date" required /></label>
        <label>Tattoo idea<textarea name="idea" required /></label>
        <button className="cta" type="submit"><span>Prepare inquiry</span><i>↗</i></button>
        {message && <><p>Copy this inquiry and send it to the artist. No appointment has been booked.</p><textarea readOnly value={message} /></>}
      </form>
    </section>
  );
}

function Header({ page }) {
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
    <header className={solid ? 'site-header solid' : 'site-header'}>
      <a className="logo" href="#home" aria-label="Moondora Tattoos home"><span className="wordmark">M<span className="moon-mark">◐</span>ONDORA</span><small>TATTOOS / INDIA</small></a>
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
    <footer>
      <div className="footer-brand"><a className="footer-wordmark" href="#home">M<span className="moon-mark">◐</span>ONDORA</a><p>Stories in skin. Personal symbols, drawn with intention.</p></div>
      <nav aria-label="Footer navigation">
        <a href="#home">Home</a><a href="#gallery">Gallery</a><a href="#about">About</a><a href="#contact">Contact</a><a href="#aftercare">Aftercare</a>
      </nav>
      <div className="footer-contact"><p className="eyebrow">Studio inquiries</p><MagneticLink href="#booking" className="cta"><span>Make an inquiry</span><i>↗</i></MagneticLink></div>
      <div className="footer-bottom"><small>© {new Date().getFullYear()} Moondora Tattoos</small><a href="#home" onClick={backTop}>Back to top ↑</a></div>
    </footer>
  );
}

function App() {
  const getPage = () => location.hash.slice(1) || 'home';
  const [page, setPage] = useState(getPage);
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
    gallery: <section className="wrap archive"><p className="eyebrow">The portfolio</p><h2>The <em>archive.</em></h2><Gallery /></section>,
    about: <section className="wrap split dedicated-about"><img src={photo(13)} alt="Artist portrait" /><div><p className="eyebrow">About</p><h2>Behind <em>the ink.</em></h2><p>Moondora Tattoos — independent artistry and personal expression.</p><Book /></div></section>,
    contact: <section className="wrap dedicated-contact"><p className="eyebrow">Contact</p><h2>Let's <em>talk.</em></h2><p>Prepare an inquiry for the artist.</p><Book /></section>,
    booking: <Booking />,
    aftercare: <section className="wrap aftercare-page"><p className="eyebrow">Aftercare</p><h2>Care for your <em>art.</em></h2><p>Follow your artist’s dressing and healing instructions. Avoid picking or soaking healing skin. Seek medical advice for worsening redness, pain or fever.</p></section>
  };

  return (
    <>
      <Header page={page} />
      <main key={page}>{dedicated[page] || <Home />}</main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
