import { HashRouter, Route, Routes } from "react-router";
import { HomePage } from "../features/home/home-page";
import { ReactionDuelPage } from "../features/reflex/reaction-duel/reaction-duel-page";
import { NotFoundPage } from "../features/not-found/not-found-page";

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/play/reaction-duel" element={<ReactionDuelPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </HashRouter>
  );
}
