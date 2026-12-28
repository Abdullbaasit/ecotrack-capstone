
'use client';

import { useState } from 'react';
import {
  Send,
  LoaderCircle,
  Check,
  AlertCircle,
} from 'lucide-react';

interface StatefulActionButtonProps {
  label?: string;
  onClick?: () => void | Promise<void>;
  disabled?: boolean;
}

export default function StatefulActionButton({
  label = 'Send',
  onClick,
  disabled = false,
}: StatefulActionButtonProps) {

  const [isPressed, setIsPressed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  async function handleClick() {
    if (isLoading || isSuccess || disabled) return;

    setIsLoading(true);
    setIsError(false);

    try {
      // Simulate an action taking 1.5 seconds
      await new Promise(resolve => setTimeout(resolve, 1500));

      await onClick?.();

      // Display success state
      setIsLoading(false);
      setIsSuccess(true);

      // Keep success visible for 1.5 seconds
      await new Promise(resolve => setTimeout(resolve, 1500));

      setIsSuccess(false);

    } catch (error) {
      console.error('Button action failed:', error);
      setIsError(true);

    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      aria-busy={isLoading}
      disabled={disabled || isLoading || isSuccess}
      onClick={handleClick}
      onPointerDown={() => setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      onPointerCancel={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl px-5 py-3
        ${
          isError
            ? 'bg-red-600 hover:bg-red-700'
            : isSuccess
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-emerald-800 hover:bg-emerald-700'
        }
        ${isError ? 'eco-error-shake' : ''}
        text-white font-semibold text-sm
        shadow-sm
        transition-all duration-200 ease-out
        hover:-translate-y-0.5
        hover:shadow-md
        active:translate-y-0
        focus-visible:outline
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-emerald-500
        disabled:cursor-not-allowed
        disabled:opacity-40
        ${isPressed ? 'scale-95' : 'scale-100'}
        motion-reduce:transition-none
        motion-reduce:transform-none
        motion-reduce:animate-none
      `}
    >
      {isLoading ? (
        <>
          <LoaderCircle
            size={17}
            className="animate-spin"
            aria-hidden="true"
          />
          <span>Sending...</span>
        </>
      ) : isSuccess ? (
        <>
          <Check
            size={18}
            className="eco-success-pop"
            aria-hidden="true"
           />
          <span>Sent!</span>
        </>
      ) : isError ? (
        <>
          <AlertCircle size={18} aria-hidden="true" />
          <span>Failed – Retry</span>
        </>
      ) : (
        <>
          <Send size={17} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
