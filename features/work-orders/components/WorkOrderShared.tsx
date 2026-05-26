import React from 'react';
import { LucideIcon } from 'lucide-react';

// ===============================
// 📦 SECTION
// ===============================
interface SectionProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

export const Section = ({ icon: Icon, title, children }: SectionProps) => (
  <div className="rounded-xl border border-border bg-card p-5 space-y-4">
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-primary" />
      <h2 className="text-xs font-mono text-primary uppercase tracking-wider">
        {title}
      </h2>
    </div>
    {children}
  </div>
);

// ===============================
// 🏷 LABEL
// ===============================
interface LabelProps {
  children: React.ReactNode;
}

export const Label = ({ children }: LabelProps) => (
  <label className="block text-sm font-medium text-foreground mb-1">
    {children}
  </label>
);

// ===============================
// ✏️ INPUT
// ===============================
interface TextInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const TextInput = ({
  value,
  onChange,
  placeholder = '',
  className = '',
  disabled = false,
}: TextInputProps) => (
  <input
    type="text"
    value={value || ''} // 👈 evita error de uncontrolled
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    disabled={disabled}
    className={`w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-muted disabled:cursor-default ${className}`}
  />
);

// ===============================
// 🔒 AUTO FIELD (READ ONLY)
// ===============================
interface AutoFieldProps {
  label: string;
  value: string | number | null | undefined;
}

export const AutoField = ({ label, value }: AutoFieldProps) => (
  <div>
    <Label>{label}</Label>
    <div className="flex items-center gap-1.5">
      <input
        type="text"
        value={value ?? '—'}
        disabled
        className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground cursor-default"
      />
    </div>
  </div>
);