/** The shortcut, where there is a keyboard to press it. */
export const Key = ({ children }: { children: string }) => (
  <kbd
    aria-hidden
    className="hidden rounded border border-current/30 px-1.5 text-[10px] opacity-70 lg:inline"
  >
    {children}
  </kbd>
)
