export const groups=['Arms','Shoulders','Chest','Back','Legs']
export const seed=[]
const add=(k,d)=>seed.push([k,d])
const anatomy=[
'Biceps brachii|Front upper arm|Bends the elbow and turns the palm up;Brachialis|Deep front upper arm|Bends the elbow;Brachioradialis|Thumb side of forearm|Helps bend the elbow;Triceps brachii|Rear upper arm|Straightens the elbow;Forearm flexors|Palm side|Bend wrist or fingers;Forearm extensors|Back of forearm|Extend wrist or fingers',
'Anterior deltoid|Front shoulder|Raises the arm forward;Lateral deltoid|Outer shoulder|Raises the arm sideways;Posterior deltoid|Rear shoulder|Moves the arm backward;Rotator cuff|Around shoulder joint|Centers the upper arm in its socket;Serratus anterior|Side ribs|Moves the shoulder blade forward',
'Pectoralis major|Front chest|Draws the arm across the chest;Clavicular portion|Upper chest|Assists forward arm elevation;Sternal portion|Mid chest|Draws a raised arm downward;Pectoralis minor|Deep chest|Moves the shoulder blade forward and down',
'Latissimus dorsi|Sides of back|Draws upper arm down and back;Trapezius|Neck to mid back|Controls shoulder blade motion;Rhomboids|Between shoulder blades|Draw shoulder blades together;Erector spinae|Along spine|Straighten the trunk;Teres major|Rear armpit|Draws upper arm toward torso',
'Quadriceps|Front thigh|Straighten the knee;Rectus femoris|Front thigh|Extends knee and flexes hip;Vastus lateralis|Outer thigh|Straightens knee;Vastus medialis|Inner front thigh|Straightens knee;Vastus intermedius|Deep front thigh|Straightens knee;Hamstrings|Rear thigh|Bend knee;Biceps femoris|Outer rear thigh|Bends knee;Semitendinosus|Inner rear thigh|Bends knee and extends hip;Semimembranosus|Deep rear thigh|Bends knee and extends hip;Gluteal muscles|Rear hip|Move and stabilize hip;Adductors|Inner thigh|Draw leg inward;Abductors|Outer hip|Move leg outward;Gastrocnemius|Rear calf|Raises heel and bends knee;Soleus|Deep calf|Raises heel;Tibialis anterior|Front shin|Lifts forefoot']
groups.forEach((group,i)=>{
 for(const line of anatomy[i].split(';')){
 const [name,location,detail]=line.split('|')
 add('muscle',{group,name,location,detail})
 }
 add('coach',{name:group+' Coach',group,prompt:'Teach '+group+' movement with a focus on '+['elbow control','shoulder blade movement','pressing technique','pulling technique','knee and hip coordination'][i]+'. Use only reviewed content. Refer pain to a clinician.',keywords:['arm|bicep|tricep|curl|forearm','shoulder|deltoid|rotator','chest|pectoral|push-up','back|latissimus|row|trapezius','leg|squat|calf|quad|glute|hamstring'][i]})
})
for(const line of `0|Wall triceps press|Triceps brachii|Bodyweight|Isolation|Place palms on a wall at forehead level. Bend elbows slightly toward the wall. Straighten gently.|Letting hips sag
0|Hammer curl|Brachioradialis|Dumbbells|Isolation|Stand tall with thumbs forward. Bend elbows close to ribs. Lower slowly.|Swinging
0|Band curl|Biceps brachii|Band|Isolation|Stand on the middle of an intact band. With palms up curl hands toward shoulders. Lower with control.|Lifting elbows
1|Wall slide|Serratus anterior|Bodyweight|Compound|Face a wall with forearms touching it. Slide arms upward within comfort. Return slowly.|Arching the back
1|Lateral raise|Lateral deltoid|Dumbbells|Isolation|Hold light weights at your sides. Raise arms slightly forward of your sides up to shoulder level. Lower slowly.|Shrugging
1|Band pull-apart|Posterior deltoid|Band|Isolation|Hold an intact band in front of chest. Spread hands apart until arms reach your sides. Return slowly.|Snapping back
2|Wall push-up|Pectoralis major|Bodyweight|Compound|Place palms against wall slightly wider than shoulders. Bend elbows and lean in as one unit. Push away.|Leading with chin
2|Knee push-up|Pectoralis major|Bodyweight|Compound|Start on hands and knees with hips aligned with shoulders and knees. Lower chest between hands. Press up.|Dropping hips
2|Floor press|Pectoralis major|Dumbbells|Compound|Lie on back with knees bent and light weights over chest. Lower until upper arms rest gently on floor. Press upward.|Bouncing elbows
3|Prone W|Rhomboids|Bodyweight|Compound|Lie face down with forehead on a towel and arms in a W. Gently lift hands and elbows. Lower slowly.|Lifting chin
3|Bird dog|Erector spinae|Bodyweight|Compound|Begin on all fours. Reach opposite arm and leg out while keeping hips level. Reset and switch sides.|Twisting torso
3|Supported row|Latissimus dorsi|Dumbbells|Compound|Brace one hand on a stable bench. With back neutral draw a light weight toward hip. Lower and repeat both sides.|Rotating shoulders
4|Chair squat|Quadriceps|Bodyweight|Compound|Stand in front of a stable chair. Sit back until you gently touch the seat. Stand through both feet.|Dropping into seat
4|Glute bridge|Gluteal muscles|Bodyweight|Compound|Lie on back with knees bent and feet planted. Raise hips until aligned with knees and shoulders. Lower slowly.|Arching lower back
4|Calf raise|Gastrocnemius|Bodyweight|Isolation|Stand holding a stable support. Raise heels slowly. Lower gently.|Bouncing`.split('\n')){
const [i,name,muscle,equipment,type,detail,mistake]=line.split('|')
add('exercise',{name,group:groups[i],muscle,equipment,type,detail,mistake,difficulty:['Supported row','Knee push-up'].includes(name)?'Intermediate':'Beginner'})
}
add('article',{name:'Position statement on youth resistance training',author:'Lloyd et al. · British Journal of Sports Medicine · April 2014',type:'Consensus',detail:'Youth resistance training calls for age-appropriate instruction, qualified supervision and a focus on technique. This is expert consensus, not an individual prescription.',url:'https://doi.org/10.1136/bjsports-2013-092952'})
add('article',{name:'Resistance training prescription for muscle strength and hypertrophy in healthy adults',author:'Currier et al. · British Journal of Sports Medicine · September 2023',type:'Network meta-analysis',detail:'Across the adult trials, multiple training approaches improved strength and muscle size compared with no training. The rankings do not establish an ideal program for an individual or for adolescents.',url:'https://pubmed.ncbi.nlm.nih.gov/37414459/'})
for(const [name,kcal,protein,carbs,fat] of [['Banana, raw',89,1.09,22.84,0.33],['Apple with skin',52,0.26,13.81,0.17],['Oats, dry',379,13.15,67.7,6.52],['Milk, whole',61,3.15,4.8,3.25]])add('food',{name,kcal,protein,carbs,fat,source:'USDA FoodData Central · approximate per 100 g'})
add('recipe',{name:'Apple oat bowl',ingredients:'Oats, milk, apple',detail:'Cook oats with milk according to the package. Wash and dice the apple and scatter it over the warm oats. Contains dairy. Check oat labels for gluten.'})
add('trainer',{name:'MuscleNova trainer',detail:'Local inbox only. No trainer credentials have been provided.'})
