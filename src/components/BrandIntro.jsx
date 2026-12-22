import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

let introClaimed = false;

export function BrandWordmark({
  animated = false,
  leadingRef,
  firstMoonRef,
  secondMoonRef,
  firstBlinkRef,
  secondBlinkRef,
  trailingRef
}) {
  const partClass = animated ? 'brand-intro-part' : '';
  const moonClass = animated ? 'moon-mark brand-intro-part' : 'moon-mark';

  return (
    <span className={`wordmark${animated ? ' brand-intro-wordmark' : ''}`}>
      <span ref={leadingRef} className={partClass}>M</span>
      <span ref={firstMoonRef} className={moonClass} aria-hidden="true">
        <span className="moon-mark-symbol">◓</span>
        <span ref={firstBlinkRef} className="moon-mark-lower" />
      </span>
      <span ref={secondMoonRef} className={moonClass} aria-hidden="true">
        <span className="moon-mark-symbol">◓</span>
        <span ref={secondBlinkRef} className="moon-mark-lower" />
      </span>
      <span ref={trailingRef} className={partClass}>NDORA</span>
    </span>
  );
}

export function BrandLockup({ subtitleRef, ...wordmarkProps }) {
  return (
    <>
      <BrandWordmark {...wordmarkProps} />
      <small ref={subtitleRef}>TATTOOS / INDIA</small>
    </>
  );
}

export default function BrandIntro({ active, navbarLogoRef }) {
  const [shouldRender] = useState(() => {
    if (!active || introClaimed) return false;
    introClaimed = true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const overlayRef = useRef(null);
  const backdropRef = useRef(null);
  const lockupRef = useRef(null);
  const leadingRef = useRef(null);
  const firstMoonRef = useRef(null);
  const secondMoonRef = useRef(null);
  const firstBlinkRef = useRef(null);
  const secondBlinkRef = useRef(null);
  const trailingRef = useRef(null);
  const subtitleRef = useRef(null);

  useLayoutEffect(() => {
    if (!shouldRender) return undefined;

    const overlay = overlayRef.current;
    const backdrop = backdropRef.current;
    const lockup = lockupRef.current;
    const navbarLogo = navbarLogoRef.current;
    const previousVisibility = navbarLogo?.style.visibility ?? '';
    let timeline;
    let failsafe;
    let startFrame;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(failsafe);
      if (startFrame !== undefined) window.cancelAnimationFrame(startFrame);
      if (overlay) {
        overlay.style.opacity = '0';
        overlay.style.visibility = 'hidden';
      }
      if (navbarLogo) navbarLogo.style.visibility = previousVisibility;
    };

    failsafe = window.setTimeout(finish, 3200);

    if (!overlay || !backdrop || !lockup || !navbarLogo || !lockup.offsetWidth) {
      finish();
      return () => window.clearTimeout(failsafe);
    }

    const logoWidth = lockup.offsetWidth;
    const initialScale = Math.min(2.6, (window.innerWidth * .82) / logoWidth);
    const moons = [firstMoonRef.current, secondMoonRef.current];
    const destination = () => {
      const logoRect = navbarLogo.getBoundingClientRect();
      const overlayRect = overlay.getBoundingClientRect();
      return {
        x: logoRect.left + logoRect.width / 2 - (overlayRect.left + overlayRect.width / 2),
        y: logoRect.top + logoRect.height / 2 - (overlayRect.top + overlayRect.height / 2),
        scale: logoRect.width / logoWidth
      };
    };

    gsap.set(navbarLogo, { visibility: 'hidden' });
    gsap.set(overlay, { autoAlpha: 1 });
    gsap.set(backdrop, { autoAlpha: 1 });
    gsap.set(lockup, {
      x: 0,
      y: 0,
      scale: initialScale,
      transformOrigin: '50% 50%',
      force3D: true
    });
    gsap.set([leadingRef.current, trailingRef.current], { y: 8, autoAlpha: 0 });
    gsap.set(subtitleRef.current, { y: 6, autoAlpha: 0 });
    gsap.set(moons, { y: 0, autoAlpha: 0 });
    gsap.set([firstBlinkRef.current, secondBlinkRef.current], { yPercent: 0 });

    try {
      timeline = gsap.timeline({ paused: true, onComplete: finish });
      timeline
        .to([leadingRef.current, trailingRef.current], {
          y: 0,
          autoAlpha: 1,
          duration: .3,
          ease: 'power2.out'
        }, 0)
        .to(subtitleRef.current, {
          y: 0,
          autoAlpha: 1,
          duration: .3,
          ease: 'power2.out'
        }, 0)
        .fromTo(firstMoonRef.current, {
          y: -116,
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          duration: .5,
          ease: 'power3.out'
        }, .3)
        .fromTo(secondMoonRef.current, {
          y: 116,
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          duration: .5,
          ease: 'power3.out'
        }, .3)
        .to([firstBlinkRef.current, secondBlinkRef.current], {
          yPercent: -100,
          duration: .14,
          ease: 'power2.in'
        }, .8)
        .to([firstBlinkRef.current, secondBlinkRef.current], {
          yPercent: -100,
          duration: .09,
          ease: 'none'
        }, .94)
        .to([firstBlinkRef.current, secondBlinkRef.current], {
          yPercent: 0,
          duration: .14,
          ease: 'power2.out'
        }, 1.03)
        .to([firstBlinkRef.current, secondBlinkRef.current], {
          yPercent: -100,
          duration: .14,
          ease: 'power2.in'
        }, 1.23)
        .to([firstBlinkRef.current, secondBlinkRef.current], {
          yPercent: -100,
          duration: .09,
          ease: 'none'
        }, 1.37)
        .to([firstBlinkRef.current, secondBlinkRef.current], {
          yPercent: 0,
          duration: .14,
          ease: 'power2.out'
        }, 1.46)
        .to(backdrop, {
          autoAlpha: 0,
          duration: .65,
          ease: 'power1.out'
        }, 1.8)
        .to(lockup, {
          ...destination(),
          duration: .65,
          ease: 'power3.inOut'
        }, 1.8);
      startFrame = window.requestAnimationFrame(() => {
        startFrame = undefined;
        timeline.play(0);
      });
    } catch (error) {
      console.error('Brand intro animation failed:', error);
      timeline?.kill();
      finish();
    }

    return () => {
      window.clearTimeout(failsafe);
      if (startFrame !== undefined) window.cancelAnimationFrame(startFrame);
      timeline?.kill();
      if (!finished) finish();
    };
  }, [shouldRender, navbarLogoRef]);

  if (!shouldRender) return null;

  return (
    <div ref={overlayRef} className="brand-intro-overlay" aria-hidden="true">
      <div ref={backdropRef} className="brand-intro-backdrop" />
      <div ref={lockupRef} className="logo brand-intro-lockup">
        <BrandLockup
          animated
          leadingRef={leadingRef}
          firstMoonRef={firstMoonRef}
          secondMoonRef={secondMoonRef}
          firstBlinkRef={firstBlinkRef}
          secondBlinkRef={secondBlinkRef}
          trailingRef={trailingRef}
          subtitleRef={subtitleRef}
        />
      </div>
    </div>
  );
}
