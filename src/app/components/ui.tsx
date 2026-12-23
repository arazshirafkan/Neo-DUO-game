import {
  ArrowUpRight, Brain, Crown, Dice6, Gamepad2, Heart, Puzzle, Sparkles, Swords,
  Timer, Users, Zap, type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { CatalogGame, GamePackDefinition } from "../../catalog/game-catalog";
import { useAppSettings } from "../settings-context";
import { getMessages } from "../../localization/messages";

const glyphs: Record<string, LucideIcon> = {
  zap: Zap, brain: Brain, users: Users, puzzle: Puzzle, heart: Heart,
  crown: Crown, "dice-6": Dice6, "gamepad-2": Gamepad2, sparkles: Sparkles, swords: Swords,
};

export function GameGlyph({ name, size = 22 }: { readonly name: string; readonly size?: number }) {
  const Icon = glyphs[name] ?? Gamepad2;
  return <Icon size={size} strokeWidth={1.7} aria-hidden="true" />;
}

export function Brand() {
  return (
    <a className="brand" href="#/" aria-label="ARAZ DUO home">
      <span className="brand-mark">A<span>+</span></span>
      <span className="brand-word">ARAZ <strong>DUO</strong></span>
    </a>
  );
}

export function PackCard({ pack }: { readonly pack: GamePackDefinition }) {
  const { settings } = useAppSettings();
  const t = getMessages(settings.locale);
  return (
    <a className={`pack-card pack-card--${pack.accent}`} href={`#/packs/${pack.id}`}>
      <span className="pack-symbol">{pack.symbol}</span>
      <span className="pack-copy">
        <span className="pack-kicker">{t.packLabel} · {String(pack.id).toUpperCase()}</span>
        <strong>{pack.title[settings.locale]}</strong>
        <span className="pack-description">{pack.description[settings.locale]}</span>
      </span>
      <ArrowUpRight className="pack-arrow" size={18} aria-hidden="true" />
    </a>
  );
}

export function GameCard({ game }: { readonly game: CatalogGame }) {
  const { settings } = useAppSettings();
  const t = getMessages(settings.locale);
  return (
    <a className="game-card" href={`#/games/${game.id}`}>
      <div className={`game-art game-art--${game.pack}`}>
        <span className="game-art-glow" />
        <GameGlyph name={game.icon} size={32} />
        <span className="game-art-index">{game.id.slice(0, 2).toUpperCase()}</span>
      </div>
      <div className="game-card-body">
        <div className="game-card-meta">
          <span>{game.estimatedMinutes} {t.minuteShort}</span>
          <span className="status-pill">{t.comingSoon}</span>
        </div>
        <strong>{game.title[settings.locale]}</strong>
        <p>{game.description[settings.locale]}</p>
        <span className="game-card-link">{t.viewDetails}<ArrowUpRight size={15} aria-hidden="true" /></span>
      </div>
    </a>
  );
}

export function SectionHeading({
  eyebrow, title, description, action,
}: {
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  readonly action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatChip({ icon = "timer", label }: { readonly icon?: "timer" | "users"; readonly label: string }) {
  const Icon = icon === "users" ? Users : Timer;
  return <span className="stat-chip"><Icon size={14} aria-hidden="true" />{label}</span>;
}
