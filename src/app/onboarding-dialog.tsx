import { useEffect, useRef, type KeyboardEvent } from "react";
import type { GameLibraryCopy } from "../platform/localization/game-library-copy";

interface OnboardingDialogProps {
  readonly copy: GameLibraryCopy;
  readonly onComplete: () => void;
}

export function OnboardingDialog({ copy, onComplete }: OnboardingDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const primaryButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    primaryButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  const trapFocus = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onComplete();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="onboarding-backdrop">
      <section
        ref={dialogRef}
        className="onboarding-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        aria-describedby="onboarding-description"
        onKeyDown={trapFocus}
      >
        <div className="onboarding-brand"><span className="brand-mark">A<span>+</span></span><span>ARAZ <strong>DUO</strong></span></div>
        <span className="eyebrow">MADE FOR TWO</span>
        <h2 id="onboarding-title">{copy.onboardingTitle}</h2>
        <p id="onboarding-description">{copy.onboardingIntro}</p>
        <ol className="onboarding-steps">
          <li><span>01</span><p>{copy.onboardingStepOne}</p></li>
          <li><span>02</span><p>{copy.onboardingStepTwo}</p></li>
          <li><span>03</span><p>{copy.onboardingStepThree}</p></li>
        </ol>
        <button ref={primaryButtonRef} type="button" className="ui-button ui-button--primary ui-button--lg onboarding-start" onClick={onComplete}>
          {copy.onboardingStart}
        </button>
      </section>
    </div>
  );
}
