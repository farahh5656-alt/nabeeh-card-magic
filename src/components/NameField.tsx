export function NameField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-right text-sm font-bold text-primary">{label}</span>
      <input
        required
        maxLength={50}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl bg-white/80 px-4 py-3.5 text-right text-base font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  );
}
