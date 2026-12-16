// Reviewed as software fixtures, not individual exercise prescriptions.
// Supporting muscles and anatomical context are separate relationships.
export const movements = []
function entry(name, muscle, pattern, goal, support, related, extra) {
  const split = value => value ? value.split('|') : []
  const data = { name, muscle, pattern, goal }
  if (extra) {
    const [equipment, type, detail, mistake, difficulty = 'Beginner'] = extra
    Object.assign(data, {equipment,type,detail,mistake,difficulty})
  }
  movements.push({data, support:split(support), related:split(related)})
}

// Existing IDs, descriptions and operator edits are retained during migration.
entry('Wall triceps press','Triceps brachii','Elbow extension','Technique','Anterior deltoid','Forearm extensors')
entry('Hammer curl','Brachioradialis','Elbow flexion','Strength','Brachialis|Biceps brachii|Forearm flexors','Forearm extensors')
entry('Band curl','Biceps brachii','Elbow flexion','Strength','Brachialis|Brachioradialis','Forearm flexors')
entry('Wall slide','Serratus anterior','Upward rotation','Control','Trapezius|Rotator cuff','Supraspinatus|Subclavius')
entry('Lateral raise','Lateral deltoid','Arm elevation','Strength','Supraspinatus|Trapezius|Serratus anterior','Rotator cuff')
entry('Band pull-apart','Posterior deltoid','Horizontal abduction','Control','Rhomboids|Trapezius|Infraspinatus','Teres minor')
entry('Wall push-up','Pectoralis major','Horizontal push','Technique','Triceps brachii|Anterior deltoid|Serratus anterior','Sternal portion|Clavicular portion|Pectoralis minor')
entry('Knee push-up','Pectoralis major','Horizontal push','Strength','Triceps brachii|Serratus anterior|Anterior deltoid','Sternal portion|Clavicular portion')
entry('Floor press','Pectoralis major','Horizontal push','Strength','Anterior deltoid|Triceps brachii','Sternal portion|Clavicular portion')
entry('Prone W','Rhomboids','Scapular retraction','Control','Trapezius|Infraspinatus|Posterior deltoid','Teres minor')
entry('Bird dog','Erector spinae','Trunk stability','Control','Gluteus maximus|Hamstrings|Anterior deltoid','Gluteal muscles')
entry('Supported row','Latissimus dorsi','Horizontal pull','Strength','Teres major|Rhomboids|Biceps brachii|Posterior deltoid','Trapezius')
entry('Chair squat','Quadriceps','Knee bend','Technique','Gluteus maximus|Adductors|Erector spinae','Rectus femoris|Vastus lateralis|Vastus medialis|Vastus intermedius')
entry('Glute bridge','Gluteal muscles','Hip extension','Control','Hamstrings|Erector spinae','Gluteus maximus')
entry('Calf raise','Gastrocnemius','Heel lift','Strength','Soleus|Fibularis longus','Tibialis anterior')

entry('Supported wrist curl','Forearm flexors','Wrist flexion','Control','Forearm extensors','Flexor carpi radialis|Flexor carpi ulnaris',
  ['Dumbbells','Isolation','Rest your forearm palm up on a table with your hand just beyond the edge. Curl a light weight toward you at the wrist. Return to neutral.','Lifting the elbow'])
entry('Supported reverse wrist curl','Forearm extensors','Wrist extension','Control','Forearm flexors','Extensor carpi radialis brevis|Extensor carpi ulnaris',
  ['Dumbbells','Isolation','Rest your forearm palm down with your hand beyond the table edge. Gently lift the back of your hand with a light weight. Lower slowly.','Rolling the forearm'])
entry('Palms-up curl','Biceps brachii','Elbow flexion','Technique','Brachialis|Brachioradialis','Forearm flexors',
  ['Dumbbells','Isolation','Stand with light weights at your sides and palms forward. Bend the elbows without moving the upper arms. Lower slowly.','Leaning backward'])
entry('Triceps kickback','Triceps brachii','Elbow extension','Control','Posterior deltoid','Forearm extensors',
  ['Dumbbells','Isolation','Support one hand on a bench and hold a light weight with the other elbow bent beside the ribs. Straighten the elbow without swinging. Bend it again and repeat on the other side.','Swinging the upper arm','Intermediate'])

entry('Front raise','Anterior deltoid','Arm elevation','Control','Clavicular portion|Serratus anterior','Rotator cuff',
  ['Dumbbells','Isolation','Stand tall with light weights by your thighs. Lift one arm forward no higher than the shoulder. Lower and switch sides.','Leaning back'])
entry('Band external rotation','Infraspinatus','External rotation','Control','Teres minor|Posterior deltoid','Rotator cuff',
  ['Band','Isolation','Hold a light band between your hands with elbows bent and close to your sides. Turn your forearms apart without lifting the elbows. Return slowly.','Turning the trunk'])
entry('Wall reach','Serratus anterior','Scapular protraction','Technique','Trapezius','Pectoralis minor|Subclavius',
  ['Bodyweight','Isolation','Place your hands on a wall with arms straight. Push gently away so your shoulder blades glide apart. Ease back to the start.','Bending the elbows'])
entry('Thumbs-up scaption','Supraspinatus','Arm elevation','Control','Lateral deltoid|Serratus anterior|Trapezius','Rotator cuff',
  ['Bodyweight','Isolation','Stand with thumbs up and arms slightly forward of your sides. Raise the arms in that plane within a comfortable range. Lower with control.','Shrugging toward the ears'])

entry('Seated chest press','Pectoralis major','Horizontal push','Strength','Triceps brachii|Anterior deltoid','Sternal portion|Clavicular portion',
  ['Machine','Compound','Have a coach fit the seat so the handles are at chest height. Keep your back supported and press forward smoothly. Bring the handles back without dropping the stack.','Lifting the shoulders','Intermediate'])
entry('Incline dumbbell press','Clavicular portion','Incline push','Strength','Triceps brachii|Anterior deltoid','Pectoralis major|Sternal portion',
  ['Dumbbells','Compound','With supervision, sit against a low incline bench with light weights beside the chest. Press upward with wrists over elbows. Lower within a comfortable range.','Arching away from the backrest','Intermediate'])
entry('Seated chest fly','Pectoralis major','Horizontal adduction','Control','Anterior deltoid','Sternal portion|Clavicular portion',
  ['Machine','Isolation','Have a coach adjust the machine to a comfortable starting width. Bring your arms toward each other in front of your chest. Return without stretching past comfort.','Letting the handles pull the arms too far back','Intermediate'])
entry('Counter push-up','Pectoralis major','Horizontal push','Technique','Triceps brachii|Anterior deltoid|Serratus anterior','Sternal portion|Pectoralis minor',
  ['Bodyweight','Compound','Place your hands on a fixed counter and step back into a straight line. Bend your elbows to approach the counter. Push away as a unit.','Using a movable surface'])

entry('Seated machine row','Rhomboids','Horizontal pull','Strength','Latissimus dorsi|Biceps brachii|Trapezius|Posterior deltoid','Teres major',
  ['Machine','Compound','Have a coach adjust the seat and chest support. Pull the handles toward your ribs while keeping your torso still. Reach forward with control.','Rocking backward','Intermediate'])
entry('Lat pulldown','Latissimus dorsi','Vertical pull','Strength','Teres major|Biceps brachii|Brachialis','Trapezius',
  ['Machine','Compound','Sit with the thigh pad fitted and a comfortable grip on the bar. Draw your elbows down until the bar approaches the upper chest. Guide it back up.','Pulling behind the neck','Intermediate'])
entry('Standing shrug','Trapezius','Scapular elevation','Control','Levator scapulae','Subclavius',
  ['Dumbbells','Isolation','Stand tall with light weights at your sides. Lift your shoulders straight up slightly. Lower them slowly.','Rolling the shoulders in circles'])
entry('Hip hinge drill','Erector spinae','Hip hinge','Technique','Gluteus maximus|Hamstrings','Gluteal muscles',
  ['Bodyweight','Compound','Stand a short step in front of a wall with your back to it. Move your hips backward to touch the wall while your spine stays steady. Return to standing.','Rounding the back'])

entry('Standing leg curl','Hamstrings','Knee flexion','Control','Gastrocnemius','Biceps femoris|Semitendinosus|Semimembranosus',
  ['Bodyweight','Isolation','Hold a fixed support with knees side by side. Bend one knee to lift your heel behind you. Lower and switch sides.','Moving the thigh forward'])
entry('Side leg raise','Abductors','Hip abduction','Control','Gluteus medius|Gluteus minimus','Gluteal muscles',
  ['Bodyweight','Isolation','Stand tall beside a fixed support and hold it. Lift one leg slightly sideways with toes forward. Lower slowly and switch sides.','Tilting the torso'])
entry('Side-lying inner thigh lift','Adductors','Hip adduction','Control','Gluteus medius','Abductors',
  ['Bodyweight','Isolation','Lie on your side with the top foot resting in front of the straight lower leg. Lift the lower leg a little. Lower and repeat on the other side.','Rolling the pelvis backward'])
entry('Seated heel raise','Soleus','Heel lift','Technique','Gastrocnemius|Fibularis longus','Tibialis anterior',
  ['Bodyweight','Isolation','Sit with knees bent and feet flat. Keep the balls of your feet planted and lift both heels. Lower gently.','Rolling onto the outer feet'])
entry('Seated toe lift','Tibialis anterior','Ankle dorsiflexion','Control','','Fibularis longus',
  ['Bodyweight','Isolation','Sit with feet flat and heels below your knees. Lift the front of each foot toward the shin while heels stay down. Lower gently.','Lifting the heels'])
entry('Leg press','Quadriceps','Knee bend','Strength','Gluteus maximus|Adductors','Rectus femoris|Vastus lateralis|Vastus medialis|Vastus intermedius',
  ['Machine','Compound','Have a coach fit the seat and stops with feet flat on the platform. Push smoothly without locking your knees. Return only as far as your back stays supported.','Letting the pelvis lift from the seat','Intermediate'])
entry('Inward shoulder press hold','Subscapularis','Internal rotation','Control','Pectoralis major|Latissimus dorsi','Rotator cuff',
  ['Bodyweight','Isolation','Stand at a door frame with your elbow bent beside your ribs and your palm against the frame. Press inward gently without moving the arm or holding your breath. Release and switch sides.','Twisting the torso'])
