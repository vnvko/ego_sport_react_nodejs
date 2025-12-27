export default function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block">
      {label && (
        <div className="text-sm font-bold text-gray-300 mb-2">{label}</div>
      )}
      <input
        className={`w-full px-4 py-3 text-sm border-2 border-slate-700 rounded-xl focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30 focus:outline-none transition-all bg-slate-800/50 hover:border-slate-600 placeholder:text-gray-500 text-white backdrop-blur-sm ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400 mt-1 font-medium">{error}</p>}
    </label>
  );
}
