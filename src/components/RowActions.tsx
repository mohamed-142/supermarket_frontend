import type { ReactNode } from 'react';

type Variant = 'edit' | 'delete' | 'neutral';

const variantClasses: Record<Variant, string> = {
  edit: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100',
  delete: 'bg-red-50 text-red-600 hover:bg-red-100',
  neutral: 'bg-gray-100 text-gray-500 hover:bg-gray-200',
};

export function ActionIconButton({
  onClick,
  label,
  variant,
  icon,
}: {
  onClick: () => void;
  label: string;
  variant: Variant;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${variantClasses[variant]}`}
    >
      {icon}
    </button>
  );
}

const EditIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" />
  </svg>
);

const DeleteIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </svg>
);

const LockIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <rect x="4" y="11" width="16" height="9" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

function PasswordButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
    >
      {LockIcon}
      {label}
    </button>
  );
}

const StockIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
    <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
    <path d="m3 8 9 5 9-5" />
    <path d="M12 13v8" />
  </svg>
);

type RowActionsProps = {
  onEdit?: () => void;
  onStock?: () => void;
  stockLabel?: string;
  onDelete?: () => void;
  onPassword?: () => void;
  editLabel: string;
  deleteLabel: string;
  passwordLabel?: string;
};

export default function RowActions({
  onEdit, onStock, onDelete, onPassword, editLabel, stockLabel, deleteLabel, passwordLabel,
}: RowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      {onStock && stockLabel && <ActionIconButton onClick={onStock} label={stockLabel} variant="neutral" icon={StockIcon} />}
      {onEdit && <ActionIconButton onClick={onEdit} label={editLabel} variant="edit" icon={EditIcon} />}
      {onPassword && passwordLabel && <PasswordButton onClick={onPassword} label={passwordLabel} />}
      {onDelete && <ActionIconButton onClick={onDelete} label={deleteLabel} variant="delete" icon={DeleteIcon} />}
    </div>
  );
}
