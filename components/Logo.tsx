export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-light">
        MC
      </div>
      <div>
        <p className="text-lg font-bold leading-tight text-primary-dark">MedControl</p>
        <p className="text-sm leading-tight text-on-surface-variant">Cuidado pessoal</p>
      </div>
    </div>
  );
}
