import React from 'react';

export const SkeletonLoader = ({ count = 3, className = 'h-20 w-full' }) => {
  return (
    <div className="space-y-3 w-full animate-pulse">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          style={{ backgroundColor: 'var(--bg-subtle)' }}
          className={`rounded-[24px] ${className}`}
        />
      ))}
    </div>
  );
};
