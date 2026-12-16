// Coaching examples are optional. A catalog editor can replace either cue.
// Unknown movement patterns get no automatic advice.
const cues={}
function pair(patterns,easier,progression){
  for(const name of patterns.split('|'))cues[name]=[easier,progression]
}
pair('Elbow flexion','Practice the bend one arm at a time without resistance.','Pause halfway through the return without moving the upper arm.')
pair('Elbow extension','Practice straightening the elbow without resistance.','Keep the upper arm still during a slower return.')
pair('Wrist extension|Wrist flexion','Rest the forearm on a support and move the empty hand.','Add a brief pause before returning the hand to neutral.')
pair('Arm elevation|Upward rotation','Practice a smaller lift with empty hands.','Pause at a comfortable height before lowering slowly.')
pair('External rotation|Internal rotation','Practice the direction without resistance, with the elbow supported.','Keep a small towel in place between the elbow and ribs throughout.')
pair('Horizontal abduction|Horizontal adduction','Rehearse the arm path without equipment.','Slow the return while keeping the shoulders relaxed.')
pair('Horizontal push|Incline push','Try an upright wall press with feet close to the wall.','Use a controlled pause before pressing back, without bouncing.')
pair('Vertical push','Rehearse the reach while seated without resistance.','Pause during the return and check that the trunk stays still.')
pair('Horizontal pull','Rehearse the elbow path seated without resistance.','Pause with the elbows close to the torso before reaching forward again.')
pair('Vertical pull|Shoulder extension','Use an unloaded reach through a comfortable arc.','Return slowly without letting the rib cage lift.')
pair('Scapular elevation|Scapular protraction|Scapular retraction','Practice a small shoulder blade motion with the arms supported.','Hold briefly before returning to neutral without moving the neck.')
pair('Trunk stability','Try a small weight shift on hands and knees with all four contacts down.','Pause in the extended position while breathing normally.')
pair('Hip hinge','Use a small hip shift toward a nearby wall.','Pause at the hinge and return without changing back position.')
pair('Knee bend','Use a high stable chair with hand support for sit-to-stand practice.','Add a slow lowering phase while maintaining steady foot contact.')
pair('Hip extension','Practice a short bridge with both feet planted.','Pause at the top without letting the lower back arch.')
pair('Hip adduction|Hip abduction','Use a short, supported leg movement.','Pause briefly with the hips level before returning.')
pair('Heel lift|Ankle dorsiflexion','Practice seated with both feet moving together.','Pause before lowering and avoid rocking the torso.')
pair('Knee flexion','Practice a small bend with no added resistance and stable support.','Pause before straightening the knee slowly.')
export function variations(x){
  const pair=Object.hasOwn(cues,x.pattern)?cues[x.pattern]:[]
  return [x.easier||pair[0],x.progression||pair[1]]
}
