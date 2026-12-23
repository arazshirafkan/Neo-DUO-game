import {describe,expect,it} from "vitest";
import {DemoOnlineAdapter} from "./demo-online-adapter";
class MemoryStorage{private values=new Map<string,string>();getItem(k:string){return this.values.get(k)??null;}setItem(k:string,v:string){this.values.set(k,v);}removeItem(k:string){this.values.delete(k);}}
describe("DemoOnlineAdapter",()=>{
 it("persists a clearly marked local demo profile",()=>{const s=new MemoryStorage();const a=new DemoOnlineAdapter(s);const p=a.signIn("Araz");expect(p.mode).toBe("demo");expect(new DemoOnlineAdapter(s).getProfile()).toEqual(p);});
 it("validates names and creates browser-local rooms",()=>{const a=new DemoOnlineAdapter(new MemoryStorage());expect(()=>a.signIn(" ")).toThrow();a.signIn("Player One");const room=a.createRoom("chess");expect(room.status).toBe("waiting");expect(a.joinRoom(room.code)).toMatchObject({status:"ready",players:[{name:"Player One"},{name:"Guest player"}]});expect(()=>a.createRoom("../admin")).toThrow();});
 it("versions saves and only marks the local queue synced",()=>{const a=new DemoOnlineAdapter(new MemoryStorage());a.signIn("Player");expect(a.saveSnapshot("chess",{ply:1}).revision).toBe(1);expect(a.saveSnapshot("chess",{ply:2}).revision).toBe(2);expect(a.syncPendingSaves()).toBe(1);expect(a.getSaves()[0]?.syncState).toBe("synced");});
 it("handles tournament registration and idempotent theme unlocks",()=>{const a=new DemoOnlineAdapter(new MemoryStorage());a.signIn("Player");expect(a.joinTournament("weekly-chess").participants).toBe(19);a.unlockTheme("neon-duo");a.unlockTheme("neon-duo");expect(a.getCreditsBalance()).toBe(60);});
 it("tracks deterministic match stats and achievements",()=>{const a=new DemoOnlineAdapter(new MemoryStorage());const p=a.signIn("Player");expect(a.recordMatch({type:"win",winnerId:p.id}).achievements).toContain("first-match");});
});
