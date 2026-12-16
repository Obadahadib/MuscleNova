// Short educational summaries. See DELIVERY.md for source chapters and limits.
// The first two columns identify records from the original seed. Locations
// and functions on existing records stay under the local editor's control.
export const anatomy = []
function region(group, rows) {
  for (const line of rows.split('\n')) {
    const [name, origin, insertion, movement, location, detail] = line.split('|')
    anatomy.push({group,name,origin,insertion,movement,location,detail})
  }
}

region('Arms', `Biceps brachii|Two sites on the scapula, above the socket and on the coracoid|Radial tuberosity and forearm fascia|Elbow flexion and forearm supination
Brachialis|Lower front of the humerus|Upper ulna near the elbow|Elbow flexion with any palm orientation
Brachioradialis|Outer ridge of the lower humerus|Radius near the thumb side of the wrist|Elbow flexion with a neutral grip
Triceps brachii|Back of the humerus and just below the shoulder socket|Olecranon of the ulna|Elbow extension
Forearm flexors|Many start near the inner elbow, others on the radius or ulna|Wrist, hand or finger bones, depending on the muscle|Wrist and finger flexion
Forearm extensors|Many start near the outer elbow, others on the forearm bones|Hand and finger bones, depending on the muscle|Wrist and finger extension
Flexor carpi radialis|Medial epicondyle of the humerus|Base of the second metacarpal, often also the third|Wrist flexion and radial deviation|Palm side of the forearm toward the thumb|Bends the wrist toward the palm and thumb
Flexor carpi ulnaris|Inner elbow and upper ulna|Pisiform and connections to the hamate and fifth metacarpal|Wrist flexion and ulnar deviation|Little finger side of the inner forearm|Bends the wrist toward the palm and little finger
Extensor carpi radialis brevis|Lateral epicondyle of the humerus|Base of the third metacarpal|Wrist extension and radial deviation|Back of the forearm toward the thumb|Extends the wrist and steadies it during gripping
Extensor carpi ulnaris|Outer elbow and back of the ulna|Base of the fifth metacarpal|Wrist extension and ulnar deviation|Little finger side of the outer forearm|Extends the wrist toward the little finger`)

region('Shoulders', `Anterior deltoid|Outer third of the clavicle|Deltoid tuberosity on the humerus|Shoulder flexion and internal rotation
Lateral deltoid|Acromion of the scapula|Deltoid tuberosity on the humerus|Arm abduction
Posterior deltoid|Spine of the scapula|Deltoid tuberosity on the humerus|Shoulder extension and horizontal abduction
Rotator cuff|Four regions of the scapula|Greater and lesser tubercles of the humerus|Arm rotation, assisted elevation and joint stabilization
Serratus anterior|Side surfaces of the upper eight or nine ribs|Inner surface of the medial scapular border|Scapular protraction and upward rotation
Supraspinatus|Above the spine of the scapula|Top facet of the greater tubercle|Shoulder abduction|Top of the shoulder blade|Helps raise the arm and center the joint
Infraspinatus|Below the spine of the scapula|Middle facet of the greater tubercle|Shoulder external rotation|Back of the shoulder blade|Turns the upper arm outward
Teres minor|Lateral border of the scapula|Lower facet of the greater tubercle|Shoulder external rotation|Outer edge of the shoulder blade|Helps rotate the upper arm outward and steady the joint
Subscapularis|Front surface of the scapula|Lesser tubercle of the humerus|Shoulder internal rotation|Between the ribs and shoulder blade|Turns the upper arm inward and helps stabilize the shoulder`)

region('Chest', `Pectoralis major|Inner clavicle, sternum, rib cartilage and abdominal fascia|Outer lip of the intertubercular groove of the humerus|Horizontal adduction and internal rotation
Clavicular portion|Inner half of the clavicle|Upper arm through the pectoralis major tendon|Shoulder flexion and horizontal adduction
Sternal portion|Sternum and upper costal cartilages|Upper arm through the pectoralis major tendon|Horizontal adduction and extension from a raised position
Pectoralis minor|Usually ribs three to five|Coracoid process of the scapula|Scapular stabilization, protraction and depression
Subclavius|Junction of the first rib and its cartilage|Underside of the middle clavicle|Clavicle stabilization|Beneath the collarbone|Helps steady the collarbone as the shoulder girdle moves`)

region('Back', `Latissimus dorsi|Lower thoracic spine, back fascia, pelvis and lower ribs|Floor of the intertubercular groove of the humerus|Shoulder extension, adduction and internal rotation
Trapezius|Back of the skull, neck ligament and upper spine down to T12|Outer clavicle, acromion and spine of the scapula|Scapular elevation, retraction, depression and upward rotation
Rhomboids|Lower neck and upper thoracic vertebrae|Medial border of the scapula|Scapular retraction and downward rotation
Erector spinae|Shared tendon near the sacrum, pelvis and lumbar spine|Ribs, vertebrae and skull, depending on the column|Spinal extension, side bending and posture control
Teres major|Lower angle of the scapula|Inner lip of the intertubercular groove of the humerus|Shoulder adduction, extension and internal rotation
Levator scapulae|Transverse processes of the first four neck vertebrae|Upper medial border of the scapula|Scapular elevation and downward rotation|Side of the neck to the top of the shoulder blade|Raises the shoulder blade`)

region('Legs', `Quadriceps|Pelvis and front or sides of the femur|Patella, then tibial tuberosity through the patellar ligament|Knee extension
Rectus femoris|Front of the pelvis just above the hip socket|Patella and tibial tuberosity via the patellar ligament|Knee extension and hip flexion
Vastus lateralis|Upper outer femur and outer lip of the linea aspera|Patella and tibial tuberosity via the patellar ligament|Knee extension
Vastus medialis|Inner femur and inner lip of the linea aspera|Patella and tibial tuberosity via the patellar ligament|Knee extension
Vastus intermedius|Front and outer shaft of the femur|Patella and tibial tuberosity via the patellar ligament|Knee extension
Hamstrings|Mostly the sitting bone, with the short head of biceps femoris on the femur|Upper tibia or fibula|Knee flexion and, for the two-joint muscles, hip extension
Biceps femoris|Sitting bone for the long head and rear femur for the short head|Head of the fibula|Knee flexion and outward rotation of a bent knee
Semitendinosus|Ischial tuberosity of the pelvis|Upper inner tibia at the pes anserinus|Knee flexion and hip extension
Semimembranosus|Ischial tuberosity of the pelvis|Back of the inner tibial condyle|Knee flexion and hip extension
Gluteal muscles|Outer pelvis and, for gluteus maximus, the sacrum and coccyx|Upper femur and iliotibial tract, depending on the muscle|Hip extension, abduction, rotation and pelvic control
Adductors|Pubis and ischium|Mostly along the inner and back surfaces of the femur|Hip adduction
Abductors|Outer ilium and nearby pelvis|Upper outer femur or iliotibial tract|Hip abduction and pelvic stabilization
Gastrocnemius|Above the two femoral condyles|Heel bone through the Achilles tendon|Ankle plantar flexion and knee flexion
Soleus|Upper back surfaces of the tibia and fibula|Heel bone through the Achilles tendon|Ankle plantar flexion
Tibialis anterior|Upper outer tibia and nearby membrane|Medial cuneiform and base of the first metatarsal|Ankle dorsiflexion and foot inversion
Gluteus maximus|Back of the ilium, sacrum and coccyx|Gluteal tuberosity and iliotibial tract|Hip extension and external rotation|Superficial rear hip|Moves the thigh backward and helps the torso rise
Gluteus medius|Outer ilium|Outer surface of the greater trochanter|Hip abduction and pelvic control|Outer hip above the thigh|Helps keep the pelvis level over the supporting leg
Gluteus minimus|Lower outer ilium|Front of the greater trochanter|Hip abduction and internal rotation|Deep to gluteus medius|Helps move the thigh outward and steady the pelvis
Fibularis longus|Head and outer surface of the upper fibula|Under the foot at the medial cuneiform and first metatarsal|Foot eversion and assisted plantar flexion|Outer lower leg|Turns the sole outward and supports the foot arch`)
