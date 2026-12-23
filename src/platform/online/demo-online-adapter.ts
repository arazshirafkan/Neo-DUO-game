import type { GameResult } from "../games/game-types";
import type { CloudSaveRecord, LeaderboardEntry, OnlineDemoStorage, OnlinePlatformPort, OnlineProfile, OnlineRoom, PlayerStats, ThemeProduct, Tournament } from "./contracts";
const KEY="araz-duo:online-demo:v1";
interface State { profile:OnlineProfile|null; rooms:OnlineRoom[]; saves:CloudSaveRecord[]; joined:string[]; unlocked:string[]; stats:PlayerStats; credits:number }
const emptyStats:PlayerStats={matchesPlayed:0,wins:0,losses:0,winRate:0,currentStreak:0,bestStreak:0,achievements:[]};
const tournaments:readonly Tournament[]=[
 {id:"weekly-chess",title:"Weekly Chess Open",gameId:"chess",status:"registration",participants:18,capacity:32},
 {id:"backgammon-cup",title:"Backgammon Cup",gameId:"backgammon",status:"registration",participants:27,capacity:64},
 {id:"ludo-sprint",title:"Ludo Sprint",gameId:"ludo",status:"in-progress",participants:12,capacity:16},
];
const catalog:readonly Omit<ThemeProduct,"unlocked">[]=[
 {id:"neon-duo",name:"Neon Duo",description:"Electric lime and magenta accents.",priceCredits:40},
 {id:"royal-night",name:"Royal Night",description:"Midnight surfaces with warm gold.",priceCredits:60},
 {id:"desert-arcade",name:"Desert Arcade",description:"Sandstone and turquoise contrast.",priceCredits:35},
];
const leaderboard:readonly LeaderboardEntry[]=[
 {userId:"demo-rin",displayName:"Rin",rating:1840,wins:42},
 {userId:"demo-noah",displayName:"Noah",rating:1765,wins:38},
 {userId:"demo-mika",displayName:"Mika",rating:1690,wins:31},
];
function isRecord(v:unknown):v is Record<string,unknown>{return typeof v==="object"&&v!==null&&!Array.isArray(v);}
function isProfile(v:unknown):v is OnlineProfile{return isRecord(v)&&typeof v["id"]==="string"&&typeof v["displayName"]==="string"&&typeof v["createdAt"]==="number"&&v["mode"]==="demo";}
function isRoom(v:unknown):v is OnlineRoom{return isRecord(v)&&typeof v["code"]==="string"&&/^[A-Z0-9]{6}$/.test(v["code"])&&typeof v["gameId"]==="string"&&typeof v["hostId"]==="string"&&typeof v["createdAt"]==="number"&&["waiting","ready"].includes(String(v["status"]))&&Array.isArray(v["players"])&&v["players"].length>=1&&v["players"].length<=2&&v["players"].every(p=>isRecord(p)&&typeof p["id"]==="string"&&typeof p["name"]==="string");}
function isSave(v:unknown):v is CloudSaveRecord{return isRecord(v)&&typeof v["userId"]==="string"&&typeof v["gameId"]==="string"&&Number.isSafeInteger(v["revision"])&&(v["revision"] as number)>0&&typeof v["updatedAt"]==="number"&&(v["syncState"]==="pending"||v["syncState"]==="synced")&&"payload" in v;}
function isStats(v:unknown):v is PlayerStats{return isRecord(v)&&["matchesPlayed","wins","losses","currentStreak","bestStreak"].every(k=>Number.isSafeInteger(v[k])&&(v[k] as number)>=0)&&typeof v["winRate"]==="number"&&v["winRate"]>=0&&v["winRate"]<=100&&Array.isArray(v["achievements"])&&v["achievements"].every(a=>typeof a==="string");}
function validState(v:unknown):v is State {if(!isRecord(v))return false;return (v["profile"]===null||isProfile(v["profile"]))&&Array.isArray(v["rooms"])&&v["rooms"].every(isRoom)&&Array.isArray(v["saves"])&&v["saves"].every(isSave)&&Array.isArray(v["joined"])&&v["joined"].every(x=>typeof x==="string")&&Array.isArray(v["unlocked"])&&v["unlocked"].every(x=>typeof x==="string")&&isStats(v["stats"])&&typeof v["credits"]==="number"&&Number.isFinite(v["credits"])&&v["credits"]>=0;}
function makeId(){return typeof crypto!=="undefined"&&"randomUUID"in crypto?crypto.randomUUID():"demo-"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
export class DemoOnlineAdapter implements OnlinePlatformPort {
 private state:State;
 constructor(private readonly storage:OnlineDemoStorage,private readonly now:()=>number=Date.now){this.state=this.read();}
 getProfile(){return this.state.profile;}
 signIn(displayName:string){const name=displayName.trim().replace(/\s+/g," ").slice(0,24);if(name.length<2)throw new TypeError("Display name must contain at least two characters.");const p:OnlineProfile={id:"demo-"+makeId(),displayName:name,createdAt:this.now(),mode:"demo"};this.state={profile:p,rooms:[],saves:[],joined:[],unlocked:[],stats:emptyStats,credits:100};this.save();return p;}
 signOut(){this.state.profile=null;this.save();}
 createRoom(gameId:string){const p=this.requireProfile();if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId))throw new TypeError("Invalid game id.");const code=makeId().replace(/[^a-z0-9]/gi,"").slice(0,6).toUpperCase().padEnd(6,"X");const room:OnlineRoom={code,gameId,hostId:p.id,players:[{id:p.id,name:p.displayName}],status:"waiting",createdAt:this.now()};this.state.rooms=[room,...this.state.rooms].slice(0,20);this.save();return room;}
 joinRoom(code:string){const p=this.requireProfile();const i=this.state.rooms.findIndex(r=>r.code===code.trim().toUpperCase());if(i<0)throw new Error("This demo room was not found in this browser profile.");const r=this.state.rooms[i]!;if(r.players.length>=2)throw new Error("This room is full.");const alreadyInRoom=r.players.some(x=>x.id===p.id);const guest=alreadyInRoom?{id:"demo-guest-"+makeId(),name:"Guest player"}:{id:p.id,name:p.displayName};const next:OnlineRoom={...r,players:[...r.players,guest],status:"ready"};this.state.rooms[i]=next;this.save();return next;}
 getRooms(){return this.state.rooms;}
 saveSnapshot(gameId:string,payload:unknown){const p=this.requireProfile();if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId))throw new TypeError("Invalid game id.");const old=this.state.saves.find(s=>s.userId===p.id&&s.gameId===gameId);const row:CloudSaveRecord={userId:p.id,gameId,revision:(old?.revision??0)+1,updatedAt:this.now(),payload,syncState:"pending"};this.state.saves=[row,...this.state.saves.filter(s=>s.userId!==p.id||s.gameId!==gameId)];this.save();return row;}
 syncPendingSaves(){this.requireProfile();let count=0;this.state.saves=this.state.saves.map(s=>{if(s.userId!==this.state.profile!.id||s.syncState==="synced")return s;count++;return {...s,syncState:"synced"};});this.save();return count;}
 getSaves(){return this.state.saves.filter(s=>s.userId===this.state.profile?.id);}
 getTournaments(){return tournaments.map(t=>({...t,participants:Math.min(t.capacity,t.participants+(this.state.joined.includes(t.id)?1:0))}));}
 joinTournament(id:string){this.requireProfile();const t=tournaments.find(x=>x.id===id);if(!t||t.status!=="registration")throw new Error("Tournament registration is unavailable.");if(!this.state.joined.includes(id)){if(t.participants>=t.capacity)throw new Error("Tournament is full.");this.state.joined.push(id);this.save();}return this.getTournaments().find(x=>x.id===id)!;}
 getLeaderboard(){const p=this.state.profile;const local=p?[{userId:p.id,displayName:p.displayName,rating:1200+this.state.stats.wins*18,wins:this.state.stats.wins}]:[];return [...leaderboard,...local].sort((a,b)=>b.rating-a.rating).slice(0,10);}
 getThemes(){return catalog.map(t=>({...t,unlocked:this.state.unlocked.includes(t.id)}));}
 unlockTheme(id:string){this.requireProfile();const t=catalog.find(x=>x.id===id);if(!t)throw new Error("Theme not found.");if(!this.state.unlocked.includes(id)){if(this.state.credits<t.priceCredits)throw new Error("Not enough demo credits.");this.state.credits-=t.priceCredits;this.state.unlocked.push(id);this.save();}return {...t,unlocked:true};}
 getCreditsBalance(){return this.state.credits;}
 recordMatch(result:GameResult){const p=this.requireProfile();const won=result.type==="win"&&result.winnerId===p.id;const streak=won?this.state.stats.currentStreak+1:0;const matches=this.state.stats.matchesPlayed+1;const wins=this.state.stats.wins+(won?1:0);const losses=this.state.stats.losses+(result.type==="draw"?0:won?0:1);const awards=new Set(this.state.stats.achievements);if(matches>=1)awards.add("first-match");if(wins>=5)awards.add("five-wins");if(streak>=3)awards.add("three-win-streak");this.state.stats={matchesPlayed:matches,wins,losses,winRate:Math.round(wins/matches*100),currentStreak:streak,bestStreak:Math.max(this.state.stats.bestStreak,streak),achievements:[...awards]};this.state.credits+=won?10:2;this.save();return this.state.stats;}
 getStats(){return this.state.stats;}
 private requireProfile(){if(!this.state.profile)throw new Error("Sign in to the local demo profile first.");return this.state.profile;}
 private read():State{try{const raw=this.storage.getItem(KEY);if(!raw)return this.defaults();const value:unknown=JSON.parse(raw);return validState(value)?value:this.defaults();}catch{return this.defaults();}}
 private defaults():State{return {profile:null,rooms:[],saves:[],joined:[],unlocked:[],stats:emptyStats,credits:100};}
 private save(){this.storage.setItem(KEY,JSON.stringify(this.state));}
}
