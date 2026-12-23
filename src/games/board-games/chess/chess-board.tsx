import type { DragEvent, KeyboardEvent } from "react";
import type { ChessAction, ChessColor, ChessPieceView, ChessSquare } from "./engine";
import type { ChessCopy } from "./copy";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const WHITE_RANKS = [8, 7, 6, 5, 4, 3, 2, 1] as const;
const BLACK_RANKS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const GLYPHS: Readonly<Record<ChessColor, Readonly<Record<"p" | "n" | "b" | "r" | "q" | "k", string>>>> = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
};

interface ChessBoardProps {
  readonly board: readonly (readonly (ChessPieceView | null)[])[];
  readonly orientation: ChessColor;
  readonly selectedSquare: ChessSquare | null;
  readonly legalMoves: readonly Extract<ChessAction, { type: "move" }>[];
  readonly lastMove: { readonly from: ChessSquare; readonly to: ChessSquare } | null;
  readonly checkSquare: ChessSquare | null;
  readonly focusedSquare: ChessSquare;
  readonly copy: ChessCopy;
  readonly onSquareClick: (square: ChessSquare) => void;
  readonly onDragMove: (from: ChessSquare, to: ChessSquare) => void;
  readonly onFocusSquare: (square: ChessSquare) => void;
}

export function ChessBoard({
  board,
  orientation,
  selectedSquare,
  legalMoves,
  lastMove,
  checkSquare,
  focusedSquare,
  copy,
  onSquareClick,
  onDragMove,
  onFocusSquare,
}: ChessBoardProps) {
  const files = orientation === "w" ? [...FILES] : [...FILES].reverse();
  const ranks = orientation === "w" ? [...WHITE_RANKS] : [...BLACK_RANKS];
  const rows = orientation === "w" ? board : [...board].reverse().map((row) => [...row].reverse());
  const legalTargets = new Set(legalMoves.map((move) => move.to));
  const occupied = new Map<string, ChessPieceView>();
  for (const row of board) {
    for (const piece of row) if (piece) occupied.set(piece.square, piece);
  }

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, square: ChessSquare) => {
    const rowIndex = ranks.indexOf(Number(square[1]) as (typeof ranks)[number]);
    const colIndex = files.indexOf(square[0] as (typeof files)[number]);
    let nextRow = rowIndex;
    let nextCol = colIndex;
    if (event.key === "ArrowUp") nextRow -= 1;
    else if (event.key === "ArrowDown") nextRow += 1;
    else if (event.key === "ArrowLeft") nextCol -= 1;
    else if (event.key === "ArrowRight") nextCol += 1;
    else return;
    event.preventDefault();
    if (nextRow < 0 || nextRow > 7 || nextCol < 0 || nextCol > 7) return;
    const nextSquare = (files[nextCol] + String(ranks[nextRow])) as ChessSquare;
    onFocusSquare(nextSquare);
    window.requestAnimationFrame(() => document.getElementById("chess-square-" + nextSquare)?.focus());
  };

  return (
    <div className="chess-board-frame">
      <div className="chess-board" role="grid" aria-label={copy.boardLabel} dir="ltr">
        {rows.map((row, rowIndex) => row.map((piece, colIndex) => {
          const square = (piece?.square ?? files[colIndex] + String(ranks[rowIndex])) as ChessSquare;
          const fileIndex = FILES.indexOf(square[0] as (typeof FILES)[number]);
          const rank = Number(square[1]);
          const isLight = (fileIndex + rank) % 2 === 0;
          const isSelected = selectedSquare === square;
          const isLegal = legalTargets.has(square);
          const isLastMove = lastMove?.from === square || lastMove?.to === square;
          const isChecked = checkSquare === square;
          const isCapture = isLegal && occupied.has(square);
          const label = [
            square,
            piece ? copy.pieceNames[piece.color][piece.type] : copy.emptySquare,
            isSelected ? copy.selectedSquare : "",
            isLegal ? copy.legalDestination : "",
            isLastMove ? copy.lastMove : "",
            isChecked ? copy.check : "",
          ].filter(Boolean).join(", ");
          return (
            <button
              className={[
                "chess-square",
                isLight ? "is-light" : "is-dark",
                isSelected ? "is-selected" : "",
                isLegal ? "is-legal" : "",
                isCapture ? "is-capture" : "",
                isLastMove ? "is-last-move" : "",
                isChecked ? "is-check" : "",
              ].filter(Boolean).join(" ")}
              id={"chess-square-" + square}
              key={square}
              type="button"
              role="gridcell"
              tabIndex={focusedSquare === square ? 0 : -1}
              aria-label={label}
              aria-selected={isSelected}
              draggable={Boolean(piece && legalMoves.some((move) => move.from === square))}
              onDragStart={(event: DragEvent<HTMLButtonElement>) => {
                if (!piece || !legalMoves.some((move) => move.from === square)) {
                  event.preventDefault();
                  return;
                }
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", square);
              }}
              onDragOver={(event) => {
                if (legalTargets.has(square)) {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                const from = event.dataTransfer.getData("text/plain");
                if (/^[a-h][1-8]$/.test(from)) onDragMove(from as ChessSquare, square);
              }}
              onFocus={() => onFocusSquare(square)}
              onClick={() => onSquareClick(square)}
              onKeyDown={(event) => moveFocus(event, square)}
            >
              {piece && <span className={"chess-piece chess-piece--" + piece.color} aria-hidden="true">{GLYPHS[piece.color][piece.type]}</span>}
              {isLegal && !piece && <span className="chess-legal-dot" aria-hidden="true" />}
              {isCapture && <span className="chess-capture-ring" aria-hidden="true" />}
              {colIndex === 0 && <span className="chess-rank-label" aria-hidden="true">{rank}</span>}
              {rowIndex === 7 && <span className="chess-file-label" aria-hidden="true">{square[0]}</span>}
            </button>
          );
        }))}
      </div>
    </div>
  );
}
