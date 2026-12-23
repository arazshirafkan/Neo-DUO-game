interface SectionHeadingProps {
  readonly eyebrow:string;
  readonly title:string;
  readonly description?:string;
  readonly className?:string;
}
export function SectionHeading({eyebrow,title,description,className=""}:SectionHeadingProps) {
  return <div className={["section-heading",className].filter(Boolean).join(" ")}>
    <div><div className="eyebrow">{eyebrow}</div><h2>{title}<span>.</span></h2></div>
    {description ? <p>{description}</p> : null}
  </div>;
}
