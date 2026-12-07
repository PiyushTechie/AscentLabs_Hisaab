import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface VercelTabItem {
  id: string;
  label: string;
}

interface VercelTabsProps {
  tabs: VercelTabItem[];
  activeTabId: string;
  onTabChange: (id: string) => void;
  className?: string;
}

export function VercelTabs({
  tabs,
  activeTabId,
  onTabChange,
  className = '',
}: VercelTabsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoverStyle, setHoverStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });
  const [activeStyle, setActiveStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeTabId),
  );

  useEffect(() => {
    if (hoveredIndex !== null) {
      const el = tabRefs.current[hoveredIndex];
      if (el) {
        setHoverStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
        });
      }
    }
  }, [hoveredIndex, tabs]);

  useLayoutEffect(() => {
    const updateActiveIndicator = () => {
      const el = tabRefs.current[activeIndex];
      if (el) {
        setActiveStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
        });
      }
    };

    updateActiveIndicator();
    window.addEventListener('resize', updateActiveIndicator);
    return () => window.removeEventListener('resize', updateActiveIndicator);
  }, [activeIndex, tabs]);

  return (
    <div className={`relative flex items-center ${className}`}>
      <div
        className="pointer-events-none absolute top-0 h-10 rounded-full bg-slate-200/70 transition-all duration-300 ease-out"
        style={{
          left: `${hoverStyle.left}px`,
          width: `${hoverStyle.width}px`,
          opacity: hoveredIndex !== null && hoveredIndex !== activeIndex ? 1 : 0,
        }}
      />

      <div
        className="pointer-events-none absolute top-0 h-10 rounded-full bg-teal-600 shadow-xs transition-all duration-300 ease-out"
        style={{
          left: `${activeStyle.left}px`,
          width: `${activeStyle.width}px`,
        }}
      />

      <div className="relative flex flex-wrap items-center gap-1">
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTabId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              onClick={() => onTabChange(tab.id)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`relative z-10 h-10 cursor-pointer rounded-full px-4 text-sm transition-colors duration-200 ${
                isActive
                  ? 'font-medium text-white'
                  : 'font-normal text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
