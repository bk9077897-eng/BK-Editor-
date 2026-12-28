import React from 'react';

interface BKLogoProps {
  size?: number;
  className?: string;
}

export const BKLogo: React.FC<BKLogoProps> = ({ size = 34, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-label="BK EDITOR monogram"
  >
    <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#bkLogoBg)" stroke="url(#bkLogoStroke)" strokeWidth="1.5" />
    <path
      d="M15 19H28.2C32.8 19 35.8 21.5 35.8 25.6C35.8 28.4 34.1 30.5 31.6 31.3C34.8 32.1 36.8 34.6 36.8 38C36.8 42.6 33.1 45.4 27.6 45.4H15V19ZM20.5 23.6V29.6H26.9C29.1 29.6 30.4 28.4 30.4 26.6C30.4 24.8 29.1 23.6 26.9 23.6H20.5ZM20.5 33.8V40.8H27.3C29.6 40.8 31.1 39.5 31.1 37.3C31.1 35.1 29.6 33.8 27.3 33.8H20.5Z"
      fill="url(#bkMetal)"
    />
    <path
      d="M38.5 19H44V30.4L51.8 19H57.8L48.9 31.4L58.4 45.4H52L45.3 35L44 36.8V45.4H38.5V19Z"
      fill="url(#bkViolet)"
    />
    <defs>
      <linearGradient id="bkLogoBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop stopColor="#1B1230" />
        <stop offset="1" stopColor="#08060E" />
      </linearGradient>
      <linearGradient id="bkLogoStroke" x1="2" y1="2" x2="62" y2="62" gradientUnits="userSpaceOnUse">
        <stop stopColor="#C084FC" stopOpacity="0.65" />
        <stop offset="1" stopColor="#5B21B6" stopOpacity="0.2" />
      </linearGradient>
      <linearGradient id="bkMetal" x1="15" y1="19" x2="36" y2="45" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#BDB5CF" />
      </linearGradient>
      <linearGradient id="bkViolet" x1="38" y1="19" x2="58" y2="45" gradientUnits="userSpaceOnUse">
        <stop stopColor="#E9D5FF" />
        <stop offset="0.45" stopColor="#A855F7" />
        <stop offset="1" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
  </svg>
);
