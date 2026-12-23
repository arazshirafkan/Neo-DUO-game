import type { ButtonHTMLAttributes } from "react";
export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?:ButtonVariant;
  readonly size?:ButtonSize;
}
export function Button({variant="primary",size="md",className="",type="button",...props}:ButtonProps) {
  return <button {...props} type={type} className={["ui-button",`ui-button--${variant}`,`ui-button--${size}`,className].filter(Boolean).join(" ")} />;
}
