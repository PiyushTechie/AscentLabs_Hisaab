import { useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';

interface OriginButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function OriginButton({
  children,
  className = '',
  disabled = false,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  ...props
}: OriginButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const updateCoords = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <button
      ref={buttonRef}
      disabled={disabled}
      onMouseEnter={(e) => {
        updateCoords(e);
        setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseMove={(e) => {
        updateCoords(e);
        onMouseMove?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        onMouseLeave?.(e);
      }}
      className={`relative inline-flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none ${className}`}
      {...props}
    >
      {!disabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/70 transition-[width,height,opacity] duration-300 ease-out"
          style={{
            left: `${coords.x}px`,
            top: `${coords.y}px`,
            width: hovered ? '320px' : '0px',
            height: hovered ? '320px' : '0px',
            opacity: hovered ? 1 : 0,
          }}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}
