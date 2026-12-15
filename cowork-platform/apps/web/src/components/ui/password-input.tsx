// password-input.tsx
'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { EyeIcon, EyeOffIcon } from './icons';
import { Input, type InputProps } from './input';

// Campo de senha com botão para mostrar/ocultar
export function PasswordInput({ className, ...props }: Omit<InputProps, 'type'>) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input type={visible ? 'text' : 'password'} className={cn('pr-11', className)} {...props} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-neutral-400 transition hover:text-neutral-600 focus-visible:text-indigo-500 focus-visible:outline-none dark:hover:text-neutral-200"
      >
        {visible ? <EyeOffIcon className="h-4.5 w-4.5" /> : <EyeIcon className="h-4.5 w-4.5" />}
      </button>
    </div>
  );
}