'use client';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Onayla',
  cancelText = 'İptal',
  variant = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const btnClass = {
    danger: 'pos-btn-danger',
    warning: 'pos-btn-warning',
    primary: 'pos-btn-primary',
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="pos-card w-full max-w-sm p-6">
        <h3 className="text-pos-lg font-bold mb-2">{title}</h3>
        <p className="text-pos-text-secondary mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="pos-btn-outline flex-1">
            {cancelText}
          </button>
          <button onClick={onConfirm} className={`${btnClass[variant]} flex-1`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
