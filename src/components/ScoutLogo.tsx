import React from 'react';

interface ScoutLogoProps {
  className?: string;
  size?: number;
}

export const ScoutLogo: React.FC<ScoutLogoProps> = ({ className = '', size = 32 }) => {
  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-sm"
      >
        {/* Background Shield/Circle */}
        <circle cx="50" cy="50" r="46" fill="#4B2E83" stroke="#D97706" strokeWidth="4" />
        <circle cx="50" cy="50" r="40" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 3" />

        {/* Scout Fleur-de-lis Symbol */}
        {/* Center Petal */}
        <path
          d="M50 18C44 32 43 45 43 58C43 65 46 70 50 72C54 70 57 65 57 58C57 45 56 32 50 18Z"
          fill="#FFFFFF"
        />
        {/* Left Petal */}
        <path
          d="M45 42C33 34 22 45 25 56C27 63 36 63 43 58C41 48 43 43 45 42Z"
          fill="#F3E8FF"
        />
        {/* Right Petal */}
        <path
          d="M55 42C67 34 78 45 75 56C73 63 64 63 57 58C59 48 57 43 55 42Z"
          fill="#F3E8FF"
        />
        {/* Horizontal Tie Ring */}
        <rect x="38" y="58" width="24" height="6" rx="3" fill="#D97706" />
        {/* Bottom Ribbon */}
        <path
          d="M50 78L40 70C46 68 54 68 60 70L50 78Z"
          fill="#D97706"
        />
        {/* Small Stars */}
        <polygon points="33,48 35,51 32,53 35,55 33,58 37,56 39,59 39,55 42,54 39,52" fill="#D97706" />
        <polygon points="67,48 65,51 68,53 65,55 67,58 63,56 61,59 61,55 58,54 61,52" fill="#D97706" />
      </svg>
    </div>
  );
};
