import React from 'react';
import { RefreshCw } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost' | 'icon-only';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AnimatedButtonProps {
  children?: React.ReactNode;
  label?: string;
  loadingLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  loading?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  title?: string;
  ariaLabel?: string;
  sparkle?: boolean;
  staggerLetters?: boolean;
  fullWidth?: boolean;
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  label,
  loadingLabel,
  onClick,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  className = '',
  type = 'button',
  title,
  ariaLabel,
  sparkle,
  staggerLetters = true,
  fullWidth = false,
}) => {
  const isIconOnly = variant === 'icon-only';
  const showSparkles = sparkle ?? (variant === 'primary' || variant === 'secondary');

  // Determine current active text based on loading state
  const rawText = loading && loadingLabel
    ? loadingLabel
    : typeof children === 'string'
    ? children
    : label || '';

  const isStringContent = Boolean(rawText && typeof rawText === 'string');
  const accessibleLabel = ariaLabel || title || rawText || undefined;

  // Staggered letters for fluid micro-animation
  const renderContent = () => {
    if (loading && !rawText) {
      return (
        <RefreshCw className="w-3.5 h-3.5 animate-spin text-current" strokeWidth={2} />
      );
    }

    if (isStringContent && staggerLetters && !isIconOnly) {
      return (
        <span className="animated-btn-text" aria-hidden="true">
          {rawText.split('').map((char, index) => (
            <span
              key={`${rawText}-${index}`}
              className="animated-btn-letter"
              style={{ '--i': index } as React.CSSProperties}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </span>
      );
    }

    return children || label;
  };

  const variantClass = `animated-glass-btn--${variant}`;
  const sizeClass = `animated-glass-btn--${size}`;
  const loadingClass = loading ? 'is-loading' : '';
  const disabledClass = disabled || loading ? 'is-disabled' : '';
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      onClick={disabled || loading ? undefined : onClick}
      disabled={disabled || loading}
      aria-label={accessibleLabel}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      title={title}
      className={`animated-glass-btn ${variantClass} ${sizeClass} ${loadingClass} ${disabledClass} ${widthClass} ${className}`.trim()}
    >
      {/* Visual Sparkles */}
      {showSparkles && !isIconOnly && !loading && !disabled && (
        <>
          <span className="animated-btn-sparkle animated-btn-sparkle-1" aria-hidden="true" />
          <span className="animated-btn-sparkle animated-btn-sparkle-2" aria-hidden="true" />
        </>
      )}

      {/* Screen Reader Label for Accessible Text reading */}
      {isStringContent && (
        <span className="sr-only">{rawText}</span>
      )}

      {/* Left Icon or Loading Spinner */}
      {loading ? (
        <RefreshCw className="w-3.5 h-3.5 animate-spin text-current flex-shrink-0 z-[2]" strokeWidth={2} />
      ) : (
        icon && iconPosition === 'left' && (
          <span className="flex-shrink-0 z-[2] flex items-center justify-center">{icon}</span>
        )
      )}

      {/* Button Content / Animated Letters */}
      {renderContent()}

      {/* Right Icon */}
      {!loading && icon && iconPosition === 'right' && (
        <span className="flex-shrink-0 z-[2] flex items-center justify-center">{icon}</span>
      )}
    </button>
  );
};

export default AnimatedButton;
