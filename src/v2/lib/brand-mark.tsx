/** UdyamVeda mark (full-bleed square; the OS rounds app icons) for next/og image routes. */
export function BrandMark({ size }: { size: number }) {
  return (
    <div style={{ width: size, height: size, display: "flex", background: "#F5E9DA" }}>
      <svg width={size} height={size} viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
        <circle cx="167.81" cy="67.03" r="28.59" fill="#B4492A" />
        <path d="M0 129.38Q120 90.94 240 129.38V240H0Z" fill="#3E7D3A" />
        <path d="M0 167.81Q120 129.38 240 167.81V240H0Z" fill="#2C5E29" />
        <path d="M0 206.25Q120 167.81 240 206.25V240H0Z" fill="#2D7FA6" />
      </svg>
    </div>
  );
}
