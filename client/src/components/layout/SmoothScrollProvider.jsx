// Native OS scrolling is used across all devices (Mac trackpad, Windows, iOS, Android)
// so modals, drawers, and inner scroll containers never get hijacked or locked.
export function SmoothScrollProvider({ children }) {
  return <>{children}</>;
}
