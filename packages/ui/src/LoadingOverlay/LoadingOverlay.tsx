import { loadingOverlayStyles } from '../class-names';

type LoadingOverlayProps = {
  label?: string;
  /** 뷰포트 전체 (기본: true) */
  fullscreen?: boolean;
};

export function LoadingOverlay({ label = '불러오는 중', fullscreen = true }: LoadingOverlayProps) {
  return (
    <div
      className={[
        loadingOverlayStyles.overlay,
        fullscreen ? loadingOverlayStyles.fullscreen : loadingOverlayStyles.local,
      ].join(' ')}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <span className={loadingOverlayStyles.spinner} aria-hidden />
      <span className={loadingOverlayStyles.srOnly}>{label}</span>
    </div>
  );
}

export { loadingOverlayStyles } from '../class-names';
