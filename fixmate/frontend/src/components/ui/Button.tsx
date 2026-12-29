import React, { forwardRef, useEffect, useRef } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'icon'
  | 'floating'
  | 'loading'
  | 'success';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  success?: boolean;
  fullWidth?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  /** Adds the directional arrow used by primary calls to action. */
  arrow?: boolean;
  /** Magnetic pointer tracking. Defaults on for primary and floating buttons. */
  magnetic?: boolean;
  /** Native tooltip plus an accessible label for icon-only controls. */
  tooltip?: string;
}

const isReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      success = false,
      fullWidth = false,
      leadingIcon,
      trailingIcon,
      arrow = false,
      magnetic,
      tooltip,
      className,
      children,
      disabled,
      type = 'button',
      title,
      onPointerDown,
      ...rest
    },
    forwardedRef
  ) => {
    const localRef = useRef<HTMLButtonElement | null>(null);
    const isLoading = loading || variant === 'loading';
    const isSuccess = success || variant === 'success';
    const visualVariant = variant === 'loading' || variant === 'success' ? 'primary' : variant;
    const isMagnetic = magnetic ?? (visualVariant === 'primary' || visualVariant === 'floating');
    const isDisabled = Boolean(disabled || isLoading || isSuccess);

    const assignRef = (node: HTMLButtonElement | null) => {
      localRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    useEffect(() => {
      const node = localRef.current;
      if (!node || !isMagnetic || isReducedMotion()) return;

      let frame = 0;
      const handleMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        const rect = node.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 4.5;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 3;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          node.style.setProperty('--fm-magnet-x', `${x.toFixed(2)}px`);
          node.style.setProperty('--fm-magnet-y', `${y.toFixed(2)}px`);
        });
      };

      const handleLeave = () => {
        cancelAnimationFrame(frame);
        node.style.removeProperty('--fm-magnet-x');
        node.style.removeProperty('--fm-magnet-y');
      };

      node.addEventListener('pointermove', handleMove);
      node.addEventListener('pointerleave', handleLeave);
      return () => {
        cancelAnimationFrame(frame);
        node.removeEventListener('pointermove', handleMove);
        node.removeEventListener('pointerleave', handleLeave);
        handleLeave();
      };
    }, [isMagnetic]);

    const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(event);
      if (event.defaultPrevented || event.button !== 0 || isDisabled || isReducedMotion()) return;
      const node = event.currentTarget;
      const rect = node.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.4;
      const ripple = document.createElement('span');
      ripple.className = 'fm-ui-btn-ripple';
      ripple.setAttribute('aria-hidden', 'true');
      ripple.style.setProperty('--fm-ripple-size', `${size}px`);
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      node.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 560);
    };

    const classes = [
      'fm-ui-btn',
      `fm-ui-btn-${visualVariant}`,
      `fm-ui-btn-${size}`,
      fullWidth ? 'fm-ui-btn-block' : '',
      isLoading ? 'is-loading' : '',
      isSuccess ? 'is-success' : '',
      className || ''
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        {...rest}
        ref={assignRef}
        type={type}
        className={classes}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        aria-label={rest['aria-label'] || (visualVariant === 'icon' ? tooltip : undefined)}
        title={tooltip ?? title}
        onPointerDown={handlePointerDown}
      >
        {isLoading ? (
          <Loader2 className="fm-ui-btn-spinner h-4 w-4" aria-hidden="true" />
        ) : isSuccess ? (
          <Check className="fm-ui-btn-success-mark h-4 w-4" aria-hidden="true" />
        ) : (
          leadingIcon
        )}
        {children !== undefined && <span className="fm-ui-btn-label">{children}</span>}
        {!isLoading && !isSuccess && (trailingIcon || (arrow ? <ArrowRight className="fm-ui-btn-arrow h-4 w-4" aria-hidden="true" /> : null))}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
