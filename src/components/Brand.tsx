export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={compact ? 'brand brand--compact' : 'brand'} aria-label="ARO">
      <span className="brand-mark" aria-hidden="true">
        <span>A</span>
      </span>
      {!compact && <span className="brand-name">ARO</span>}
    </span>
  );
}
