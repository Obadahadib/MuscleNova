// Each added movement needs a single published primary target. Never infer
// relationships for an existing row just because its title matches a new one.
const additions = [
  ['Seated alternating curl','Biceps brachii','Brachialis','Dumbbells','Elbow flexion','Sit upright with palms forward. Bend one elbow without shifting it. Lower and alternate.','Rocking backward'],
  ['Reverse curl','Brachialis','Brachioradialis','Dumbbells','Elbow flexion','Stand with light weights and palms toward thighs. Bend the elbows with wrists straight. Lower slowly.','Bending wrists'],
  ['Cable pushdown','Triceps brachii','','Machine','Elbow extension','Stand at an adjusted high cable with elbows by ribs. Press the handle down. Return without lifting elbows.','Using body momentum'],
  ['Seated hammer curl','Brachioradialis','Brachialis|Biceps brachii','Dumbbells','Elbow flexion','Sit tall with thumbs up and arms at your sides. Bring the weights toward the shoulders. Lower with control.','Rolling shoulders forward'],
  ['Cable curl','Biceps brachii','Brachialis','Machine','Elbow flexion','Face a low pulley with a light setting and palms up. Bend elbows with upper arms still. Slowly return.','Leaning away'],
  ['Seated lateral raise','Lateral deltoid','Supraspinatus','Dumbbells','Arm elevation','Sit upright with arms by your sides. Lift light weights out and slightly forward to a comfortable height. Lower gently.','Shrugging'],
  ['Rear fly machine','Posterior deltoid','Rhomboids|Trapezius','Machine','Horizontal abduction','Face the chest pad with handles at shoulder height. Move arms apart with soft elbows. Slowly bring hands forward.','Pushing the head forward'],
  ['Side-lying external rotation','Infraspinatus','Teres minor','Bodyweight','External rotation','Lie on your side with the top elbow bent against ribs. Turn that forearm upward within a comfortable range. Lower and switch sides.','Twisting the torso'],
  ['Quadruped shoulder reach','Serratus anterior','Trapezius','Bodyweight','Scapular protraction','Start on hands and knees with straight arms. Push the floor away to spread shoulder blades. Return to neutral.','Bending elbows'],
  ['Seated shoulder press','Anterior deltoid','Triceps brachii|Lateral deltoid','Machine','Vertical push','Adjust the seat so handles start near shoulder level. Press upward within a comfortable range. Lower slowly.','Arching the back',true],
  ['Floor push-up','Pectoralis major','Triceps brachii|Anterior deltoid','Bodyweight','Horizontal push','Start in a high plank with hands just wider than shoulders. Bend elbows to lower as one unit. Press away evenly.','Dropping the hips',true],
  ['Single-arm floor press','Pectoralis major','Triceps brachii|Anterior deltoid','Dumbbells','Horizontal push','Lie on your back with knees bent and a light weight above one shoulder. Lower until upper arm touches the floor. Press back up and switch sides.','Rotating the torso',true],
  ['Low incline machine press','Clavicular portion','Anterior deltoid|Triceps brachii','Machine','Incline push','Adjust the seat with handles near the upper chest. Press forward along the guided path. Return slowly.','Lifting shoulders toward ears',true],
  ['Standing cable fly','Pectoralis major','Anterior deltoid','Machine','Horizontal adduction','Use light cables at mid chest height and a staggered stance. Sweep hands together with soft elbows. Return until arms align with torso.','Reaching too far behind'],
  ['Chest-supported dumbbell row','Latissimus dorsi','Rhomboids|Biceps brachii','Dumbbells','Horizontal pull','Rest your chest against a stable incline bench with feet planted. Draw elbows toward the hips. Lower gently.','Lifting the chest away',true],
  ['Prone T raise','Trapezius','Rhomboids|Posterior deltoid','Bodyweight','Scapular retraction','Lie face down with forehead on a towel and arms out in a T. Lift arms slightly with thumbs up. Lower slowly.','Lifting the head'],
  ['Quadruped leg reach','Erector spinae','Gluteus maximus','Bodyweight','Trunk stability','Start on hands and knees. Reach one leg behind you with hips level. Reset and change sides.','Arching the back',true],
  ['Straight-arm cable pulldown','Latissimus dorsi','Teres major','Machine','Shoulder extension','Face a high pulley with arms reaching forward. Draw a light handle toward thighs keeping elbows soft. Return slowly.','Turning the motion into an elbow press'],
  ['Low step-up','Quadriceps','Gluteus maximus|Hamstrings','Bodyweight','Knee bend','Face a low stable step beside a rail. Plant one foot fully and rise onto the step. Step down with control and alternate.','Pushing off the trailing foot',true],
  ['Supported reverse lunge','Gluteus maximus','Quadriceps|Hamstrings','Bodyweight','Hip extension','Stand beside a secure rail. Step one foot back and bend both knees slightly. Return through the front foot and switch.','Front knee drifting inward',true],
  ['Seated leg curl','Hamstrings','Gastrocnemius','Machine','Knee flexion','Align knees with the pivot and adjust the pads. Draw heels under the seat. Return with control.','Lifting hips'],
  ['Side-lying hip lift','Gluteus medius','Gluteus minimus','Bodyweight','Hip abduction','Lie on your side with bottom knee bent. Raise the straight top leg slightly without rolling. Lower and switch sides.','Turning toes toward ceiling']
]
export function expand({all,run,decode},extras){
  const rows=all('SELECT * FROM catalog').map(decode)
  const find=(kind,name)=>rows.filter(r=>r.kind===kind && r.data.name?.trim().toLowerCase()===name.toLowerCase())
  const target=name=>{
    const candidates=find('muscle',name)
    if(candidates.length===1 && candidates[0].published)return candidates[0]
  }
  function insert(kind,data){
    return run('INSERT INTO catalog(kind,data) VALUES(?,?)',kind,JSON.stringify(data)).lastInsertRowid
  }
  for(const [name,muscle,helpers,equipment,pattern,detail,mistake,compound] of additions){
    const first=target(muscle)
    if(!first || find('exercise',name).length) continue
    const id=insert('exercise',{name,group:first.data.group,muscle,equipment,pattern,detail,mistake,
      type:compound?'Compound':'Isolation',goal:equipment==='Bodyweight'?'Control':'Technique',
      difficulty:equipment==='Machine'||compound?'Intermediate':'Beginner'})
    run('INSERT INTO exercise_targets VALUES(?,?,?)',id,first.id,'primary')
    for(const helper of helpers.split('|').filter(Boolean)){
      const second=target(helper)
      if(second)run('INSERT INTO exercise_targets VALUES(?,?,?)',id,second.id,'secondary')
    }
  }
  for(const [kind,data] of extras)if(!find(kind,data.name).length)insert(kind,data)
}
