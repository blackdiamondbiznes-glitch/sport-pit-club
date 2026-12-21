import React from 'react';
import logo from '../../assets/sport-pit-club-logo.png';

interface BrandLogoProps {
  dark?: boolean;
  compact?: boolean;
}

/**
 * Sport Pit Club brand lockup (symbol + wordmark), derived from the official
 * logo with its dark background removed so it sits cleanly on dark surfaces.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <img
      src={logo}
      alt="Sport Pit Club"
      width={856}
      height={160}
      draggable={false}
      decoding="async"
      className={`block w-auto max-w-full object-contain select-none shrink-0 ${
        compact ? 'h-7' : 'h-[30px] sm:h-10'
      }`}
    />
  );
};
