// Original SetFlow warm-up notes. General exercise education, not rehabilitation advice.
// Each item carries a target: reps where counting makes sense, otherwise a duration.
const warmupRoutines=[
 {id:'running',title:'Running',tag:'Before a run',items:[
  {name:'High knees',cue:'Drive knees up, light on your feet',target:'10–15 reps'},
  {name:'Leg open-and-close, forward and backward',cue:'Open and close, both directions',target:'10–15 reps'},
  {name:'Leaning forward with one leg',cue:'Lean forward, one leg at a time',target:'10–15 each side'},
  {name:'Open legs',cue:'Open the legs wide, controlled',target:'10–15 reps'},
  {name:'Calf raises',cue:'Rise onto the balls of your feet',target:'10–15 reps'},
  {name:'Leg swings, front-to-back and side-to-side',cue:'Swing easy, both directions',target:'10–15 each side'},
  {name:'Walking lunges',cue:'Step forward, lower, step through',target:'10–15 steps'},
  {name:'Butt kicks',cue:'Heels toward your glutes',target:'10–15 each side'},
  {name:'Ankle circles',cue:'Slow circles, both directions',target:'10–15 each way'},
  {name:'Glute bridges',cue:'Lift hips, squeeze glutes',target:'10–15 reps'},
  {name:'Walking quad pulls',cue:'Pull the foot toward your glute while walking',target:'10–15 each side'},
  {name:'5-min easy jog to start',cue:'Easy pace, to start',target:'5 min'}
 ]},
 {id:'bouldering',title:'Bouldering',tag:'Hand and pulley warm-up',items:[
  {name:'Catch a rubber ball',cue:'Varying weights',target:'10–15 catches'},
  {name:'Finger hangs',cue:'Hang from your fingers',target:'30 sec'},
  {name:'Press balls using finger and thumb',cue:'Squeeze with finger and thumb',target:'10–15 reps'},
  {name:'Dumbbell wrist rolls',cue:'Roll the wrists with a dumbbell',target:'10–15 each way'},
  {name:'Wrist circles and prayer stretch',cue:'Circles, then palms together',target:'30 sec'},
  {name:'Rubber-band finger extensions',cue:'Open fingers against the band',target:'10–15 reps'},
  {name:'Rice bucket',cue:'Dig and open the hands in rice',target:'30 sec'},
  {name:'Forearm flexor/extensor stretches',cue:'Stretch both sides of the forearm',target:'30 sec each'},
  {name:'Dead hangs on big holds',cue:'Hang relaxed on big holds',target:'30 sec'},
  {name:'Easy traversing to start',cue:'Easy moves to start',target:'5 min'},
  {name:'Band pull-aparts',cue:'Pull the band apart at chest height',target:'10–15 reps'}
 ]},
 {id:'upper-body',title:'Upper body',tag:'Before upper-body lifts',items:[
  {name:'Arm circles',cue:'Big slow circles, both ways',target:'10–15 each way'},
  {name:'Shoulder rolls',cue:'Roll shoulders up and back',target:'10–15 reps'},
  {name:'Band pull-aparts',cue:'Pull the band apart at chest height',target:'10–15 reps'},
  {name:'Cat-cow',cue:'Arch and round the spine slowly',target:'10–15 reps'},
  {name:'Scapular push-ups',cue:'Squeeze the shoulder blades together',target:'10–15 reps'},
  {name:'Thoracic rotations',cue:'Open the chest, rotate gently',target:'10–15 each side'},
  {name:'Wrist circles',cue:'Slow circles, both directions',target:'10–15 each way'},
  {name:'Light push-ups',cue:'Easy push-ups, full range',target:'10–15 reps'},
  {name:'Chest opener stretch',cue:'Open the chest, hold the stretch',target:'30 sec'},
  {name:'Overhead reach',cue:'Reach tall, stretch the sides',target:'10–15 reps'},
  {name:'Band external rotations',cue:'Rotate the arm out against the band',target:'10–15 each side'},
  {name:'Jumping jacks',cue:'Light pace, to raise the heart rate',target:'10–15 reps'}
 ]},
 {id:'lower-body',title:'Lower body',tag:'Before lower-body lifts',items:[
  {name:'Bodyweight squats',cue:'Easy squats, to a depth you control',target:'10–15 reps'},
  {name:'Leg swings, front-to-back and side-to-side',cue:'Swing easy, both directions',target:'10–15 each side'},
  {name:'Walking lunges',cue:'Step forward, lower, step through',target:'10–15 steps'},
  {name:'Hip circles',cue:'Slow circles, loosen the hips',target:'10–15 each way'},
  {name:'Glute bridges',cue:'Lift hips, squeeze glutes',target:'10–15 reps'},
  {name:'Ankle circles',cue:'Slow circles, both directions',target:'10–15 each way'},
  {name:'Calf raises',cue:'Rise onto the balls of your feet',target:'10–15 reps'},
  {name:'Bodyweight good mornings',cue:'Hinge at the hips, soft knees',target:'10–15 reps'},
  {name:'Lateral lunges',cue:'Step to the side, sit back into it',target:'10–15 each side'},
  {name:'Hip flexor stretch',cue:'Step forward, stretch the front of the hip',target:'30 sec each'},
  {name:'Deep squat hold',cue:'Sink into a deep squat and hold',target:'30 sec'}
 ]},
 {id:'volleyball',title:'Volleyball',tag:'Before a game',items:[
  {name:'Arm circles',cue:'Big slow circles, both ways',target:'10–15 each way'},
  {name:'Shoulder rolls',cue:'Roll shoulders up and back',target:'10–15 reps'},
  {name:'Wrist circles',cue:'Slow circles, both directions',target:'10–15 each way'},
  {name:'High knees',cue:'Drive knees up, light on your feet',target:'10–15 reps'},
  {name:'Butt kicks',cue:'Heels toward your glutes',target:'10–15 each side'},
  {name:'Lateral shuffles',cue:'Shuffle side to side, stay low',target:'10–15 each way'},
  {name:'Walking lunges',cue:'Step forward, lower, step through',target:'10–15 steps'},
  {name:'Squat jumps',cue:'Jump from a squat, land soft',target:'10–15 reps'},
  {name:'Approach jumps without a ball',cue:'Practice the jump, no ball',target:'10–15 reps'},
  {name:'Light passing against a wall',cue:'Easy forearm passes to the wall',target:'10–15 reps'},
  {name:'Overhead serving motion without a ball',cue:'Slow serving motion, no ball',target:'10–15 each arm'},
  {name:'Ankle circles',cue:'Slow circles, both directions',target:'10–15 each way'}
 ]},
 {id:'cricket',title:'Cricket',tag:'Before a game',items:[
  {name:'Arm circles',cue:'Big slow circles, both ways',target:'10–15 each way'},
  {name:'Shoulder stretches',cue:'Stretch the shoulders across the body',target:'30 sec each'},
  {name:'High knees',cue:'Drive knees up, light on your feet',target:'10–15 reps'},
  {name:'Butt kicks',cue:'Heels toward your glutes',target:'10–15 each side'},
  {name:'Leg swings',cue:'Swing easy, both directions',target:'10–15 each side'},
  {name:'Side shuffles',cue:'Shuffle side to side, stay low',target:'10–15 each way'},
  {name:'Walking lunges',cue:'Step forward, lower, step through',target:'10–15 steps'},
  {name:'Throwing motion without a ball, each arm',cue:'Slow throwing motion, no ball',target:'10–15 each arm'},
  {name:'Wrist circles',cue:'Slow circles, both directions',target:'10–15 each way'},
  {name:'Torso twists',cue:'Twist gently, arms loose',target:'10–15 each side'},
  {name:'Short easy sprints',cue:'Short bursts, easy pace',target:'30 sec'},
  {name:'Light catching practice',cue:'Easy catches with a partner',target:'10–15 catches'}
 ]}
]
