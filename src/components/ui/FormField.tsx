import React from 'react';
import { AlertCircle } from 'lucide-react';

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  required,
  hint,
  children,
  className = '',
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24]">
      {label}
      {required && <span className="ml-1 text-[#6d2932]">*</span>}
    </label>
    {children}
    {error ? (
      <p className="flex items-center gap-1.5 text-xs font-medium text-[#561c24] bg-[#6d2932]/12 px-2.5 py-1 rounded-md">
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#6d2932]" />
        <span>{error}</span>
      </p>
    ) : hint ? (
      <p className="text-[11px] text-[#6d2932]/80">{hint}</p>
    ) : null}
  </div>
);

export const inputBaseClasses = (hasError?: boolean) =>
  `w-full rounded-xl border bg-[#f3e8d8] px-4 py-3 text-base sm:text-sm text-[#561c24] placeholder:text-[#6d2932]/45 transition-all outline-none focus:ring-2 ${
    hasError
      ? 'border-[#561c24] ring-1 ring-[#561c24]/40 focus:ring-[#561c24]/40'
      : 'border-[#c7b7a3] focus:border-[#561c24] focus:ring-[#561c24]/20'
  }`;
