import React, { useId } from 'react';
import type { LucideIcon } from 'lucide-react';

interface FormFieldProps {
  label: string;
  hideLabel?: boolean;
  name?: string;
  type?: 'text' | 'email' | 'password' | 'tel';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  icon?: LucideIcon;
  rightElement?: React.ReactNode;
  accent?: 'indigo' | 'amber';
  autoComplete?: string;
  spellCheck?: boolean;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  hideLabel = false,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  icon: Icon,
  rightElement,
  accent = 'indigo',
  autoComplete,
  spellCheck,
  className = '',
  labelClassName = '',
  inputClassName = '',
}) => {
  const inputId = useId();
  const feedbackId = useId();
  const focusRing =
    accent === 'amber' ? 'focus:ring-amber-500' : 'focus:ring-indigo-500';
  const hasFeedback = !!(error || helperText);

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className={
          hideLabel
            ? 'sr-only'
            : `block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 ${labelClassName}`
        }
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={inputId}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          spellCheck={spellCheck ?? (type === 'email' ? false : undefined)}
          aria-invalid={error ? true : undefined}
          aria-describedby={hasFeedback ? feedbackId : undefined}
          className={`w-full ${Icon ? 'pl-9' : 'pl-3.5'} ${rightElement ? 'pr-10' : 'pr-3.5'} py-2 text-sm rounded-xl border ${
            error
              ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
              : `border-slate-300 dark:border-slate-700 ${focusRing}`
          } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 ${inputClassName}`}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
      {error ? (
        <p id={feedbackId} className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
          {error}
        </p>
      ) : helperText ? (
        <p id={feedbackId} className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
