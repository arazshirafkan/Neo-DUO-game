import type { HTMLAttributes } from "react";
export interface CardProps extends HTMLAttributes<HTMLElement> { readonly interactive?:boolean; }
export function Card({interactive=false,className="",...props}:CardProps) {
  return <article {...props} className={["ui-card",interactive?"ui-card--interactive":"",className].filter(Boolean).join(" ")} />;
}
