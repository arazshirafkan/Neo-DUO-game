# ARAZ DUO Design System

This document is the shared reference for product screens and future game interfaces.

## Visual direction

The product uses a premium arcade direction: deep neutral surfaces, confident typography, restrained neon accents, layered cards, clear hierarchy, and motion that reinforces feedback. Readability and interaction clarity take priority over decoration.

Avoid glow overload, tiny text, low-contrast metadata, unnecessary gradients, and hover-only interactions.

## Foundations

The current global tokens live in `src/design-system/tokens.css`:
- Canvas and surfaces: `--canvas`, `--surface`, `--surface-raised`.
- Text and borders: `--text`, `--muted`, `--line`.
- Accent palette: `--lime`, `--pink`, `--violet`.
- Focus and depth: `--focus-ring`, `--shadow-card`.

Use a consistent 4/8 point spacing rhythm and the shared radius/border language. Avoid arbitrary one-off values when a token or component already exists.

## Appearance and motion

Global theme preferences:
- System follows the operating-system color preference.
- Dark uses the Midnight palette.
- Light uses the Daylight palette.

Motion preferences must respect `prefers-reduced-motion`; explicit reduced motion disables non-essential transitions. A user-selected full-motion preference may override the operating-system setting.

Future board games have independent theme layers for board, playing field, pieces, and environment. These are separate from the global application theme.

## Typography and offline behavior

Use system UI font stacks and sensible fallbacks. The initial product must not depend on remote font downloads to render correctly or operate offline. Any future bundled font must have a documented license and a reason to increase the asset footprint.

## Components

Shared UI primitives are in `src/shared/ui`. New screens should reuse them and follow the same states:
- default, hover, focus-visible, active, selected, disabled, loading, and error.
- Cards must not contain nested interactive controls.
- Every icon-only action must have an accessible name.
- Every interactive card must have a clear keyboard focus state.

## Localization and direction

- Interface chrome uses `src/platform/localization/messages.ts`.
- Game/pack metadata uses typed English/Persian strings in `src/catalog/game-catalog.ts`.
- Set document and app container `lang` and `dir` from the selected locale.
- Prefer logical CSS properties: `margin-inline`, `padding-inline`, `inset-inline`.
- Do not use color as the only way to communicate status.

## Responsive validation

Review at minimum:
- 320–390 px narrow phones.
- 390–430 px common phones.
- 700–1024 px tablets.
- 1280 px and wider desktops.

Mobile navigation must not obscure content or focus. Primary controls need comfortable touch targets.

## Accessibility

- Keyboard access for all actions.
- Visible focus indicators.
- Semantic headings and landmarks.
- Accessible names and selected states.
- Sufficient contrast for text and controls.
- Reduced-motion support.
- Decorative art hidden from assistive technology.

## Content readiness

A catalogue card is not a playable game. Every game remains marked planned/in-development until its rules engine, game flow, persistence behavior, and relevant tests pass its dedicated phase gates.
