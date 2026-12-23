export interface ChessCopy {
  readonly title: string;
  readonly description: string;
  readonly eyebrow: string;
  readonly back: string;
  readonly playerOne: string;
  readonly playerTwo: string;
  readonly playerName: string;
  readonly playersLabel: string;
  readonly white: string;
  readonly black: string;
  readonly startGame: string;
  readonly newGame: string;
  readonly rematch: string;
  readonly undo: string;
  readonly flipBoard: string;
  readonly currentTurn: string;
  readonly waiting: string;
  readonly boardLabel: string;
  readonly emptySquare: string;
  readonly token: string;
  readonly legalDestination: string;
  readonly selectedSquare: string;
  readonly lastMove: string;
  readonly check: string;
  readonly checkmate: string;
  readonly stalemate: string;
  readonly insufficientMaterial: string;
  readonly threefoldRepetition: string;
  readonly fiftyMoveRule: string;
  readonly fivefoldRepetition: string;
  readonly seventyFiveMoveRule: string;
  readonly drawClaim: string;
  readonly claimThreefold: string;
  readonly claimFiftyMove: string;
  readonly winner: string;
  readonly draw: string;
  readonly moveHistory: string;
  readonly noMoves: string;
  readonly moveNumber: string;
  readonly promotionTitle: string;
  readonly promotionDescription: string;
  readonly queen: string;
  readonly rook: string;
  readonly bishop: string;
  readonly knight: string;
  readonly exportPgn: string;
  readonly importPgn: string;
  readonly pgnInputPlaceholder: string;
  readonly pgnImportHint: string;
  readonly importFen: string;
  readonly fenInputPlaceholder: string;
  readonly fenImportHint: string;
  readonly invalidFen: string;
  readonly fenLoaded: string;
  readonly invalidPgn: string;
  readonly pgnLoaded: string;
  readonly importReplaces: string;
  readonly pgn: string;
  readonly fen: string;
  readonly copy: string;
  readonly theme: string;
  readonly boardTheme: string;
  readonly fieldTheme: string;
  readonly piecesTheme: string;
  readonly environmentTheme: string;
  readonly customColors: string;
  readonly boardColor: string;
  readonly fieldColor: string;
  readonly whitePieceColor: string;
  readonly blackPieceColor: string;
  readonly resetTheme: string;
  readonly storageWarning: string;
  readonly restoring: string;
  readonly persistenceWarning: string;
  readonly rulesTitle: string;
  readonly rulesText: string;
  readonly pieceNames: {
    readonly w: Readonly<Record<"p" | "n" | "b" | "r" | "q" | "k", string>>;
    readonly b: Readonly<Record<"p" | "n" | "b" | "r" | "q" | "k", string>>;
  };
}

export const chessCopy: Readonly<Record<"en" | "fa", ChessCopy>> = {
  en: {
    title: "Chess",
    description: "A timeless duel. Every square matters.",
    eyebrow: "ARAZ DUO / BOARD GAMES",
    back: "Board games",
    playerOne: "Player one · White",
    playerTwo: "Player two · Black",
    playerName: "Player name",
    playersLabel: "Chess players",
    white: "White",
    black: "Black",
    startGame: "Start game",
    newGame: "New game",
    rematch: "Play again",
    undo: "Undo move",
    flipBoard: "Flip board",
    currentTurn: "To move",
    waiting: "Ready when you are",
    boardLabel: "Chess board",
    emptySquare: "Empty square",
    token: "piece",
    legalDestination: "Legal destination",
    selectedSquare: "Selected square",
    lastMove: "Last move",
    check: "Check",
    checkmate: "Checkmate",
    stalemate: "Stalemate",
    insufficientMaterial: "Draw · Insufficient material",
    threefoldRepetition: "Threefold repetition",
    fiftyMoveRule: "Fifty-move rule",
    fivefoldRepetition: "Fivefold repetition",
    seventyFiveMoveRule: "Seventy-five-move rule",
    drawClaim: "Claim draw",
    claimThreefold: "Claim threefold repetition",
    claimFiftyMove: "Claim fifty-move rule",
    winner: "Winner",
    draw: "Draw",
    moveHistory: "Move history",
    noMoves: "Moves will appear here.",
    moveNumber: "Move",
    promotionTitle: "Promote your pawn",
    promotionDescription: "Choose the piece your pawn becomes.",
    queen: "Queen",
    rook: "Rook",
    bishop: "Bishop",
    knight: "Knight",
    exportPgn: "Game notation",
    importPgn: "Load PGN",
    pgnInputPlaceholder: "Paste a PGN game here…",
    pgnImportHint: "PGN imports preserve move history and custom starting positions.",
    importFen: "Load FEN",
    fenInputPlaceholder: "Paste a FEN position here…",
    fenImportHint: "FEN loads a single position; move history starts from that position.",
    invalidFen: "This FEN position is invalid.",
    fenLoaded: "FEN position loaded",
    invalidPgn: "This PGN is invalid or contains an illegal move.",
    pgnLoaded: "PGN loaded",
    importReplaces: "Loading this position replaces the current game.",
    pgn: "PGN",
    fen: "FEN position",
    copy: "Copy",
    theme: "Board style",
    boardTheme: "Board surface",
    fieldTheme: "Squares",
    piecesTheme: "Pieces",
    environmentTheme: "Environment",
    customColors: "Custom colors",
    boardColor: "Board frame",
    fieldColor: "Light squares",
    whitePieceColor: "White pieces",
    blackPieceColor: "Black pieces",
    resetTheme: "Reset theme",
    storageWarning: "Theme could not be saved on this device.",
    restoring: "Restoring your game…",
    persistenceWarning: "Your latest position could not be saved.",
    rulesTitle: "Quick rules",
    rulesText: "White moves first. Capture the opposing king by checkmating it. Castling, en passant and promotion follow standard chess rules. A player may claim a draw by threefold repetition or the fifty-move rule; stalemate and automatic draw conditions end the game immediately.",
    pieceNames: {
      w: { p: "White pawn", n: "White knight", b: "White bishop", r: "White rook", q: "White queen", k: "White king" },
      b: { p: "Black pawn", n: "Black knight", b: "Black bishop", r: "Black rook", q: "Black queen", k: "Black king" },
    },
  },
  fa: {
    title: "شطرنج",
    description: "دوئلی ماندگار؛ هر خانه اهمیت دارد.",
    eyebrow: "ARAZ DUO / BOARD GAMES",
    back: "بازی‌های تخته‌ای",
    playerOne: "بازیکن اول · سفید",
    playerTwo: "بازیکن دوم · سیاه",
    playerName: "نام بازیکن",
    playersLabel: "بازیکنان شطرنج",
    white: "سفید",
    black: "سیاه",
    startGame: "شروع بازی",
    newGame: "بازی جدید",
    rematch: "بازی دوباره",
    undo: "بازگردانی حرکت",
    flipBoard: "چرخاندن صفحه",
    currentTurn: "نوبت حرکت",
    waiting: "آماده شروع",
    boardLabel: "صفحه شطرنج",
    emptySquare: "خانه خالی",
    token: "مهره",
    legalDestination: "مقصد مجاز",
    selectedSquare: "خانه انتخاب‌شده",
    lastMove: "آخرین حرکت",
    check: "کیش",
    checkmate: "کیش و مات",
    stalemate: "پات",
    insufficientMaterial: "مساوی · مهره ناکافی",
    threefoldRepetition: "تکرار سه‌باره وضعیت",
    fiftyMoveRule: "قانون پنجاه حرکت",
    fivefoldRepetition: "تکرار پنج‌باره وضعیت",
    seventyFiveMoveRule: "قانون هفتاد و پنج حرکت",
    drawClaim: "درخواست مساوی",
    claimThreefold: "درخواست مساوی با تکرار سه‌باره",
    claimFiftyMove: "درخواست مساوی با قانون پنجاه حرکت",
    winner: "برنده",
    draw: "مساوی",
    moveHistory: "تاریخچه حرکات",
    noMoves: "حرکت‌ها اینجا نمایش داده می‌شوند.",
    moveNumber: "حرکت",
    promotionTitle: "ارتقای سرباز",
    promotionDescription: "مهره‌ای را که سرباز به آن تبدیل می‌شود انتخاب کن.",
    queen: "وزیر",
    rook: "رخ",
    bishop: "فیل",
    knight: "اسب",
    exportPgn: "ثبت حرکات",
    importPgn: "بارگذاری PGN",
    pgnInputPlaceholder: "متن PGN بازی را اینجا قرار بده…",
    pgnImportHint: "PGN تاریخچه حرکات و وضعیت شروع سفارشی را حفظ می‌کند.",
    importFen: "بارگذاری FEN",
    fenInputPlaceholder: "وضعیت FEN را اینجا قرار بده…",
    fenImportHint: "FEN فقط یک وضعیت صفحه را بارگذاری می‌کند و تاریخچه از همان‌جا آغاز می‌شود.",
    invalidFen: "وضعیت FEN نامعتبر است.",
    fenLoaded: "وضعیت FEN بارگذاری شد",
    invalidPgn: "این PGN نامعتبر است یا شامل حرکت غیرقانونی است.",
    pgnLoaded: "PGN بارگذاری شد",
    importReplaces: "بارگذاری این وضعیت، بازی فعلی را جایگزین می‌کند.",
    pgn: "PGN",
    fen: "وضعیت FEN",
    copy: "کپی",
    theme: "ظاهر صفحه",
    boardTheme: "سطح تخته",
    fieldTheme: "خانه‌ها",
    piecesTheme: "مهره‌ها",
    environmentTheme: "محیط",
    customColors: "رنگ‌های دلخواه",
    boardColor: "قاب تخته",
    fieldColor: "خانه‌های روشن",
    whitePieceColor: "مهره‌های سفید",
    blackPieceColor: "مهره‌های سیاه",
    resetTheme: "بازنشانی تم",
    storageWarning: "تم روی این دستگاه ذخیره نشد.",
    restoring: "در حال بازیابی بازی…",
    persistenceWarning: "آخرین وضعیت بازی ذخیره نشد.",
    rulesTitle: "قوانین سریع",
    rulesText: "سفید شروع می‌کند. هدف کیش و مات کردن شاه حریف است. قلعه رفتن، آن‌پاسان و ارتقای سرباز مطابق قوانین استاندارد شطرنج انجام می‌شوند. بازیکن می‌تواند مساوی با تکرار سه‌باره یا قانون پنجاه حرکت را درخواست کند؛ پات و وضعیت‌های مساوی خودکار بازی را تمام می‌کنند.",
    pieceNames: {
      w: { p: "سرباز سفید", n: "اسب سفید", b: "فیل سفید", r: "رخ سفید", q: "وزیر سفید", k: "شاه سفید" },
      b: { p: "سرباز سیاه", n: "اسب سیاه", b: "فیل سیاه", r: "رخ سیاه", q: "وزیر سیاه", k: "شاه سیاه" },
    },
  },
};
