export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cls = { sm: 'text-2xl', md: 'text-4xl', lg: 'text-6xl sm:text-7xl' }[size];
  return (
    <div className={`font-display ${cls} select-none leading-none`} aria-label="POLAR" role="img">
      <span className="text-a">P</span>
      <span
        className="mx-[0.04em] inline-block h-[0.74em] w-[0.74em] rounded-full align-[-0.02em]"
        style={{ background: 'linear-gradient(90deg,#FF3D6E 50%,#2DD4FF 50%)' }}
      />
      <span className="text-a">L</span>
      <span className="text-b">AR</span>
    </div>
  );
}
