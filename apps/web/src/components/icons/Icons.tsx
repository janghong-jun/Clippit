import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  'aria-hidden': true as const,
};

export function IconHome(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

export function IconFolder(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6H9l1.5 2h8A1.5 1.5 0 0 1 20 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-10Z" />
    </svg>
  );
}

export function IconSettings(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v2m0 16v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M2 12h2m16 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M5 12.5 9.5 17 19 7" />
    </svg>
  );
}

export function IconBack(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M15 5 8 12l7 7" />
    </svg>
  );
}

export function IconClose(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function IconPlay(props: IconProps) {
  return (
    <svg {...base} fill="currentColor" stroke="none" {...props}>
      <path d="M9 7.2v9.6L17 12 9 7.2Z" />
    </svg>
  );
}

export function IconEdit(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
    </svg>
  );
}

export function IconTrash(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M4 7h16M9 7V5h6v2m-8 4v7m4-7v7m4-7v7M7 7l1 12h8l1-12" />
    </svg>
  );
}

export function IconGrip(props: IconProps) {
  return (
    <svg {...base} fill="currentColor" {...props}>
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  );
}

/** 컬렉션·목록 순서 변경 (헤더 — 드래그 핸들은 IconGrip) */
export function IconReorder(props: IconProps) {
  return (
    <svg
      {...base}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9 8.5 12 5.5 15 8.5" />
      <path d="M12 8.5v7" />
      <path d="M9 15.5 12 18.5 15 15.5" />
    </svg>
  );
}

export function IconLogOut(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M14 12H4m10 0 3-3m-3 3 3 3" />
    </svg>
  );
}

export function IconRefresh(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M4 12a8 8 0 0 1 13.7-5.7M20 6v4h-4M20 12a8 8 0 0 1-13.7 5.7M4 18v-4h4" />
    </svg>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16.5 16.5 21 21" />
    </svg>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconGrid(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </svg>
  );
}

export function IconList(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M8 6h13M8 12h13M8 18h13M5 6h.01M5 12h.01M5 18h.01" />
    </svg>
  );
}

export function IconExternal(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M14 5h5v5M10 14 19 5M19 14v5H5V5h5" />
    </svg>
  );
}

export function IconLayers(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M12 3 3 8.5v7L12 21l9-5.5v-7L12 3Z" />
      <path d="M12 12 3 7M12 12l9-5M12 12v9" />
    </svg>
  );
}

export function IconMemo(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M8 4h8a2 2 0 0 1 2 2v14l-4-3H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

export function IconPlaylist(props: IconProps) {
  return (
    <svg {...base} stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M6 6h12M6 12h12M6 18h7" />
      <path d="M17 16v4l3-2-3-2v4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
