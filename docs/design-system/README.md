# ARAZ DUO Design System

This document describes the visual and interaction foundation introduced in Phase 3. It is the shared reference for future game screens and board-game themes.

## Product direction

ARAZ DUO uses a premium arcade direction: deep neutral surfaces, confident typography, restrained neon accents, layered cards, clear hierarchy, and motion that reinforces feedback rather than decorating every interaction.

The interface must remain readable and usable before it looks impressive. Avoid glow overload, tiny text, low-contrast labels, unnecessary gradients, and interactions that depend on hover.

## Design tokens

Tokens are defined in `src/app/styles.css` on `:root` and should be reused rather than introducing unrelated one-off colors.

### Core palette
- Canvas: `--canvas`
- Surface: `--surface`
- Raised surface: `--surface-raised`
- Soft surface: `--surface-soft`
- Main text: `--text`
- Secondary text: `--muted`
- Subtle text: `--subtle`
- Accent lime: `--lime`
- Accent pink: `--pink`
- Accent violet: `--violet`
- Accent blue: `--blue`
- Accent orange: `--orange`
- Accent rose: `--rose`
- Accent gold: `--gold`

### Shape and depth
- Large, medium, and small radii: `--radius-lg`, `--radius-md`, `--radius-sm`.
- Borders: `--line` and `--line-strong`.
- Elevation: `--shadow`.
- Spacing should follow a consistent 4/8 point rhythm.

## Themes

The global appearance preference supports:
- System: follows `prefers-color-scheme`.
- Midnight: dark surfaces and light text.
- Daylight: light surfaces and dark text.

The preference is stored through `AppSettingsRepository` and applied as `data-theme` on the document root.

Motion preference supports:
- System: respects the operating-system reduced-motion preference.
- Reduced: minimizes transitions and motion.
- Full: explicitly allows the product's motion even when the OS preference requests reduced motion.

Future board games have a separate theme model for board, playing field, pieces, and environment. Do not overload the global appearance setting with per-game theme data.

## Typography

Use system UI fonts with sensible fallbacks. The first release must not depend on remote font downloads to render correctly or work offline. Use a consistent hierarchy:
- Display headings: large, strong, compact line height.
- Section headings: clear hierarchy without excessive size.
- Body copy: comfortable line height and readable contrast.
- Metadata: compact but never below accessible legibility.

## Components and patterns

Phase 3 introduces:
- Brand mark and responsive navigation.
- Primary and secondary buttons.
- Pack cards and game cards.
- Status pills for planned/coming-soon content.
- Search field and pack filter.
- Page and section headings.
- Game detail hero and local-play metadata.
- Settings cards, theme options, switches, and language options.
- Empty and not-found states.
- Mobile bottom navigation.

New components must use the shared tokens, expose visible focus, have disabled/selected states, and avoid nesting interactive controls inside interactive cards.

## Localization and direction

- All interface copy belongs in `src/localization/messages.ts`.
- Game and pack names/descriptions belong in the typed bilingual catalogue.
- The document `lang` and `dir` values follow the selected locale.
- Layout uses logical CSS properties such as `margin-inline`, `inset-inline`, and `padding-inline`.
- Avoid hard-coded left/right alignment for directional layouts.
- Keep numeric values and game notation readable in both directions.

## Accessibility

- Every action must be keyboard reachable.
- Focus indicators must remain visible.
- Controls must have accessible names and selected states.
- Do not use color as the only status indicator.
- Respect reduced motion and provide touch targets suitable for phones.
- Decorative art is hidden from assistive technology; meaningful icons have labels.
- Recheck contrast whenever a token or accent is changed.

## Responsive behavior

Validate at minimum:
- Narrow phone: 320–390 px.
- Common phone: 390–430 px.
- Tablet: 700–1024 px.
- Desktop: 1280 px and wider.

Cards may change layout at breakpoints, but content order and primary actions must remain predictable. Mobile navigation must not obscure the active content or keyboard focus.

## Content status

A catalogue entry is not a playable game. Until its engine and full gameplay flow pass their own phase gates, it must remain marked as planned/in development and its launch action must not imply that it works.
