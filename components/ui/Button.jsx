export default function Button({ children, loading, variant = 'primary', ...props }) {
  const base = 'px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 cursor-pointer';
  const variants = {
    primary: 'bg-amber-500 hover:bg-amber-600 text-white',
    outline: 'border border-gray-300 hover:bg-gray-50 text-gray-700',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
  };
  return (
    <button className={`${base} ${variants[variant]}`} disabled={loading} {...props}>
      {loading ? 'Loading…' : children}
    </button>
  );
}
