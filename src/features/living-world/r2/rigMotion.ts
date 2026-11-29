import type {AnimationAction} from 'three'

/** A stopped mixer clock cannot finish fades; settle the current pose before freezing it. */
export function finishPoseTransition(actions:Iterable<AnimationAction>,current:AnimationAction){
 for(const action of actions){action.stopFading();action.setEffectiveWeight(action===current?1:0)}
}

/** Optional ambient pose sampling; accumulate time so slower rigs keep the same pace. */
export function createRigMotionClock(){
 let pending=0
 return (dt:number,hz:number):number|null=>{
  if(!Number.isFinite(dt)||dt<=0)return null
  pending+=Math.min(dt,.1)
  if(Number.isFinite(hz)&&hz>0&&pending+1e-9<1/hz)return null
  const step=pending;pending=0;return step
 }
}
