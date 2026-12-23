import { Link } from "react-router";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { translate } from "../../platform/localization/messages";

export function NotFoundPage() {
  const { settings } = useAppSettings();
  const persian = settings.locale === "fa";
  return (
    <main className="game-page" dir={persian ? "rtl" : "ltr"}>
      <section className="game-panel not-found-panel">
        <span className="eyebrow">404 / NOT FOUND</span>
        <h1>{persian ? "این مسیر پیدا نشد." : "This route wandered off."}</h1>
        <p>{persian ? "به آرکید برگردیم و مسیر درست را پیدا کنیم." : "Let's get you back to the arcade."}</p>
        <Link className="primary-link" to="/">{translate(settings.locale, "backToArcade")}</Link>
      </section>
    </main>
  );
}
