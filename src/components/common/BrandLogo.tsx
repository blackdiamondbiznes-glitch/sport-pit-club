import React from 'react';

interface BrandLogoProps {
  dark?: boolean;
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ dark = true, compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="6" fill={dark ? '#1F2328' : '#111315'} />
        <path d="M7.5 23L14.8 9H21.2L13.9 23H7.5Z" fill="#C8F135" />
        <path d="M16.8 23L20.7 15.5H25L21.1 23H16.8Z" fill="#FFFFFF" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[-0.03em] ${
            compact ? 'text-[15px]' : 'text-[17px]'
          } ${dark ? 'text-white' : 'text-[#111315]'}`}
        >
          SPORT PIT <span className="text-[#C8F135] bg-[#111315] px-1 py-0.5 rounded-[3px] text-[11px] font-bold tracking-[0.04em] ml-0.5 align-middle" style={dark ? { background: 'rgba(200,241,53,0.14)', color: '#C8F135' } : {}}>CLUB</span>
        </span>
      </span>
    </span>
  );
};
