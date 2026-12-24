import type { GameResult } from "../games/game-types";
export interface OnlineProfile { readonly id:string; readonly displayName:string; readonly createdAt:number; readonly mode:"demo"|"remote" }
export interface OnlineRoom { readonly code:string; readonly gameId:string; readonly hostId:string; readonly players:readonly {readonly id:string;readonly name:string}[]; readonly status:"waiting"|"ready"; readonly createdAt:number }
export interface CloudSaveRecord { readonly userId:string; readonly gameId:string; readonly revision:number; readonly updatedAt:number; readonly payload:unknown; readonly syncState:"pending"|"synced" }
export interface Tournament { readonly id:string; readonly title:string; readonly gameId:string; readonly status:"registration"|"in-progress"|"completed"; readonly participants:number; readonly capacity:number }
export interface LeaderboardEntry { readonly userId:string; readonly displayName:string; readonly rating:number; readonly wins:number }
export interface ThemeProduct { readonly id:string; readonly name:string; readonly description:string; readonly priceCredits:number; readonly unlocked:boolean }
export interface PlayerStats { readonly matchesPlayed:number; readonly wins:number; readonly losses:number; readonly winRate:number; readonly currentStreak:number; readonly bestStreak:number; readonly achievements:readonly string[] }
export interface OnlinePlatformPort {
 getProfile():OnlineProfile|null; signIn(displayName:string):OnlineProfile; signOut():void;
 createRoom(gameId:string):OnlineRoom; joinRoom(code:string):OnlineRoom; getRooms():readonly OnlineRoom[];
 saveSnapshot(gameId:string,payload:unknown):CloudSaveRecord; syncPendingSaves():number; getSaves():readonly CloudSaveRecord[];
 getTournaments():readonly Tournament[]; joinTournament(id:string):Tournament; getLeaderboard():readonly LeaderboardEntry[];
 getThemes():readonly ThemeProduct[]; unlockTheme(id:string):ThemeProduct; getCreditsBalance():number;
 recordMatch(result:GameResult):PlayerStats; getStats():PlayerStats;
}
export type OnlineDemoStorage=Pick<Storage,"getItem"|"setItem"|"removeItem">;
