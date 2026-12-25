/** For the title of a new screen. The button that was pressed is gone, so the keyboard and a screen reader go on from here. */
export const focus = (node: HTMLElement | null) => node?.focus({ preventScroll: true })
