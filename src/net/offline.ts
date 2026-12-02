import { GREETING_COUNT, JACKET_VARIANTS, type PeerState, type ServerMessage, type Vec3 } from './protocol';
import type { OnlineEvents } from './online';

/** Offline single-player mode (fork addition). No server: a few simulated
 * travelers wander the planet and answer greetings, and the title planet is
 * wrapped in simulated threads plus the player's own saved walks.
 * Everything here is simulated and never presented as real players. */

const NPC_COUNT = 3;
const SURFACE = 14.05;
const THREAD_RADIUS = 14.35;
const SAVED_KEY = 'yarn:offline:threads:v1';
const MAX_SAVED = 24;

export function isOffline(): boolean {
  const params = new URLSearchParams(location.search);
  if (params.get('online')) return false;
  return import.meta.env.VITE_ONLINE !== '1';
}

/** Small deterministic PRNG so the simulated threads look the same every visit. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

type V = [number, number, number];
const len = (a: V) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tangentOf = (n: V, f: V): V => { const d = dot(n, f); return norm([f[0] - n[0] * d, f[1] - n[1] * d, f[2] - n[2] * d]); };

/** Walk one step of `step` arc length along the sphere, turning by `turn` radians. */
function advance(n: V, f: V, step: number, turn: number): [V, V] {
  const side = cross(n, f);
  const heading = norm([f[0] * Math.cos(turn) + side[0] * Math.sin(turn), f[1] * Math.cos(turn) + side[1] * Math.sin(turn), f[2] * Math.cos(turn) + side[2] * Math.sin(turn)]);
  const a = step / SURFACE;
  const nn = norm([n[0] * Math.cos(a) + heading[0] * Math.sin(a), n[1] * Math.cos(a) + heading[1] * Math.sin(a), n[2] * Math.cos(a) + heading[2] * Math.sin(a)]);
  return [nn, tangentOf(nn, [heading[0] * Math.cos(a) - n[0] * Math.sin(a), heading[1] * Math.cos(a) - n[1] * Math.sin(a), heading[2] * Math.cos(a) - n[2] * Math.sin(a)])];
}

const scale = (n: V, r: number): Vec3 => [n[0] * r, n[1] * r, n[2] * r];

interface Npc { id: string; variant: number; n: V; f: V; moving: number; pause: number; turn: number; retarget: number; sent: number }

export class OfflineOnline {
  connected = true;
  private npcs: Npc[] = [];
  private begun = false;
  private stopped = true;
  private random = rng(20261202);
  private timers: number[] = [];
  private last = 0;
  private playerN: V = [0, 1, 0];

  constructor(private readonly events: OnlineEvents) {}

  start(): void { this.stopped = false; }
  stop(): void { this.stopped = true; for (const t of this.timers) clearTimeout(t); this.timers = []; }

  private spawn(player: V): void {
    this.begun = true;
    const peers: PeerState[] = [];
    for (let i = 0; i < NPC_COUNT; i++) {
      const angle = 0.28 + i * 0.22;
      const tilt = (this.random() * 2 - 1) * 1.4 + i * 2.1;
      const axis = tangentOf(player, [Math.cos(tilt), 0.3, Math.sin(tilt)]);
      const [n, f] = advance(player, axis, angle * SURFACE, 0);
      const npc: Npc = { id: `offline-${i}`, variant: (i * 2 + 1) % JACKET_VARIANTS, n, f, moving: 0, pause: this.random() * 3, turn: 0, retarget: 0, sent: 0 };
      this.npcs.push(npc);
      peers.push([npc.id, npc.variant, scale(n, SURFACE), f, 0]);
    }
    this.events.welcome('offline-self', 0, peers);
  }

  /** Called every frame by the game; steps the simulated travelers. */
  pose(time: number, p: Vec3, _f: Vec3, _moving: number): void {
    if (this.stopped) return;
    const player = norm(p);
    this.playerN = player;
    if (!this.begun) { this.spawn(player); this.last = time; return; }
    const dt = Math.min(0.1, Math.max(0, time - this.last));
    this.last = time;
    for (const npc of this.npcs) {
      npc.retarget -= dt; npc.pause -= dt;
      if (npc.retarget <= 0) {
        npc.retarget = 1.5 + this.random() * 3;
        npc.turn = (this.random() * 2 - 1) * 1.2;
        if (this.random() < 0.25) npc.pause = 1 + this.random() * 3;
      }
      // Stay within walking distance of the player so travelers are easy to meet.
      const far = Math.acos(Math.min(1, dot(npc.n, player)));
      let turn = npc.turn;
      if (far > 0.9) { const toward = tangentOf(npc.n, [player[0] - npc.n[0], player[1] - npc.n[1], player[2] - npc.n[2]]); turn = Math.sign(dot(cross(npc.n, npc.f), toward)) * 0.9; }
      const walking = npc.pause <= 0;
      npc.moving += ((walking ? 1 : 0) - npc.moving) * Math.min(1, dt * 4);
      if (walking) [npc.n, npc.f] = advance(npc.n, npc.f, 2.4 * dt, turn * dt);
      if (time - npc.sent >= (walking ? 0.2 : 1)) { npc.sent = time; this.events.move(npc.id, scale(npc.n, SURFACE), npc.f, Math.round(npc.moving * 100) / 100); }
    }
  }

  greet(_greeting: number): void {
    if (this.stopped || !this.npcs.length) return;
    // The closest traveler answers after a short pause.
    const near = [...this.npcs].sort((a, b) => dot(b.n, this.playerN) - dot(a.n, this.playerN))[0];
    const reply = Math.floor(this.random() * GREETING_COUNT);
    this.timers.push(window.setTimeout(() => { if (!this.stopped) this.events.greet(near.id, reply); }, 900 + this.random() * 900));
  }
}

/** Simulated threads for the night title screen: wandering routes on a fixed seed. */
function simulatedThreads(): { c: number; p: Float32Array }[] {
  const random = rng(77);
  const out: { c: number; p: Float32Array }[] = [];
  for (let i = 0; i < 18; i++) {
    let n = norm([random() * 2 - 1, random() * 2 - 1, random() * 2 - 1]);
    let f = tangentOf(n, [random() - .5, random() - .5, random() - .5]);
    const count = 140 + Math.floor(random() * 80);
    const pts = new Float32Array(count * 3);
    let turn = 0;
    for (let k = 0; k < count; k++) {
      const r = THREAD_RADIUS + Math.sin(k * 0.21 + i) * 0.1;
      pts[k * 3] = n[0] * r; pts[k * 3 + 1] = n[1] * r; pts[k * 3 + 2] = n[2] * r;
      if (k % 12 === 0) turn = (random() * 2 - 1) * 0.35;
      [n, f] = advance(n, f, 1.1, turn);
    }
    out.push({ c: i % 6, p: pts });
  }
  return out;
}

function savedThreads(): { c: number; p: number[] }[] {
  try {
    const value = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]') as unknown;
    return Array.isArray(value) ? value.filter(t => t && Array.isArray(t.p) && t.p.length >= 36).slice(-MAX_SAVED) : [];
  } catch { return []; }
}

export async function fetchOfflineThreads(): Promise<{ total: number; threads: { c: number; p: Float32Array }[] }> {
  const mine = savedThreads().map(t => ({ c: t.c, p: Float32Array.from(t.p) }));
  const threads = [...mine.reverse(), ...simulatedThreads()];
  return { total: threads.length, threads };
}

/** Keeps the player's own walks in this browser and returns the new total. */
export function saveOfflineWalk(upload: { c: number; p: number[] }): number {
  const step = Math.max(1, Math.ceil(upload.p.length / 3 / 200));
  const p: number[] = [];
  for (let i = 0; i < upload.p.length; i += 3 * step) p.push(Math.round(upload.p[i] * 100) / 100, Math.round(upload.p[i + 1] * 100) / 100, Math.round(upload.p[i + 2] * 100) / 100);
  const all = [...savedThreads(), { c: upload.c, p }].slice(-MAX_SAVED);
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(all)); } catch { /* storage unavailable */ }
  return all.length + 18;
}

export type { ServerMessage };
