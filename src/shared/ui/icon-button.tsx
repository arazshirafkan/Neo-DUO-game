import type { ReactNode, ButtonHTMLAttributes } from "react";
export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly label:string;
  readonly icon:ReactNode;
}
export function IconButton({label,icon,className="",type="button",...props}:IconButtonProps) {
  return <button {...props} type={type} aria-label={label} title={label} className={["ui-icon-button",className].filter(Boolean).join(" ")}>{icon}</button>;
}
