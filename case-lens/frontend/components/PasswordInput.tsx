'use client';

import { useState, type ComponentPropsWithoutRef } from 'react';
import { PasswordVisibilityIcon } from './landing/LandingIcons';

export function PasswordInput({ className, disabled, ...props }: Omit<ComponentPropsWithoutRef<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false);
  return <span className="auth-password-field">
    <input {...props} className={className} disabled={disabled} type={visible ? 'text' : 'password'} />
    <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} disabled={disabled} onClick={() => setVisible(value => !value)}><PasswordVisibilityIcon visible={visible} /></button>
  </span>;
}
