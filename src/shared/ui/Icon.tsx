/** 统一的线性图标，20×20 网格、1.6 线宽，颜色跟随文字 */
const PATHS = {
  tag: 'M3.5 4.8v4.6c0 .5.2 1 .6 1.3l5.6 5.6a1.9 1.9 0 0 0 2.7 0l3.9-3.9a1.9 1.9 0 0 0 0-2.7l-5.6-5.6A1.9 1.9 0 0 0 9.4 3.5H4.8c-.7 0-1.3.6-1.3 1.3ZM7 7h.01',
  funnel: 'M3.5 5h13M6 10h8M8.5 15h3',
  cursor: 'M5.2 4.2l10.6 4.3-4.4 1.9-1.9 4.4L5.2 4.2ZM11.6 11.6l4 4',
  pulse: 'M2.8 10.5h3l2-5.5 3.6 10 2.2-6 1 1.5h2.6',
  book: 'M10 5.6C8.6 4.4 6.5 4 3.5 4v11c3 0 5.1.4 6.5 1.6 1.4-1.2 3.5-1.6 6.5-1.6V4c-3 0-5.1.4-6.5 1.6ZM10 5.6v11',
  export:
    'M10 12.5V3.3M6.8 6.3 10 3.2l3.2 3.1M6.5 9H5.2c-.7 0-1.2.5-1.2 1.2v5.1c0 .7.5 1.2 1.2 1.2h9.6c.7 0 1.2-.5 1.2-1.2v-5.1c0-.7-.5-1.2-1.2-1.2h-1.3',
  import:
    'M10 3.2v9.2M6.8 9.4 10 12.5l3.2-3.1M6.5 7.5H5.2c-.7 0-1.2.5-1.2 1.2v6.6c0 .7.5 1.2 1.2 1.2h9.6c.7 0 1.2-.5 1.2-1.2V8.7c0-.7-.5-1.2-1.2-1.2h-1.3',
  reset: 'M4.2 10a5.8 5.8 0 1 0 1.9-4.3M6.4 2.9 5.9 6l3.1.4',
  plus: 'M10 4.5v11M4.5 10h11',
  close: 'M6 6l8 8M14 6l-8 8',
  check: 'M4.8 10.6l3.5 3.5 7-8.2',
  exclaim: 'M10 4.5v6.8M10 15.2v.1',
  chevronLeft: 'M12 4.8 6.8 10l5.2 5.2',
  chevronRight: 'M8 4.8 13.2 10 8 15.2',
  chevronUpDown: 'M6.8 8 10 4.8 13.2 8M6.8 12l3.2 3.2 3.2-3.2',
  appearance: 'M10 16.8a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z',
  sun: 'M10 13.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM10 2.4v1.4M10 16.2v1.4M2.4 10h1.4M16.2 10h1.4M4.6 4.6l1 1M14.4 14.4l1 1M4.6 15.4l1-1M14.4 5.6l1-1',
  moon: 'M16.4 12.1A6.8 6.8 0 0 1 7.9 3.6a6.8 6.8 0 1 0 8.5 8.5Z',
  search: 'M8.8 14.3a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM12.8 12.8l3.9 3.9',
} as const;

export type IconName = keyof typeof PATHS;

/** 个别图标需要实心部分 */
const FILLS: Partial<Record<IconName, string>> = {
  appearance: 'M10 3.2a6.8 6.8 0 0 1 0 13.6Z',
};

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Icon({ name, size = 18, strokeWidth = 1.6, className }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
      {FILLS[name] && <path d={FILLS[name]} fill="currentColor" />}
    </svg>
  );
}
