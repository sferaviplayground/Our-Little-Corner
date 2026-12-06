import React from 'react';

interface DoodleProps {
  variant: 'vine' | 'spark' | 'wave' | 'star' | 'arch';
  className?: string;
}

export const DoodleAccent: React.FC<DoodleProps> = ({ variant, className = '' }) => {
  switch (variant) {
    case 'vine':
      return (
        <svg
          viewBox="0 0 80 28"
          fill="none"
          aria-hidden="true"
          className={`w-16 h-6 text-[#07553B]/35 dark:text-[#CED46A]/45 ${className}`}
        >
          <path
            d="M3 20C14 8 24 23 36 12C48 1 58 22 76 9"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M22 14C20 8 26 5 29 9C27 12 24 14 22 14Z"
            fill="currentColor"
            opacity="0.45"
          />
          <path
            d="M52 12C51 6 57 4 59 8C57 11 54 12 52 12Z"
            fill="currentColor"
            opacity="0.45"
          />
        </svg>
      );
    case 'spark':
      return (
        <svg
          viewBox="0 0 72 28"
          fill="none"
          aria-hidden="true"
          className={`w-14 h-6 text-[#07553B]/35 dark:text-[#CED46A]/45 ${className}`}
        >
          <path
            d="M4 18C18 18 22 9 36 14C50 19 56 10 68 12"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="4 6"
          />
          <path
            d="M36 4L38 9L43 11L38 13L36 18L34 13L29 11L34 9L36 4Z"
            fill="currentColor"
            opacity="0.55"
          />
        </svg>
      );
    case 'wave':
      return (
        <svg
          viewBox="0 0 80 24"
          fill="none"
          aria-hidden="true"
          className={`w-16 h-5 text-[#07553B]/35 dark:text-[#CED46A]/45 ${className}`}
        >
          <path
            d="M3 12C11 4 19 20 27 12C35 4 43 20 51 12C59 4 67 20 77 12"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'star':
      return (
        <svg
          viewBox="0 0 72 28"
          fill="none"
          aria-hidden="true"
          className={`w-14 h-6 text-[#07553B]/35 dark:text-[#CED46A]/45 ${className}`}
        >
          <path
            d="M6 16C18 11 28 21 40 13C52 5 60 17 68 11"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="19" cy="9" r="2.2" fill="currentColor" opacity="0.6" />
          <circle cx="54" cy="20" r="2" fill="currentColor" opacity="0.5" />
        </svg>
      );
    case 'arch':
      return (
        <svg
          viewBox="0 0 72 28"
          fill="none"
          aria-hidden="true"
          className={`w-14 h-6 text-[#07553B]/35 dark:text-[#CED46A]/45 ${className}`}
        >
          <path
            d="M10 22V14C10 7.4 15.4 4 22 4C28.6 4 34 7.4 34 14V22"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M42 18C48 12 56 19 64 12"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
