import React, { useEffect, useRef, useState } from 'react';

export const useInView = (options = { threshold: 0.14 }) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(el);
        }
      },
      { threshold: options.threshold ?? 0.14 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [options.threshold]);

  return [ref, inView];
};

/**
 * Framer-Motion / GSAP-style smooth sliding scroll reveal
 */
export const ScrollSlide = ({
  children,
  direction = 'up', // 'left' | 'right' | 'up' | 'scale'
  delay = 0,
  className = ''
}) => {
  const [ref, inView] = useInView({ threshold: 0.12 });

  const hiddenTransform =
    direction === 'left'
      ? 'translate-x-[-48px] opacity-0'
      : direction === 'right'
      ? 'translate-x-[48px] opacity-0'
      : direction === 'scale'
      ? 'scale-[0.95] opacity-0'
      : 'translate-y-[32px] opacity-0';

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: '850ms',
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }}
      className={`transition-all will-change-transform ${
        inView ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : hiddenTransform
      } ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Smooth Animated Progress Bar that slides from 0 -> target% when scrolled into view
 */
export const AnimatedProgressBar = ({ label, percentage, delay = 0 }) => {
  const [ref, inView] = useInView({ threshold: 0.25 });

  return (
    <div ref={ref} className="space-y-2">
      <div className="flex items-center justify-between text-xs sm:text-sm font-semibold" style={{ color: 'var(--text-main)' }}>
        <span>{label}</span>
        <span className="font-serif font-bold" style={{ color: 'var(--accent)' }}>
          {inView ? `${percentage}%` : '0%'}
        </span>
      </div>

      <div
        className="w-full h-3.5 rounded-full overflow-hidden p-0.5 shadow-inner border"
        style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--border-soft)' }}
      >
        <div
          style={{
            width: inView ? `${percentage}%` : '0%',
            backgroundColor: 'var(--accent)',
            transitionProperty: 'width',
            transitionDuration: '1400ms',
            transitionDelay: `${delay}ms`,
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)'
          }}
          className="h-full rounded-full shadow-sm relative"
        >
          <span className="absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white/40" />
        </div>
      </div>
    </div>
  );
};
