import React from 'react';

export const StatCard = ({
  title,
  value,
  unit = '',
  icon: Icon,
  trend,
  trendPositive = true,
  subtitle,
  onClick,
  className = ''
}) => {
  return (
    <div
      onClick={onClick}
      className={`group relative p-5 cs-card card-hover ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            {title}
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span
              className="text-2xl sm:text-3xl font-serif font-bold tracking-tight"
              style={{ color: 'var(--text-main)' }}
            >
              {value}
            </span>
            {unit && (
              <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                {unit}
              </span>
            )}
          </div>
        </div>

        {Icon && (
          <div
            className="p-3 rounded-2xl transition-all duration-300 group-hover:scale-110"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-ink)'
            }}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(trend || subtitle) && (
        <div
          className="mt-3 flex items-center gap-2 pt-2.5 border-t text-xs"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          {trend && (
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: trendPositive ? 'var(--accent-ink)' : 'var(--accent)'
              }}
            >
              {trend}
            </span>
          )}
          {subtitle && (
            <span className="truncate" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
