import a22 from './a22.json' with {type:'json'};
import { rotate, type Q, type V } from './math.js';
import type { TerrainProvider } from '../world/terrain.js';
// Wheel centres and radii in the same local coordinates as the visual proxy.
export const gear = [
    { center: [-.88, -.80, -.7] as V, radius: .45, halfWidth: .16 },
    { center: [.88, -.80, -.7] as V, radius: .45, halfWidth: .16 },
    { center: [0, -.55, 3.15] as V, radius: .20, halfWidth: .065 },
];
export const noseGear = [-1,1,0].map(side=>({
    center:[side*a22.track/2,(side?a22.radius:a22.noseRadius)-a22.hubHeight,side ? .034 : .034-a22.wheelbase] as V,
    radius:side?a22.radius:a22.noseRadius, halfWidth:side?.0715:.053
}));
// Tail-low resting attitude on level ground; wheel geometry is the source of truth.
export const restingPitch = Math.atan2(.50, 3.85);
export function supportHeight(terrain: TerrainProvider, position: V, orientation: Q, clearance = 1.25, wheels = gear) {
    const scale = clearance / 1.25;
    const axle = rotate(orientation, [1, 0, 0]);
    let height = -Infinity, water = false;
    for (const wheel of wheels) {
        const offset = rotate(orientation, wheel.center);
        const x = position[0] + offset[0], z = position[2] + offset[2];
        const surface = terrain.surface(x, z);
        // Vertical extent of a rotated cylinder, including its half width.
        const extent = scale * (wheel.radius * Math.sqrt(Math.max(0, 1 - axle[1] ** 2)) + wheel.halfWidth * Math.abs(axle[1]));
        const ground = Math.max(terrain.height(x,z), surface === 'water' ? terrain.lakeLevel : -Infinity) + (surface === 'runway' ? terrain.runway.offset ?? .04 : 0);
        const support = ground - offset[1] + extent;
        if (support > height + 1e-6) { height = support; water = surface === 'water'; }
        else if (Math.abs(support-height) <= 1e-6 && surface === 'water') water = true;
    }
    return {height, water};
}
