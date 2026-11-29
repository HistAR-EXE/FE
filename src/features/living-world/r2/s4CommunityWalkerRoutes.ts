export type WalkerState = { reduced: boolean; alert: boolean; hidden?: boolean }
type WalkerIndex = 0 | 1
const routes = [
 { z: 6.6, radius: 2.4, phase: 0.16 },
 { z: 7.35, radius: 2.3, phase: 0.64 },
] as const
const ease = (u: number) => u * u * (3 - 2 * u)

export function advanceCommunityWalkerTime(time: number, dt: number, state: WalkerState) {
 if (state.reduced || state.alert || state.hidden || !Number.isFinite(dt) || dt <= 0) return time
 return time + Math.min(dt, 0.1)
}

/** Carry along a clear lane, stop, turn in place, then walk back facing the new direction. */
export function sampleCommunityWalkerRoute(index: WalkerIndex, loops: number) {
 const {z, radius, phase} = routes[index]
 const cycle = loops + phase, p = cycle - Math.floor(cycle)
 if (p < 0.4) return {x: -radius + 2 * radius * ease(p / 0.4), z, yaw: Math.PI / 2, moving: true}
 if (p < 0.5) return {x: radius, z, yaw: Math.PI / 2 + Math.PI * ease((p - 0.4) / 0.1), moving: false}
 if (p < 0.9) return {x: radius - 2 * radius * ease((p - 0.5) / 0.4), z, yaw: Math.PI * 1.5, moving: true}
 return {x: -radius, z, yaw: Math.PI * 1.5 + Math.PI * ease((p - 0.9) / 0.1), moving: false}
}
