import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }

function Base({ size = 22, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {children}
    </svg>
  )
}

export const IconToday = (p: P) => <Base {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></Base>
export const IconFood = (p: P) => <Base {...p}><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10" /></Base>
export const IconMoney = (p: P) => <Base {...p}><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18M16 15h2" /></Base>
export const IconStats = (p: P) => <Base {...p}><path d="M5 20V11M12 20V5M19 20v-6" /></Base>
export const IconPlus = (p: P) => <Base {...p}><path d="M12 5v14M5 12h14" /></Base>
export const IconMinus = (p: P) => <Base {...p}><path d="M5 12h14" /></Base>
export const IconClose = (p: P) => <Base {...p}><path d="M6 6l12 12M18 6L6 18" /></Base>
export const IconChevronLeft = (p: P) => <Base {...p}><path d="M15 6l-6 6 6 6" /></Base>
export const IconChevronRight = (p: P) => <Base {...p}><path d="M9 6l6 6-6 6" /></Base>
export const IconBook = (p: P) => <Base {...p}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h7" /></Base>
export const IconDrop = (p: P) => <Base {...p}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" /></Base>
export const IconDumbbell = (p: P) => <Base {...p}><path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12" /></Base>
export const IconFlame = (p: P) => <Base {...p}><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z" /></Base>
export const IconFoot = (p: P) => <Base {...p}><path d="M8 13c-2 0-3-2-3-5s1.5-5 3-5 3 2 3 5-1 5-3 5zM16 21c-2 0-3-2-3-4.5S14.5 12 16 12s3 2 3 4.5S18 21 16 21z" /></Base>
export const IconPlay = (p: P) => <Base {...p}><path d="M7 5l12 7-12 7z" /></Base>
export const IconPause = (p: P) => <Base {...p}><path d="M8 5v14M16 5v14" /></Base>
export const IconStop = (p: P) => <Base {...p}><rect x="6" y="6" width="12" height="12" rx="2" /></Base>
export const IconTrash = (p: P) => <Base {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></Base>
export const IconSettings = (p: P) => <Base {...p}><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" /></Base>
export const IconSearch = (p: P) => <Base {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Base>
export const IconSync = (p: P) => <Base {...p}><path d="M20 11a8 8 0 0 0-14.7-4M4 13a8 8 0 0 0 14.7 4M4 4v4h4M20 20v-4h-4" /></Base>
export const IconArrowDown = (p: P) => <Base {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Base>
export const IconArrowUp = (p: P) => <Base {...p}><path d="M12 19V5M6 11l6-6 6 6" /></Base>
export const IconEdit = (p: P) => <Base {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /></Base>
