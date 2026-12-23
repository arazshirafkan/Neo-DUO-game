import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, Search,
  Settings2, Volume2, VolumeX, Users, Timer,
} from "lucide-react";
import { GAME_CATALOG, GAME_PACK_CATALOG, getGame, getGamesByPack, getPack } from "../catalog/game-catalog";
import { gameLibraryCopy } from "../platform/localization/game-library-copy";
import type { AppLocale, MotionPreference, ThemePreference } from "../platform/settings/app-settings";
import { useAppSettings } from "./providers/use-app-settings";
import { useFavorites } from "./providers/favorites-provider";
import { Button, Card, SectionHeading } from "../shared/ui";

export function GameGlyph({ name, size = 25 }: { readonly name: string; readonly size?: number }) {
  const glyphs: Record<string, string> = {
    "reaction-duel": "⚡", "speed-click": "⌁", "color-rush": "◉", "memory-flash": "▦",
    "quick-math-duel": "∑", "pattern-race": "⌘", "tic-tac-toe-pro": "▦",
    "connect-four": "▤", "dots-and-boxes": "⊞", "reversi": "◐", "battleship": "⌁", nim: "Ⅲ",
    "backgammon": "⚄", ludo: "●", chess: "♟",
  };
  return <span className="game-glyph" style={{ fontSize: size }} aria-hidden="true">{glyphs[name] ?? "✦"}</span>;
}

export function PackCard({ pack }: { readonly pack: (typeof GAME_PACK_CATALOG)[number] }) {
  const { settings } = useAppSettings();
  const t = gameLibraryCopy[settings.locale];
  return (
    <a className="pack-card-link" href={`#/packs/${pack.id}`}>
      <Card className={`pack-card pack-card--${pack.accent}`} interactive>
        <span className="pack-symbol">{pack.symbol}</span>
        <div className="pack-copy">
          <span className="pack-number">{t.packLabel} · {pack.id.toUpperCase()}</span>
          <h3>{pack.title[settings.locale]}</h3>
          <p>{pack.description[settings.locale]}</p>
        </div>
        <ArrowUpRight className="pack-arrow" size={18} aria-hidden="true" />
      </Card>
    </a>
  );
}

export function GameCard({ game, locale, copy, compact = false }: { game: GameSummary; locale: AppLocale; copy: GameLibraryCopy; compact?: boolean }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(game.id);
  return (
    <div className={`game-card-shell${compact ? " game-card-shell--compact" : ""}`}>
      <a className="game-card-link" href={`#/games/${game.id}`} aria-label={`${game.title[locale]}. ${copy.viewDetails}`}>
        <Card className={`game-card${compact ? " game-card--compact" : ""}`}>
          <div className="game-card-top">
            <span className="game-icon">{iconForGame(game.icon)}</span>
            <span className="game-card-pack">{copy.packLabel} / {game.pack.toUpperCase()}</span>
          </div>
          <div className="game-card-body">
            <h3>{game.title[locale]}</h3>
            <p>{game.description[locale]}</p>
          </div>
          <div className="game-card-bottom">
            <span className="game-status"><span />{copy.comingSoon}</span>
            <span className="game-card-arrow"><ArrowUpRight size={17} /></span>
          </div>
        </Card>
      </a>
      <button
        type="button"
        className={`game-favorite-toggle${favorite ? " is-active" : ""}`}
        aria-label={favorite ? copy.removeFavorite : copy.favorite}
        aria-pressed={favorite}
        title={favorite ? copy.removeFavorite : copy.favorite}
        onClick={() => toggleFavorite(game.id)}
      >
        <Star size={16} fill={favorite ? "currentColor" : "none"} />
      </button>
    </div>
  );
}

