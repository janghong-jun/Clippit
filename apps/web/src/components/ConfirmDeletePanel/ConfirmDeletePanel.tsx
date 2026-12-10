import type { ReactNode } from 'react';

type Props = {
  /** 짧은 확인 문구 (제목은 `itemTitle`로 별도 표시) */
  lead: ReactNode;
  itemTitle?: string;
  preview?: ReactNode;
  error?: ReactNode;
};

export function ConfirmDeletePanel({ lead, itemTitle, preview, error }: Props) {
  return (
    <div className="confirm-delete-panel">
      {preview ? <div className="confirm-delete-panel__preview">{preview}</div> : null}
      {itemTitle ? <p className="confirm-delete-panel__item-title">{itemTitle}</p> : null}
      <p className="confirm-delete-panel__lead">{lead}</p>
      {error}
    </div>
  );
}
