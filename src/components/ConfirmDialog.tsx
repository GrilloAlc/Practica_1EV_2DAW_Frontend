import { useEffect, useRef } from 'react';
import './ConfirmDialog.css';

export interface Question {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
}

function ConfirmDialog({ question, onClose }: { question: Question; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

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
