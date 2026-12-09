import type { CSSProperties } from "react";
import { HeartIcon } from "./HeartIcon";

/**
 * Kumpulan ikon flat (isi solid, pakai currentColor) buat mini game & dekorasi.
 * Semua viewBox 24x24 biar gampang diukur bareng HeartIcon.
 */

export function StarIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 1.8l2.7 6.1 6.6.7-4.9 4.5 1.35 6.5L12 16.4l-5.75 3.2L7.6 13.1 2.7 8.6l6.6-.7z"
        fill="currentColor"
      />
    </svg>
  );
}

/** kilau 4 titik — “sparkle” */
export function SparkIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MoonIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M20.4 14.4A9.6 9.6 0 0 1 9.6 3.6a9.6 9.6 0 1 0 10.8 10.8z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SunIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="6" fill="currentColor" />
      <g fill="currentColor">
        <rect x="10.8" y="0" width="2.4" height="4" rx="1.2" />
        <rect x="10.8" y="20" width="2.4" height="4" rx="1.2" />
        <rect x="0" y="10.8" width="4" height="2.4" rx="1.2" />
        <rect x="20" y="10.8" width="4" height="2.4" rx="1.2" />
        <rect x="2.9" y="2.9" width="4" height="2.4" rx="1.2" transform="rotate(-45 4.9 4.1)" />
        <rect x="17.1" y="18.7" width="4" height="2.4" rx="1.2" transform="rotate(-45 19.1 19.9)" />
        <rect x="2.9" y="18.7" width="4" height="2.4" rx="1.2" transform="rotate(45 4.9 19.9)" />
        <rect x="17.1" y="2.9" width="4" height="2.4" rx="1.2" transform="rotate(45 19.1 4.1)" />
      </g>
    </svg>
  );
}

/** bunga sederhana: 5 kelopak bulat + tengah */
export function FlowerIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="currentColor">
        <ellipse cx="12" cy="5.6" rx="3.3" ry="4.6" />
        <ellipse cx="12" cy="18.4" rx="3.3" ry="4.6" />
        <ellipse cx="5.6" cy="12" rx="4.6" ry="3.3" />
        <ellipse cx="18.4" cy="12" rx="4.6" ry="3.3" />
        <ellipse cx="6.9" cy="6.9" rx="4.2" ry="3.1" transform="rotate(-45 6.9 6.9)" />
        <ellipse cx="17.1" cy="17.1" rx="4.2" ry="3.1" transform="rotate(-45 17.1 17.1)" />
        <ellipse cx="17.1" cy="6.9" rx="4.2" ry="3.1" transform="rotate(45 17.1 6.9)" />
        <ellipse cx="6.9" cy="17.1" rx="4.2" ry="3.1" transform="rotate(45 6.9 17.1)" />
      </g>
      <circle cx="12" cy="12" r="3.4" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

export function BoltIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M13.5 0L4 14h6l-2 10 12-15h-7l2.5-9z" fill="currentColor" />
    </svg>
  );
}

export function CloudIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M6.5 19a5 5 0 0 1-.9-9.92A6.5 6.5 0 0 1 17.7 7.6 5.5 5.5 0 0 1 17.5 19z"
        fill="currentColor"
      />
    </svg>
  );
}

/** ikon berdasar nama (dipakai game cocok: pasangan dari config) */
export function GameIcon({
  name,
  className,
  style,
}: {
  name: string;
  className?: string;
  style?: CSSProperties;
}) {
  switch (name) {
    case "star":
      return <StarIcon className={className} style={style} />;
    case "spark":
      return <SparkIcon className={className} style={style} />;
    case "moon":
      return <MoonIcon className={className} style={style} />;
    case "sun":
      return <SunIcon className={className} style={style} />;
    case "flower":
      return <FlowerIcon className={className} style={style} />;
    case "bolt":
      return <BoltIcon className={className} style={style} />;
    case "cloud":
      return <CloudIcon className={className} style={style} />;
    default:
      return <HeartIcon className={className} style={style} />;
  }
}
