import { useEffect, useRef } from 'react';
import './ConfirmDialog.css';

// Lo que pregunta la ventana y qué hacer si se acepta
export interface Question {
  title: string;
  message: string;
  confirmLabel: string;
  // Acciones que no tienen vuelta atrás fácil (cerrar, desactivar): botón en vino
  danger?: boolean;
  onConfirm: () => void;
}

// Ventana "¿Seguro que…?" antes de las acciones importantes. Se usa en la ficha del ticket (cerrar, rechazar
// la reapertura) y en el panel (desactivar una casa o un usuario, marcar como vendida, cambiar el rol).
// Cada página guarda la pregunta en un useState y la pinta así:
//   {question && <ConfirmDialog question={question} onClose={() => setQuestion(null)} />}
// Es un <dialog> del navegador: showModal() lo abre encima de todo y Esc lo cierra
function ConfirmDialog({ question, onClose }: { question: Question; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Al aparecer se abre y el foco va a "Cancelar" (así un Enter sin querer no ejecuta la acción)
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    cancelRef.current?.focus();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  function accept() {
    onClose();
    question.onConfirm();
  }

  return (
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <h2 id="confirm-title">{question.title}</h2>
      <p className="confirm-message">{question.message}</p>
      <div className="confirm-actions">
        <button type="button" className={question.danger ? 'btn btn-acento' : 'btn'} onClick={accept}>
          {question.confirmLabel}
        </button>
        <button ref={cancelRef} type="button" className="btn btn-outline" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog;
