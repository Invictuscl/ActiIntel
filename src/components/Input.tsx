import { cn } from '@/lib/utils';

interface InputProps {
  type?: 'text' | 'email' | 'number' | 'password';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function Input({
  type = 'text',
  value,
  onChange,
  placeholder,
  className,
  disabled,
}: InputProps) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={cn(
        'w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-400',
        'focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'transition-colors',
        className
      )}
    />
  );
}
