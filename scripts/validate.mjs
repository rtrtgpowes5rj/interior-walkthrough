import assert from 'node:assert/strict';
import { isBlocked, moveWithCollisions, validatePlan, WALL_RECTS, OBSTACLE_RECTS } from '../src/navigation.js';
import { DOORS, HALL_PASSAGE, PLAN, ROOMS } from '../src/plan.js';

const report=validatePlan();
const {fromX,toX,north,south}=HALL_PASSAGE;
const clearance=rect=>Math.min(toX,rect.maxX)>Math.max(fromX,rect.minX)+1e-8
  &&Math.min(south,rect.maxZ)>Math.max(north,rect.minZ)+1e-8;
assert(south-north>=1.10-1e-8,'The main passage must have at least 1.10 m clear width');
assert(![...WALL_RECTS,...OBSTACLE_RECTS].some(clearance),'No wall or furniture may project into the clear passage');
assert.deepEqual(DOORS.filter(door=>door.room==='wardrobe2').map(door=>door.id),['wardrobe2in']);
assert(isBlocked(5.55,north-PLAN.wall/2,.01,false),'The former corridor-to-wardrobe doorway is a solid wall');
const position={x:2.39,z:(north+south)/2};
moveWithCollisions(position,5.25,0);
assert(position.x>7.60,'The hallway must connect directly to the living area');
const bedroom={x:3.73,z:(north+south)/2};
moveWithCollisions(bedroom,0,3.46-bedroom.z);
assert(bedroom.z<3.50,'The bedroom is entered directly from the corridor');
moveWithCollisions(bedroom,1.15,0);
assert(bedroom.x>4.80,'The wardrobe is entered from inside the bedroom');
const trace={
  source:PLAN.sourceSize,
  declaredTotal:`${PLAN.totalArea.toFixed(2)} m²`,
  model:`${PLAN.width.toFixed(2)} × ${PLAN.depth.toFixed(2)} m`,
  corridorClear:`${(south-north).toFixed(2)} m`,
  rooms:ROOMS.map(room=>({id:room.id,area:room.areaM2,walk:[room.walk.x,room.walk.z]})),
};
console.log(JSON.stringify({...report,trace},null,2));
if(!report.ok)process.exitCode=1;
