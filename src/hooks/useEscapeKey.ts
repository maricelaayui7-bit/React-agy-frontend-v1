import { useEffect, useRef } from 'react';

/**
 * Ejecuta `onEscape` al presionar la tecla Escape mientras el modal/diálogo está abierto.
 */
export function useEscapeKey(isOpen: boolean, onEscape: () => void, disabled = false): void {
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!isOpen || disabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onEscapeRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, disabled]);
}
