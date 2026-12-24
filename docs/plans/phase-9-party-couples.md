# Phase 9 — Party & Couples

**Status:** All 12 Party & Couples games have dedicated local gameplay implementations and bilingual content. This branch promotes the complete suite to playable after adding the full set to the catalogue and its route sweep. Exact-head CI, full browser coverage, accessibility and privacy regression checks are the automated acceptance gates; device-level privacy and visual review remain release checks.  
**Target:** Six Party games + six Couples games, all local-first and bilingual.  
**Delivery rule:** No game is marked playable until its full round loop, content, persistence policy, accessibility and tests pass.

## Progress record

- Shared bilingual content contracts and private reveal primitives: merged in PR #34.
- Shared social session lifecycle, validation and tests: merged in PR #35.
- Who Knows Who: first complete game implementation in PR #36, including ten reviewed bilingual prompts, alternating predictor/answer-owner roles, private handoff, scoring, skip, stop and rematch. Its implementation is in `main`; the current main-branch CI is green. Manual device-level privacy and visual acceptance remain release checks.
- Shared gameplay UI and bilingual prompt packs remain the common foundation. Dedicated implementations now cover Who Knows Who private prediction, edit-before-reveal, scoring and rematch; Truth or Dare separate decks, light/medium/deep intensity filtering, active-player turns and safe skip/stop; Word Battle bilingual offline dictionaries, easy/hard difficulty, configurable 10/15/30-second timers, normalization, duplicate validation and scoring; Guess the Picture original emoji-rebus cards with accessible descriptions, localized aliases, staged hints, timer and hint-aware scoring; Two Truths and a Lie private authoring, shuffle, hidden handoff, optional explanation revealed only after the guess, lie scoring and confirmation before clearing statements; How Well Do You Know Me and Couple Quiz private prediction/scoring with themed categories, plus a no-score conversation mode for Couple Quiz; Our Memories local-only CRUD, JSON export and private memory-detail guessing rounds; Relationship Challenges measurable completion criteria and timed cooperative rounds. Would You Rather and This or That compare private choices neutrally with category and intensity filters; This or That includes daily-life, travel, food, hobbies and future-planning categories. Deep Questions has topic and light/medium/deep intensity filters. Shared session snapshots redact all free-text answers. All 12 entries have dedicated routes and game-specific flows. Shared unit/component coverage validates reviewed bilingual content and private-answer behavior; the Playwright suite exercises the complete game loops, filtering, local memories, turn progression and Persian RTL. The catalog promotion is conditional on exact-head CI passing. Device-level privacy and visual checks remain release acceptance tasks.

## 1. Product and UX goals

- Turn a single device into a shared two-player social experience.
- Keep interactions light, quick to understand and easy to pause or skip.
- Make the experience warm and polished without forcing private disclosures.
- Support Persian and English as first-class authored content.
- Provide clear controls for content intensity, skip, restart and session exit.
- Keep personal answers and custom memories on the device; do not send them to a server.

## 2. Shared content architecture

Each content item must include:
- Stable ID and game ID.
- Locale (fa or en) with complete authored copy.
- Category and tags.
- Prompt type (text, choice, image-riddle, challenge or question).
- Optional answer key, choices, hint, explanation and scoring metadata.
- Intensity level and safety tags.
- Content version and review status.

Content rules:
- Never silently show English text in a Persian session or vice versa.
- Validate every bundle against a TypeScript schema during tests/build.
- Detect duplicate IDs, empty translations, malformed choices and missing answer keys.
- Random selection must avoid repeating a card in the same session until the deck is exhausted.
- Provide a skip action and make its consequence visible before the game starts.
- Use only original or appropriately licensed assets.
- Provide a content contribution format so future packs can be added without modifying game engines.

Privacy and boundaries:
- Custom memories and free-text answers remain local.
- Do not display one player's private input to the other until the intended reveal step.
- Avoid coercive prompts, unsafe dares or content that pressures disclosure.
- Players can skip or stop without penalty.
- Any intensity setting must be visible and reversible before a session.

## 3. Shared social-game contract

Each game must define setup, player names, starting player/turn order, round lifecycle, end conditions, state schema and rules version, action validation, result calculation, content selection and repetition policy, scoring policy (or explicitly no score), pause/skip/reset/rematch behavior, and save/restore policy.

Sensitive free-text content must be excluded from saved snapshots unless explicitly needed for the game and clearly disclosed. The UI must separate prompt display, private input, reveal, feedback and next-round actions.

## 4. Party pack — six games

### 4.1 Who Knows Who?
1. Select a question card.
2. Player A privately selects or enters the answer they believe describes Player B.
3. Player B reveals their own answer.
4. Compare answers and award a point for a match.
5. Switch roles.

Requirements: balanced categories, configurable round count, private answer entry, explicit reveal, exact-match/accepted-choice scoring only, skip and edit before reveal, and session summary.

Tests: turn alternation, answer privacy before reveal, scoring, skip, duplicate prompt prevention and restore.

### 4.2 Truth or Dare
1. Active player chooses Truth or Dare.
2. Draw a prompt from the enabled intensity/category deck.
3. Player may complete, skip or stop.
4. Turn passes and the deck tracks used cards.

Requirements: separate Truth and Dare decks, visible intensity filter, no unsafe/humiliating/illegal/coercive challenges, configurable skip behavior, and no forced camera/location/contact/external-account access.

Tests: deck filtering, no-repeat behavior, skip, turn progression and safety-tag validation.

### 4.3 Word Battle
1. Choose a category and language.
2. Players alternate naming a valid word within the category before the timer ends.
3. A word cannot be repeated in the same round.
4. Timeout, duplicate or invalid entry awards the round to the other player.
5. Start a new category or rematch.

Requirements: curated bilingual word banks, Unicode normalization for Persian and Latin input, documented case/diacritic rules per locale, configurable timer/category difficulty, and no network dictionary dependency at runtime.

Tests: normalization, duplicates, valid/invalid words, timeout, turn order and offline behavior.

### 4.4 Guess the Picture
1. Show an original illustration, icon composition or rebus card to the guesser.
2. The other player can reveal staged hints.
3. Guess is submitted before the timer expires.
4. Score depends on correctness and hints used.

Requirements: original vector/illustration assets or documented licenses, screen-reader descriptions, Persian and English answer aliases, hint sequence and answer validation stored with the card, and no external image URLs at runtime.

Tests: asset mapping, alt text, aliases, hint penalties, timer and answer validation.

### 4.5 Two Truths and a Lie
1. One player enters three statements.
2. Statements are shuffled before display.
3. The other player selects the lie.
4. The author reveals the answer and optional explanation.
5. Switch roles.

Requirements: private authoring and reveal control, no auto-generated personal claims, input length limits, local-only storage, skip/withdraw before reveal, and no penalty for skipping.

Tests: shuffling, answer mapping, privacy before reveal, role switch and clearing sensitive session data.

### 4.6 Would You Rather?
1. Present two balanced choices.
2. Both players choose privately.
3. Reveal choices together.
4. Show match/difference and optional discussion prompt.
5. Continue to the next card.

Requirements: complete bilingual prompt pairs, category/intensity filters, private selection until reveal, no forced justification, and optional session summary.

Tests: choice validation, simultaneous reveal, category filters, no-repeat and session reset.

## 5. Couples pack — six games

### 5.1 How Well Do You Know Me?
One player answers a personal preference question privately; the other predicts the answer. Reveal both answers, compare, rotate roles and track explicit matches. Support skip and no-score mode.

### 5.2 Our Memories
Players create memory cards together or separately. One player chooses a memory prompt and writes a local response; the other guesses before reveal. Custom memory entries can be edited, exported or deleted. Never sync or transmit memory text in the local-first version.

### 5.3 Couple Quiz
Structured quiz categories include habits, preferences, shared experiences and future plans. Alternate answer/guess rounds. Questions must be non-invasive by default and skip-friendly. Score only against explicit answer keys or accepted answers. Provide a no-score conversation mode.

### 5.4 This or That
Both players choose between two preferences privately, then reveal together and show shared/different choices. Categories include daily life, travel, food, hobbies and future planning. Different answers must never be framed as relationship failure or incompatibility.

### 5.5 Deep Questions
Progressive decks move from light reflection to deeper conversation. Each player may pass, pause or end the session. Do not force disclosure of trauma, health, sex life, finances or other sensitive matters. Show intensity/category before the first card and provide a calm exit.

### 5.6 Relationship Challenges
Cooperative, practical mini-challenges have clear time and completion criteria. Examples: plan a low-cost shared activity, describe a favorite shared moment or complete a communication exercise. No unsafe physical challenges or demands to share private data. Every challenge is optional and skippable; completion is cooperative, not a score about relationship quality.

## 6. Shared UI requirements

- Dedicated setup screen with player names, categories and intensity.
- Clear turn indicator and private/reveal states.
- Large tap targets and keyboard-accessible inputs.
- Visible timer with pause behavior when tab is hidden.
- No prompt text overflow on small screens.
- Responsive card layout and correct RTL/LTR.
- Screen-reader announcement when a new prompt or result is revealed.
- Reduced-motion support and optional sound.
- Confirmation before clearing custom memories or authored statements.
- Empty-deck, no-content, error, storage-error and offline states.

## 7. Automated quality gates

- Unit tests for each game engine and content selector.
- Property tests for round/turn transitions where practical.
- Schema tests for every content bundle and both locales.
- Tests that private answers are not exposed before reveal.
- Tests for skip, stop, reset, rematch and local persistence.
- E2E for all 12 games on desktop and mobile.
- RTL, keyboard, screen-reader labels and reduced-motion checks.
- No content card may be release-ready without both locale copies and a review status.

## 8. Phase completion checklist

- [ ] All six Party games playable end-to-end.
- [ ] All six Couples games playable end-to-end.
- [ ] Bilingual content bundles complete and validated.
- [ ] Privacy/reveal behavior verified.
- [ ] Skip/stop/intensity controls verified.
- [ ] Local-only handling of custom answers and memories verified.
- [ ] Unit, integration and E2E tests pass.
- [ ] Desktop, tablet and mobile UX reviewed.
- [ ] Accessibility and reduced-motion checks pass.
- [ ] Documentation and game catalog statuses updated.

**Completion standard:** a prompt carousel alone is not a finished social game. Each game needs its own meaningful interaction, rules, complete round flow and tests.
