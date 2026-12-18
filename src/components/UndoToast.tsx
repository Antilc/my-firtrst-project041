type Props = {
  title: string
  onUndo: () => void
  onDismiss: () => void
}

export function UndoToast({ title, onUndo, onDismiss }: Props) {
  return (
    <div className="undo-toast" role="status">
      <span>«{title}» حذف شد.</span>
      <button type="button" onClick={onUndo}>بازگردانی</button>
      <button type="button" className="toast-dismiss" onClick={onDismiss} aria-label="بستن پیام">
        ×
      </button>
    </div>
  )
}
