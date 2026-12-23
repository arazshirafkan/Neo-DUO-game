import { GameRecordRepository } from "./game-record-repository";
import { GameSessionRepository } from "./game-session-repository";
import { IndexedDBStorageAdapter } from "./storage-adapter";
import { VersionedJsonStore } from "./versioned-json-store";

const storage = new IndexedDBStorageAdapter();
const store = new VersionedJsonStore(storage);

export const gameSessionRepository = new GameSessionRepository(store);
export const gameRecordRepository = new GameRecordRepository(store);
export { storage as indexedDbStorage };
