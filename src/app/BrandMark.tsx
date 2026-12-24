/** 应用图标：竖线代表保本线，圆点代表当前成本。与 public/favicon.svg 保持一致 */
export function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <defs>
        <linearGradient id="brand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3aa0ff" />
          <stop offset="1" stopColor="#0062d6" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="7.5" fill="url(#brand)" />
      <path d="M20.5 7v18" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="12" cy="16" r="4.2" fill="#fff" />
    </svg>
  );
}
