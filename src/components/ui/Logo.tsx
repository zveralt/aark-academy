import { Link } from 'react-router-dom';

type LogoProps = {
  className?: string;
  /** Surfaces that stay dark in both themes, such as the footer. */
  surface?: 'auto' | 'dark';
};

const lightSrc = '/brand/aark-logo.png';
const darkSrc = '/brand/aark-logo-on-dark.png';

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
        <img src={darkSrc} alt="" width={1048} height={798} className={frame} decoding="async" />
      ) : (
        <>
          <img
            src={lightSrc}
            alt=""
            width={1048}
            height={798}
            className={`${frame} dark:hidden`}
            decoding="async"
          />
          <img
            src={darkSrc}
            alt=""
            width={1048}
            height={798}
            className={`${frame} hidden dark:block`}
            decoding="async"
          />
        </>
      )}
    </Link>
  );
}
