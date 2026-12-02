import { Link } from 'react-router-dom';

type LogoProps = {
  className?: string;
  /** Force the on-dark logo asset regardless of theme. */
  surface?: 'auto' | 'dark';
};

/** 240px-wide copies (2x the largest displayed size) — see scripts/optimize-perf-images.mjs. */
const lightSrc = '/brand/aark-logo-240.png';
const darkSrc = '/brand/aark-logo-on-dark-240.png';

export function Logo({ className = '', surface = 'auto' }: LogoProps) {
  const frame = `block w-auto max-w-none object-contain object-left ${
    className || 'h-14 lg:h-16'
  }`;

  return (
    <Link
      to="/"
      className="inline-flex shrink-0 items-center"
      aria-label="Aark Academy — home"
    >
      {surface === 'dark' ? (
        <img src={darkSrc} alt="" width={240} height={183} className={frame} decoding="async" />
      ) : (
        <>
          <img
            src={lightSrc}
            alt=""
            width={240}
            height={183}
            className={`${frame} dark:hidden`}
            decoding="async"
          />
          <img
            src={darkSrc}
            alt=""
            width={240}
            height={183}
            className={`${frame} hidden dark:block`}
            decoding="async"
          />
        </>
      )}
    </Link>
  );
}
