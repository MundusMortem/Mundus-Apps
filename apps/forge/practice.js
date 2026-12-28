const howTo=new Map()
function teach(names,line){for(let n of names.split("|"))howTo.set(n,((howTo.get(n)||"")+" "+line).trim())}
teach("Bench press|Incline bench press|Dumbbell press|Incline dumbbell press|Close-grip bench press|Paused bench press|Decline bench press|Wide-grip bench press|Larsen press|Neutral-grip press|Decline dumbbell press|Alternating bench press|Incline neutral press","Lie on the bench with shoulder blades set back. Lower the weight toward chest level with forearms upright, then press back over your shoulders.")
teach("Push-up|Diamond push-up|Incline push-up|Decline push-up|Knee push-up|Archer push-up|Wide push-up|Paused push-up|Staggered push-up|Close-hand push-up|Banded push-up|Close-grip knee push-up|Ring push-up|Weighted vest push-up","Set hands under or just outside shoulders. Brace in a straight line, lower your chest between your hands, then press the floor away without sagging.")
teach("Chest press|Single-arm chest press|Band chest press|Band incline press","Set handles or anchor at chest height behind you. Brace, press forward until arms are nearly straight, then let elbows travel back slowly.")
teach("Dip|Ring dip","Support yourself on the handles with elbows straight. Lean slightly forward, bend elbows to a comfortable depth and push back up without swinging.")
teach("Floor press|Barbell floor press|Kettlebell floor press|Single-arm kettlebell floor press","Lie face up with knees bent. Press above the chest, then lower until the upper arms gently touch the floor. Pause before pressing again.")
teach("Cable fly|Low cable fly|High cable fly|Standing cable fly|Single-arm cable fly|Incline cable fly","Step ahead of the pulleys in a staggered stance. With elbows softly bent, sweep handles together in front of your chest, then open slowly.")
teach("Pec deck|Incline pec deck","Set the seat so arms line up with your chest. Keep your back supported as you draw the pads together, then open under control.")
teach("Dumbbell fly","Lie on a bench with weights above the chest. Keep elbows slightly bent, open arms to chest level, then hug the weights together.")
teach("Bent-over row|Single-arm row|T-bar row|Meadows row|Underhand barbell row|Wide barbell row|Landmine row|Yates row|Paused barbell row|Two-arm row|Gorilla row|Kettlebell row|Single-arm kettlebell row","Hinge forward with a steady spine and let the weight hang. Pull elbows back toward the hips, pause near your ribs and lower fully.")
teach("Lat pulldown|Neutral pulldown|Underhand pulldown|Wide pulldown|Kneeling pulldown|Single-arm pulldown|Band pulldown","Face the high anchor. Reach up, then bring elbows toward your sides and pull to the upper chest. Extend slowly without leaning far back.")
teach("Pull-up|Chin-up|Assisted pull-up|Assisted chin-up|Neutral pull-up|Wide pull-up|Commando pull-up|Paused chin-up","Grip a secure overhead bar. Start with long arms, pull elbows down until chin clears the bar, then lower smoothly without kicking.")
teach("Seated cable row|Band row|High row|Machine low row|Wide cable row|Kneeling cable row|Rope row|Low band row|High band row|Single-arm band row","Face the anchor with arms forward and torso tall. Pull toward your ribs, drawing shoulder blades together. Reach forward slowly without rocking.")
teach("Chest-supported row|Seal row|Incline wide row","Lie face down with chest supported and arms hanging. Draw elbows back until the weight reaches rib height, then lower without lifting your chest.")
teach("Inverted row|Underhand inverted row|Ring row|Suspension row","Grip the secure support and lean back with heels planted. Hold your body straight, pull your chest to your hands and lower slowly.")
teach("Straight-arm pulldown","Stand facing a high pulley. Hinge slightly, keep arms nearly straight and sweep the bar down to your thighs. Return overhead slowly.")
teach("Pullover","Lie on a bench with the weight above your chest. Keep a soft bend in elbows and lower behind your head within comfortable range. Pull back over chest.")
teach("Back squat|Goblet squat|Front squat|Air squat|Paused squat|Box squat|High-bar squat|Low-bar squat|Zercher squat|Pin squat|Tempo squat|Dumbbell front squat|Heel-elevated goblet squat|Dumbbell box squat|Heel-elevated squat|Chair squat|Smith squat|Band squat|Kettlebell goblet squat|Kettlebell front squat|Sandbag squat","Stand with feet about shoulder width. Brace, bend hips and knees together and descend between your feet. Push through the whole foot to stand.")
teach("Leg press|Horizontal leg press|Single-leg press","Sit with hips and back against the pad. Place feet on the plate, release safeties and lower until just before the pelvis rolls. Press away smoothly and re-lock before exiting.")
teach("Split squat|Barbell split squat|Bulgarian split squat|Dumbbell split squat|Smith split squat|Band split squat|Kettlebell split squat","Stand with one foot forward and the other behind. Lower the rear knee toward the floor, then drive through the front foot to rise. Keep the same stance for the set.")
teach("Reverse lunge|Barbell reverse lunge|Barbell walking lunge|Walking lunge|Forward lunge|Bodyweight reverse lunge|Smith lunge|Kettlebell reverse lunge","Take a long step, lower the rear knee toward the floor and keep the front foot flat. Press through it to return to standing.")
teach("Step-up|Dumbbell step-up","Plant the whole foot on a stable step. Drive through that foot to stand tall on top. Lower the trailing foot back to the floor slowly.")
teach("Hack squat|Belt squat|Pendulum squat|V-squat","Fit the machine pads or belt, set feet on the platform and release the stops. Bend knees and hips together, then press through your feet to rise. Secure the stops.")
teach("Leg extension","Align knees with the machine pivot and pad above ankles. Sit back, extend knees smoothly, pause and lower without swinging.")
teach("Sissy squat","Hold a solid support. With hips extended, let knees move forward and heels rise as your body leans back slightly. Reverse within a small comfortable range.")
teach("Romanian deadlift|Dumbbell RDL|Single-leg hinge|Stiff-leg deadlift|B-stance Romanian deadlift|Paused Romanian deadlift|Snatch-grip Romanian deadlift|Single-leg dumbbell RDL|Dumbbell stiff-leg deadlift|Staggered dumbbell hinge|Band RDL|Kettlebell Romanian deadlift|Kettlebell single-leg deadlift","Stand tall with soft knees. Push hips back, keeping any load close to your legs. Stop at hamstring tension before your back rounds. Drive hips forward to stand.")
teach("Good morning|Seated good morning|Dumbbell good morning|Bodyweight good morning|Band good morning|Kettlebell good morning","Brace with knees slightly bent. Hinge from the hips, lowering the torso without rounding. Squeeze glutes to return upright.")
teach("Leg curl|Band leg curl|Lying leg curl|Standing leg curl|Seated leg curl|Single-leg seated curl|Cable leg curl|Single-leg lying curl|Standing band curl","Align the knee with the pivot or anchor resistance behind the ankle. Hold the thigh still, bend the knee to draw heel toward your seat, then straighten slowly.")
teach("Nordic curl","Kneel on padding with ankles securely fixed. Keep hips straight, lean forward from knees and catch yourself early with hands. Push lightly to assist the return.")
teach("Sliding curl|Single-leg sliding curl|Stability ball leg curl","Lie face up with heels on sliders or the ball. Lift hips, draw heels in by bending knees, then slowly extend legs while keeping hips raised.")
teach("Deadlift|Sumo deadlift|Block pull|Deficit deadlift|Rack pull|Kettlebell deadlift|Kettlebell sumo deadlift|Trap bar deadlift","Stand over the load, bend hips and knees and grip securely. Brace and push the floor away to stand tall. Move hips back and bend knees to set it down.")
teach("Hip thrust|Dumbbell hip thrust|Paused hip thrust|B-stance hip thrust|Single-leg hip thrust|Glute drive|Smith hip thrust","Support upper back on a fixed bench or pad and place resistance over hips. Press feet down until hips extend and torso is level. Lower without arching.")
teach("Glute bridge|Long-lever bridge|Barbell bridge|Single-leg bridge|Frog pump|Band bridge|Kettlebell glute bridge","Lie on your back, knees bent and feet planted. Press down through heels to lift hips until shoulders, hips and knees align. Lower slowly.")
teach("Cable kickback|Band kickback","Face the anchor holding support. Keep hips square, press the working leg behind you without arching, then return under control.")
teach("Band abduction|Hip abduction|Cable hip abduction","Set resistance outside the knees or at the ankle. Keep pelvis still, move thighs apart or leg out to the side and return slowly.")
teach("Overhead press|Shoulder press|Machine shoulder press|Seated overhead press|Z press|Strict press from pins|Seated neutral press|Single-arm overhead press|Half-kneeling press|Alternating overhead press|Band overhead press|Kettlebell overhead press|Half-kneeling kettlebell press","Start with the load at shoulder height, wrists above elbows. Brace the trunk, press overhead and lower to shoulder level without leaning back.")
teach("Pike push-up","Start on hands and feet with hips high. Bend elbows to bring the head toward the floor just ahead of the hands. Press away without resting on your head.")
teach("Lateral raise|Cable lateral raise|Scaption raise|Leaning lateral raise|Seated lateral raise|Machine lateral raise|Band lateral raise","With arms by your sides and elbows soft, raise arms slightly forward of straight out to shoulder height. Lower slowly without shrugging.")
teach("Face pull|Band face pull","Face a high anchor. Pull toward eye level, separating hands toward your ears with elbows wide. Reach back slowly.")
teach("Reverse fly|Incline rear fly|Reverse pec deck|Cable rear fly","Face the resistance or hinge with weights below chest. Open softly bent arms out to the sides. Return slowly without shrugging.")
teach("Band pull-apart","Hold a band at chest height with arms forward. Spread hands until the band approaches your chest, then return under tension.")
teach("Dumbbell curl|Hammer curl|Barbell curl|Cable curl|Preacher curl|Band curl|Incline curl|Concentration curl|Spider curl|Cross-body hammer curl|Alternating curl|Seated hammer curl|Dumbbell preacher curl|Reverse dumbbell curl|Reverse curl|EZ-bar curl|Wide-grip curl|Close-grip curl|Barbell preacher curl|Bayesian curl|Rope hammer curl|Cable reverse curl|High cable curl|Cable preacher curl|Machine curl|Single-arm cable curl|Kettlebell horn curl|Kettlebell hammer curl","Start with arms nearly straight. Keep upper arms steady and bend elbows to bring hands toward shoulders. Lower slowly without swinging.")
teach("Self-resisted curl","Place the other hand on the working palm. Curl toward the shoulder against gentle hand pressure and resist the return.")
teach("Triceps pushdown|Band pushdown|Rope pushdown|Reverse-grip pushdown|Single-arm pushdown|Straight-bar pushdown","Face a high anchor, elbows tucked at your sides. Straighten elbows to push down, then let hands rise without moving upper arms.")
teach("Overhead extension|Cable overhead extension|Single-arm overhead extension|Overhead band extension|Kettlebell triceps extension","Hold the load above your head. Keep upper arms steady, bend elbows to lower behind your head and extend again without flaring ribs.")
teach("Skull crusher|Cable skull crusher|Lying dumbbell extension|Kettlebell skull crusher","Lie on a bench with hands above shoulders. Bend elbows to lower the load just behind the crown, then straighten elbows while keeping upper arms steady.")
teach("Standing calf raise|Single-leg calf raise|Seated calf raise|Dumbbell calf raise|Barbell calf raise|Leg press calf raise|Smith calf raise|Donkey calf raise|Single-leg seated calf raise|Hack squat calf raise|Bent-knee calf raise|Deficit calf raise|Paused calf raise|Wall calf raise|Pike calf raise|Seated dumbbell calf raise|Unilateral dumbbell calf raise|Bent-knee dumbbell calf raise|Kettlebell calf raise|Kettlebell single-leg calf raise","Keep the balls of the feet planted. Raise heels as high as comfortable, pause, then lower slowly without bouncing. Use support for balance.")
teach("Cable crunch|Band crunch","Kneel facing a high anchor with hands near temples. Curl ribs toward pelvis without sitting back. Uncurl slowly.")
teach("Dead bug|Dumbbell dead bug","Lie face up with hips and knees bent to right angles, arms up. Reach opposite arm and leg away while keeping low back steady. Return and alternate.")
teach("Hanging knee raise|Hanging leg raise|Captain chair knee raise","Support yourself at the station with torso still. Draw knees toward chest, gently curling pelvis up. Lower slowly without swinging.")
teach("Ab rollout|Ab wheel rollout","Kneel with hands on the roller under shoulders. Brace, roll forward only as far as the trunk stays steady and pull back under shoulders.")
teach("Weighted crunch|Crunch|Machine crunch|Decline crunch","Set your back against the support. Curl ribs toward the pelvis, lifting shoulder blades slightly. Lower slowly without pulling on your neck.")
teach("Reverse crunch|Reverse sit-up","Lie on your back with knees bent above hips. Curl pelvis toward ribs to lift the tailbone slightly. Lower without swinging legs.")
teach("Bicycle crunch|Cross crunch","Lie face up with knees bent. Curl one shoulder toward the opposite knee, return and change sides. Let the trunk turn without pulling on the neck.")
teach("Spoto press","Set up on a flat bench. Lower the bar just above the chest, hold still without touching, then press back up. Use safeties.")
teach("Pin bench press","Set rack pins at your starting height above the chest. Lie beneath the bar, brace and press from the pins. Lower onto both pins and reset.")
teach("Squeeze press|Kettlebell squeeze press","Lie on a stable support. Squeeze the weights together or press inward on one implement at chest height. Maintain inward tension as you press up and lower.")
teach("Pendlay row","Hinge until torso is nearly horizontal. Pull the bar from the floor to your lower ribs, lower fully and reset each repetition.")
teach("Scapular pull-up","Hang from a secure bar with elbows straight. Draw shoulders down to lift the torso slightly, then return slowly without bending elbows.")
teach("Renegade row","Start in a wide-foot plank over stable flat-sided weights. Row one hand to your ribs without turning hips. Replace it and alternate.")
teach("Elbows-out row","Hinge with arms hanging. Pull elbows wide toward upper ribs, squeeze shoulder blades together and lower without swinging.")
teach("Lateral lunge|Cossack squat|Bodyweight lateral lunge|Kettlebell lateral lunge","Take a wide stance. Shift hips back over one bent knee while the other leg stays long. Drive through the working foot to return to center.")
teach("Step-down","Stand on a low step, slowly bend the support knee to tap the free heel on the floor, then straighten to rise.")
teach("Assisted pistol squat|Pistol squat|Skater squat","Balance on one foot with a stable support nearby. Lower on the standing leg only as far as controlled, then stand through the whole foot.")
teach("Glute-ham raise","Secure ankles and position thighs on the pad. From a straight torso, bend knees to raise the body upright. Lower slowly, using assistance if needed.")
teach("Hamstring walkout","Begin in a glute bridge. Take tiny heel steps away while keeping hips raised. Walk heels back in and lower hips.")
teach("Fire hydrant","Start on hands and knees. Keep the knee bent and lift one thigh out to the side without twisting. Lower and repeat.")
teach("Side-lying hip raise","Lie on your side, hips stacked. Raise the straight top leg slightly with toes forward and lower without rolling backward.")
teach("Donkey kick|Quadruped hip extension","Start on hands and knees. Brace, extend one hip to lift the leg behind you without arching and return under control.")
teach("Clamshell|Band clamshell","Lie on your side with knees bent and feet touching. Keep hips stacked and lift the top knee, then close slowly.")
teach("Cable pull-through","Face away from a low cable with rope between legs. Hinge back, then extend hips to stand without pulling with arms. Hinge again.")
teach("Reverse hyperextension","Lie face down with hips at the edge of the support. Hold the handles and raise legs to torso height, then lower without swinging.")
teach("Back extension","Set the pad below the hip crease and secure feet. Hinge over the pad, then extend hips until your body forms a straight line.")
teach("Monster walk|Lateral band walk","Place a loop band around the legs. Bend knees slightly and take short steps while maintaining tension. Reverse direction.")
teach("Push press|Dumbbell push press|Kettlebell push press","Start with weight at shoulders. Dip knees slightly, drive legs straight and press overhead. Lower to the shoulders and reset.")
teach("Single-arm landmine press|Kneeling landmine press","Face the anchored bar with its free end at one shoulder. Press it upward and forward along the arc, then lower slowly.")
teach("Arnold press","Sit with weights at shoulders, palms facing you. Rotate palms forward as you press up, then reverse on the way down.")
teach("Front raise|Cable front raise|Band front raise","Start with hands near thighs. Raise the resistance in front of you to shoulder height, then lower without leaning back.")
teach("Prone Y raise|Cable Y raise","Reach arms diagonally overhead into a Y with thumbs up. Lift away from the support or against the cables without shrugging. Lower slowly.")
teach("Cuban rotation","Hold light weights with elbows bent and upper arms raised comfortably. Rotate forearms upward, keeping elbows in place. Reverse slowly.")
teach("Cable external rotation|Band external rotation","Stand side on with anchor across your body. Tuck the working elbow against ribs, bent 90 degrees. Rotate the forearm outward and return slowly.")
teach("Cable upright row","Start with the handle at thighs. Lead with elbows to lift toward lower chest within a comfortable range, then lower smoothly.")
teach("Zottman curl","Curl with palms up, turn palms down at the top, then lower slowly. Turn palms up again at the bottom.")
teach("Drag curl","Stand with bar at thighs. Draw elbows backward as you curl the bar close along the torso. Reverse slowly.")
teach("Cable kickback extension|Triceps kickback|Band triceps kickback","Hinge and keep upper arms beside the torso. Extend elbows to reach hands behind you, then bend them slowly.")
teach("Machine dip","Sit firmly in the dip machine. Hold handles at your sides, press down by extending elbows and let handles rise slowly.")
teach("Cross-body extension","Hold a high cable across the body. Keep the elbow still as you extend the hand diagonally toward the opposite hip. Return slowly.")
teach("Tate press","Lie face up holding weights above the chest. Bend elbows outward, lowering the weights toward the chest. Straighten elbows to return.")
teach("Rolling extension","Lie face up with weights above shoulders. Bend elbows, roll upper arms back slightly and reverse to press the weights up.")
teach("Bodyweight triceps extension|Kneeling triceps extension","Place hands on a stable support, body straight from knees or feet. Bend elbows to bring forehead toward hands, then straighten elbows to push away.")
teach("Bench dip","Hold the edge of a fixed bench beside hips, feet planted. Slide hips just forward, bend elbows slightly and push back up. Avoid deep shoulder extension.")
teach("Band plantar flexion","Sit with leg extended and band around forefoot. Hold ends securely. Point toes away against resistance and return slowly.")
teach("Bird dog","Start on hands and knees. Reach one arm forward and opposite leg back without twisting. Return and alternate.")
teach("Sit-up|Weighted sit-up","Lie on your back with knees bent, feet planted. Curl up to sitting without pulling the neck, then roll back slowly.")
teach("Lying leg raise","Lie face up, brace and lift straight legs toward vertical. Lower only as far as you can keep your lower back steady.")
teach("Hollow rock","Lie face up, lift shoulders and legs slightly and keep low back against the floor. Rock gently without changing body shape.")
teach("V-up","Lie long with arms overhead. Raise torso and legs together, reaching toward shins. Lower both under control.")
teach("Heel tap","Lie with knees bent and feet close. Lift shoulders, side bend to reach one heel and alternate sides.")
teach("Side plank dip","Support a side plank on the forearm with elbow under shoulder. Lower hips slightly, then lift back to a straight line.")
teach("Plank shoulder tap","From a wide-foot high plank, tap the opposite shoulder without rotating hips. Replace the hand and alternate.")
teach("Mountain climber","From a high plank, draw one knee toward the chest. Return the foot and switch legs, keeping hips level.")
teach("Flutter kick","Lie face up and brace. Lift legs slightly and alternate short up and down kicks while keeping the low back still.")
teach("Toe touch","Lie face up with legs raised. Curl shoulders off the floor to reach toward toes, then slowly lower.")
teach("Knee tuck","Sit with hands supporting you behind hips. Lean back slightly, draw knees toward chest and extend again under control.")
teach("Bear crawl step","On all fours, lift knees just off the floor. Move one hand and opposite foot forward together and alternate with hips level.")
teach("Heel slide","Lie face up with knees bent. Brace, slide one heel forward until the leg is nearly straight, then slide it back. Alternate.")
teach("Pallof press|Band Pallof press","Stand side on to a chest-height anchor. Press the handle straight out from the chest without turning, pause and draw it back.")
teach("Cable chop|Cable lift|Band wood chop","Stand side on to the anchor. Move the handle diagonally across your body, turning through hips and torso together. Return slowly.")
teach("Cable side bend|Dumbbell side bend|Kettlebell side bend","Stand tall with resistance on one side. Bend sideways through a short range, then return upright without twisting.")
teach("Dumbbell plank drag","Hold a wide-foot plank with a weight to one side. Reach across under your body to drag it to the other side. Alternate without rolling hips.")
teach("Kettlebell high pull","Hike the bell back between legs. Drive hips forward, then guide the floating bell toward the shoulder with elbow back. Let it swing back.")
teach("Kettlebell swing|Single-arm kettlebell swing","Hinge to hike the bell between legs. Snap hips forward to float it to chest level. Let it return into the next hinge without lifting with shoulders.")
teach("Kettlebell clean|Kettlebell clean and press","Hike the bell back, drive hips and guide it close. Slip your hand through the handle so it settles softly at shoulder level. Reverse to reset.")
teach("Kettlebell snatch","From a one-arm swing drive hips, guide the bell close and punch through the handle overhead as it floats. Lower through the rack. Learn the clean first.")
teach("Kettlebell suitcase march","Hold the bell at one side. Stand tall without leaning and march slowly in place. Switch hands after the set.")
teach("Kettlebell halo","Hold the horns at chest height. Trace a close circle around your head with both hands. Keep ribs down and reverse direction.")
teach("Kettlebell Turkish get-up","Start lying down with one fist raised, same knee bent. Roll to opposite elbow, then hand. Lift hips, sweep straight leg underneath to kneel, straighten torso and stand. Reverse each step. Practice empty-handed first.")
teach("Kettlebell windmill","Start with an empty hand overhead, feet angled away. Look up and shift hips toward the raised arm, sliding the other hand down the inner leg. Extend hips to rise.")
teach("Medicine ball twist","Sit with knees bent and heels down. Lean back slightly, turn your rib cage to carry the ball from side to side and keep hips still.")
teach("Incline bench press|Incline dumbbell press|Incline neutral press|Incline pec deck|Incline cable fly","Use an upward bench angle.")
teach("Decline bench press|Decline dumbbell press|Decline crunch","Use a decline bench with feet secured.")
teach("Close-grip bench press|Close-hand push-up|EZ-bar curl|Close-grip curl","Use a close, comfortable grip.")
teach("Wide-grip bench press|Wide push-up|Wide pulldown|Wide cable row|Wide barbell row|Wide pull-up|Incline wide row|Wide-grip curl","Take a wider than shoulder-width grip or hand position.")
teach("Paused bench press|Paused push-up|Paused barbell row|Paused chin-up|Paused squat|Paused Romanian deadlift|Paused hip thrust|Paused calf raise","Pause briefly at the bottom of a press, squat or hinge, or at the top of a pull, hip thrust or calf raise.")
teach("Larsen press","Keep both legs extended off the floor and use a spotter.")
teach("Incline push-up","Place hands on a fixed raised surface.")
teach("Decline push-up","Elevate feet on a stable low platform.")
teach("Knee push-up|Close-grip knee push-up|Kneeling triceps extension","Keep knees on the floor.")
teach("Archer push-up","Shift toward one bent arm, keeping the other long.")
teach("Staggered push-up","Place one hand slightly ahead of the other. Swap halfway.")
teach("Diamond push-up","Set thumbs and index fingers near each other.")
teach("Neutral-grip press|Incline neutral press|Neutral pulldown|Neutral pull-up|Seated neutral press","Keep palms facing each other.")
teach("Alternating bench press|Alternating overhead press|Alternating curl","Move one arm at a time, alternating sides.")
teach("Low cable fly|Cable lift","Start low and finish high.")
teach("High cable fly|Cable chop","Start high and finish low.")
teach("Banded push-up","Run the band across the upper back and pin the ends under palms.")
teach("Chin-up|Underhand pulldown|Assisted chin-up|Underhand barbell row|Paused chin-up|Underhand inverted row|Reverse-grip pushdown","Use a palms-up or underhand grip.")
teach("Kneeling pulldown|Kneeling cable row|Kneeling landmine press","Kneel facing the anchor.")
teach("High row|High band row","Pull from above shoulder level.")
teach("Machine low row|Low band row","Pull from a low anchor.")
teach("Meadows row","Stand sideways to the anchored bar end and pull with one arm.")
teach("Assisted pull-up|Assisted chin-up","Set the assistance pad before climbing on.")
teach("Yates row","Use a shallow hinge and pull to the waist.")
teach("Commando pull-up","Grip along the bar, hands together. Move your head to one side on ascent and alternate.")
teach("Gorilla row","Use two weights between your feet, alternating pulls.")
teach("Back squat|High-bar squat","Set the bar on upper traps below the neck.")
teach("Goblet squat|Heel-elevated goblet squat|Kettlebell goblet squat|Sandbag squat","Hug the load close to the chest.")
teach("Front squat|Dumbbell front squat|Kettlebell front squat","Support the load at the fronts of the shoulders.")
teach("Reverse lunge|Barbell reverse lunge|Bodyweight reverse lunge|Kettlebell reverse lunge","Step backward and return to the starting stance.")
teach("Barbell walking lunge|Walking lunge","Step forward through each rep, alternating legs.")
teach("Box squat|Dumbbell box squat|Chair squat","Touch a stable seat gently before standing.")
teach("Low-bar squat","Rest the bar across the rear deltoids.")
teach("Zercher squat","Cradle the bar in your elbow creases.")
teach("Pin squat|Strict press from pins","Start from rack pins and reset each rep.")
teach("Tempo squat","Take three seconds to lower.")
teach("Bulgarian split squat","Rest the rear foot on a stable low bench.")
teach("Heel-elevated goblet squat|Heel-elevated squat","Rest heels on a stable wedge.")
teach("Cossack squat","Shift deeply to one side as mobility permits, lifting toes of the long leg.")
teach("Assisted pistol squat|Pistol squat","Extend the free leg forward.")
teach("Skater squat","Bend the trailing knee and reach it back.")
teach("Band squat|Band split squat|Band good morning|Band RDL|Band overhead press","Stand securely on the band and bring the ends to shoulder level or hold them at the sides.")
teach("Stiff-leg deadlift|Dumbbell stiff-leg deadlift","Keep knees nearly straight without locking them.")
teach("B-stance Romanian deadlift|Staggered dumbbell hinge|B-stance hip thrust","Stagger feet. Use the rear toes for light support.")
teach("Snatch-grip Romanian deadlift","Take a wide overhand grip.")
teach("Seated good morning|Seated overhead press|Seated neutral press|Seated lateral raise|Seated hammer curl|Seated dumbbell calf raise|Seated calf raise|Single-leg seated calf raise|Seated leg curl|Single-leg seated curl","Begin seated.")
teach("Single-leg hinge|Single-leg dumbbell RDL|Kettlebell single-leg deadlift","Extend one leg behind you as you hinge over the standing leg.")
teach("Band leg curl|Cable leg curl|Standing band curl","Secure the cuff or band low in front of you, facing the anchor.")
teach("Lying leg curl|Single-leg lying curl","Lie face down with pad just above your heels.")
teach("Sumo deadlift|Kettlebell sumo deadlift","Take a wide toes-out stance with hands between knees.")
teach("Block pull|Rack pull","Start the weight elevated on blocks or safety pins.")
teach("Deficit deadlift","Stand on a low, stable platform.")
teach("Long-lever bridge","Set heels farther from hips than a regular bridge.")
teach("Frog pump","Touch the soles of your feet together and open knees.")
teach("Band bridge|Band clamshell","Loop the band above knees and keep it taut.")
teach("Lateral band walk","Travel sideways.")
teach("Monster walk","Travel diagonally forward and back.")
teach("Z press","Sit on the floor with legs straight.")
teach("Half-kneeling press|Half-kneeling kettlebell press","Kneel on one knee with the other foot planted.")
teach("Scaption raise","Raise arms diagonally, thumbs up.")
teach("Leaning lateral raise","Hold a secure post and lean away slightly.")
teach("Prone Y raise","Lie face down with forehead supported.")
teach("Hammer curl|Cross-body hammer curl|Seated hammer curl|Rope hammer curl|Kettlebell hammer curl","Use a thumbs-up grip.")
teach("Cross-body hammer curl","Curl toward the opposite shoulder.")
teach("Preacher curl|Dumbbell preacher curl|Barbell preacher curl|Cable preacher curl|Machine curl","Support upper arms on the sloping pad.")
teach("Incline curl","Recline on an angled bench with arms hanging.")
teach("Concentration curl","Sit and brace the working elbow inside the thigh.")
teach("Spider curl","Lie chest down on a sloped bench.")
teach("Reverse dumbbell curl|Reverse curl|Cable reverse curl","Keep palms facing down.")
teach("Bayesian curl","Face away from a low cable with the upper arm slightly behind you.")
teach("High cable curl","Stand between high pulleys with upper arms out to the sides.")
teach("Leg press calf raise|Hack squat calf raise","Use the platform edge with the machine safeties set.")
teach("Seated calf raise|Single-leg seated calf raise|Bent-knee calf raise|Seated dumbbell calf raise|Bent-knee dumbbell calf raise","Keep knees bent throughout.")
teach("Donkey calf raise|Pike calf raise","Hinge forward with hands on a stable support.")
teach("Deficit calf raise","Use a secure step to let heels descend below toes.")
teach("Hanging leg raise","Keep legs long as you raise them.")
teach("Kettlebell clean and press","After the clean, press overhead and return to shoulder level before the next swing.")
teach("Ring push-up","Use stable suspended handles set close to the ground.")
teach("Weighted vest push-up","Secure the vest before starting.")
const hangName='Dead hang'
const hangCue='Use a fixed, weight-rated pull-up bar and a stable step. Wrap thumbs around the bar with hands shoulder-width apart. Keep wrists straight and shoulders controlled. Lift feet clear without jumping, breathe and step down before grip fails. Stop for pain, numbness or tingling. Use a rated belt or vest for any added load.'
const isHang=x=>x?.name===hangName&&!!special(x)
function homeMove(name,m,label,cue,main,assist='',minor='',gear='bw'){
 if(db().some(x=>x.name===name))return
 specialty(name,m,'Bodyweight',gear,label,cue)
 profile(name,main,assist,minor)
 let p=anatomyKey({name})
 p.groups=muscles.map(()=>0)
 for(let [k,v] of Object.entries(p.doses)){
 let g=atlas[k].group
 if(g!==null)p.groups[g]=Math.max(p.groups[g],v)
 }
 p.search=Object.keys(p.doses).map(k=>atlas[k].name).join(' ')
}
homeMove(hangName,6,'Grip · timed hold',hangCue,'fg','wf','','pull')
homeMove('Prone W raise',1,'Upper back','Lie face down with elbows bent in a W. Draw shoulder blades together and lift hands and elbows a little. Pause, then lower slowly.','tt rh dp','inf tm tl')
homeMove('Prone floor pulldown',1,'Back','Lie face down with arms reaching overhead. Lift hands slightly and pull elbows toward your ribs. Squeeze, then reach forward and lower.','lat','ter tl rh')
homeMove('Self-resisted lateral raise',5,'Shoulders','Place the other hand above the working elbow. Raise the arm out and slightly forward against gentle downward pressure. Lower slowly.','dm','su tu')
homeMove('Self-resisted external rotation',5,'Shoulder rotation','Keep elbow by your side at 90 degrees. Resist the back of the hand with your other palm as you rotate outward, then return.','inf tm','dp')
homeMove('Self-resisted internal rotation',5,'Shoulder rotation','With elbow tucked and bent 90 degrees, press your palm inward against the other hand. Move toward your belly slowly and return.','sc')
homeMove('Self-resisted shrug',1,'Shoulder blade','Rest the opposite palm on your shoulder. Shrug gently against light hand pressure, then lower without tilting your head.','tu','lev')
homeMove('Self-resisted wrist curl',6,'Forearm','Support your forearm palm up. Press down lightly with the opposite hand as you bend the wrist toward you. Return slowly.','wf')
homeMove('Self-resisted wrist extension',6,'Forearm','Rest your forearm palm down. Raise the back of your hand against light pressure from the other hand, then lower.','we')
homeMove('Self-resisted finger curl',6,'Grip','Rest your forearm palm up. Gently curl fingers against the opposite palm, then open slowly. Avoid forceful squeezing.','fg')
homeMove('Self-resisted pronation',6,'Forearm','Tuck the elbow at 90 degrees. Use the opposite hand to gently resist as you turn the palm downward. Return to neutral.','pro')
homeMove('Self-resisted supination',6,'Forearm','Tuck the elbow at 90 degrees. Use the opposite hand to gently resist as you turn the palm upward. Return to neutral.','sup','bi')
homeMove('Self-resisted ankle inversion',8,'Ankle','Sit and brace the inside edge of the working foot against the other foot. Gently turn the sole inward against resistance, then release.','tp','ti')
homeMove('Self-resisted ankle eversion',8,'Ankle','Sit with the outside of the working foot against your hand. Gently turn the sole out against light resistance and return.','fl fb')
homeMove('Self-resisted knee extension',2,'Knee extension','Sit on a sturdy chair. Cross the other ankle in front of the working ankle. Straighten the working knee against gentle resistance, then bend slowly.','rf vl vm vi')
homeMove('Self-resisted leg curl',3,'Knee flexion','Sit on a sturdy chair. Place the other ankle behind the working heel. Pull the heel back against gentle resistance and release.','bl st sm bs')
const noKit=x=>fits(x,['bw'])
const searchLift=(x,q)=>(x.name+' '+muscleLabel(x)+' '+gearText(x)+' '+(anatomyKey(x)?.search||'')+(noKit(x)?' bodyweight calisthenics home':'')).toLowerCase().replace(/[\s-]/g,'').includes(q.toLowerCase().replace(/[\s-]/g,'').replace(/(pushup|pullup|deadhang|legcurl)s$/, '$1'))
function instructions(x){
 return howTo.get(x.name)||special(x)?.cue||rule(x).cue||'Custom exercise. Save your technique in My cue under Progression & cues.'
}
function formCard(x){
 return '<article class="technique"><b>'+esc(gearText(x))+'</b><p>'+esc(instructions(x))+'</p>'+(rule(x).cue&&howTo.has(x.name)?'<small>My cue · '+esc(rule(x).cue)+'</small>':'')+'</article>'
}
function showForm(i,live=false){
 let x=live?d.active.items[i]:db()[i]
 popup(x.name,formCard(x)+doseCard(x)+btn('Done','modal.close()','full primary'))
}
function practiceTools(x,i){
 let split=x.sets.some(s=>s.pair&&!s.done)
 return '<div class="row">'+btn('How to','showForm('+i+',true)')+(isHang(x)?'':btn(split?'Combine sides':'Split L / R','splitWork('+i+')'))+'</div>'+
 (x.sets.some(s=>s.pair)?'<small>Log both sides to earn one set. Enter the load for that side. Use only equipment designed for single-side work.</small>':'')
}
function splitWork(i){
 let x=d.active.items[i]
 if(isHang(x))return
 let pending=x.sets.filter(s=>!s.done&&!s.warm)
 if(!pending.length)return say('Add a work set first')
 if(pending.some(s=>s.began))return say('Finish timing this set first')
 if(pending.some(s=>s.pair)){
 let pairs=pending.filter(s=>s.pair&&s.side===1).map(l=>[l,pending.find(s=>s.pair===l.pair&&s.side===2)]).filter(a=>a[1])
 if(!pairs.length)return say('Finish the remaining side. Logged sets stay unchanged.')
 if(pairs.some(([a,b])=>a.w!==b.w||a.r!==b.r||a.rir!==b.rir||a.kind!==b.kind||a.help!==b.help)&&!confirm('Sides differ. Keep left-side values for each combined pair?'))return
 for(let [l,r] of pairs){
 x.sets.splice(x.sets.indexOf(r),1)
 if(sharedStack(x)&&!l.weightEdited)l.w=capWeight(x,l.w*2)
 delete l.startWeight
 l.side=0;l.pieces=l.oldPieces??defaultPieces(x);delete l.oldPieces;delete l.pair
 }
 }else{
 let pair=Math.max(0,...x.sets.map(s=>+s.pair||0))
 if(!pending.some(s=>!s.side))return say('These sets already have sides')
 x.sets=x.sets.flatMap(s=>{
 if(s.done||s.warm||s.side)return [s]
 pair++
 return expandPair(x,s,pair)
 })
 }
 save();render()
}
function hangExercise(x,n){
 return {...x,sets:Array.from({length:n},()=>({w:0,r:1,seconds:10,hold:true,rir:'',done:false})),goal:d.goal,load:0,note:'',heavy:false,reason:'Manual timed hold'}
}
function hangLoad(h,s){
 let bw=weighAt(h,s)
 return bw?+(bw+s.w).toFixed(2)+' '+d.unit+' total':'Body weight unknown · add a weigh-in'
}
function hangUI(h,x,i){
 return '<p>100% body weight plus extra load. Use a secure bar. Set your own time and step down before grip fails.</p><small>5 seconds to get ready. Log only the seconds actually held. Timed holds stay separate from lifting volume.</small>'+
 x.sets.map((s,j)=>'<article><b>Hold '+(j+1)+' · <span id="net'+i+'_'+j+'">'+hangLoad(h,s)+'</span></b><div class="row">'+['w','seconds'].map(k=>'<label>'+(k==='w'?'Extra '+d.unit:'Seconds')+'<input type="number" min="'+(k==='w'?0:1)+'" step="'+(k==='w'?'any':1)+'" value="'+s[k]+'" '+(s.done||s.hangStart?'disabled':'')+' oninput="setval('+i+','+j+',\''+k+'\',this);document.getElementById(\'net'+i+'_'+j+'\').textContent=hangLoad(d.active,d.active.items['+i+'].sets['+j+'])"></label>').join('')+'</div><div class="row">'+(s.done?'':btn('<span id="hang'+i+'_'+j+'">'+(s.hangStart?'Stop':'Start timer')+'</span>','runHold('+i+','+j+')'))+setAction(x,s,i,j)+'</div></article>').join('')+btn('+ Hold','addSet('+i+')','full')
}
function runHold(i,j){
 let h=d.active,x=h.items[i],s=x.sets[j]
 if(s.hangStart){
 let elapsed=Math.floor((Date.now()-s.hangStart)/1000)
 if(elapsed>0)s.seconds=Math.min(s.seconds,elapsed)
 delete s.hangStart;delete s.went;chirp(true)
 }else{
 if(h.paused||conflictText(x)||!s.seconds||s.done)return say('Check time, availability and session status')
 if(h.items.some(y=>y.sets.some(t=>t.hangStart)))return say('Finish the current hold first')
 s.hangStart=Date.now()+5000;chirp()
 }
 save();render();holdTick()
}
function holdTick(){
 d.active?.items.forEach((x,i)=>{
 if(!isHang(x))return
 x.sets.forEach((s,j)=>{
 if(!s.hangStart)return
 let delta=(Date.now()-s.hangStart)/1000,el=$('hang'+i+'_'+j)
 if(delta>=s.seconds||d.active.paused){
 delete s.hangStart;delete s.went;chirp(true);save();render();return
 }
 if(delta>=0&&!s.went){chirp();s.went=true}
 if(el)el.textContent=delta<0?'Ready '+Math.ceil(-delta)+' · Cancel':clock(Math.ceil(s.seconds-delta))+' · Stop'
 })
 })
}
setInterval(holdTick,250)
function manualAllowed(x){return allowed(x)||noKit(x)&&!d.excluded.includes(x.name)}
function manualEligible(x){return manualAllowed(x)&&!conflicts(x).length&&!ptProtect(x)}
function freshWork(s){
 let {w,r,warm,kind,side,help,pieces,unloaded,bwPct,pair,oldPieces,hold,intent,aimPct}=s
 return {w,r,warm,kind,side,help,pieces,unloaded,bwPct,pair,oldPieces,hold,intent,aimPct,seconds:hold?s.seconds:undefined,done:false,rir:''}
}
teach('Single-leg hinge|Single-leg press|Single-leg seated curl|Single-leg lying curl|Single-leg sliding curl|Single-leg bridge|Single-leg hip thrust|Single-leg calf raise|Single-leg seated calf raise|Unilateral dumbbell calf raise|Kettlebell single-leg calf raise','Work one leg at a time. Keep the other leg clear and switch after the set.')
teach('Single-arm chest press|Single-arm cable fly|Single-arm row|Single-arm pulldown|Single-arm band row|Single-arm landmine press|Single-arm overhead press|Single-arm cable curl|Single-arm pushdown|Single-arm overhead extension|Single-arm kettlebell floor press|Single-arm kettlebell row|Single-arm kettlebell swing','Use one arm, resist turning your trunk and repeat on the other side.')
teach('Seated leg curl|Single-leg seated curl','Fasten the thigh restraint and start with the roller behind the lower leg.')
teach('Leg press calf raise|Hack squat calf raise','Keep knees softly extended and move only at the ankles.')
teach('Dumbbell dead bug','Hold the weight above your chest while extending one leg at a time.')
teach('Dumbbell hip thrust|Barbell bridge|Kettlebell glute bridge','Secure the weight across your hip crease with both hands.')
teach('Diamond push-up|Close-hand push-up|Close-grip knee push-up','Keep elbows close to the torso as you lower.')
teach('Kneeling landmine press','Begin in a stable kneeling position facing the anchor.')
teach('Dumbbell good morning|Kettlebell good morning|Weighted crunch|Weighted sit-up','Hold the weight close to the chest.')
teach('Incline rear fly','Lie chest down against the angled bench.')
teach('Smith squat|Smith split squat|Smith lunge|Smith hip thrust|Smith calf raise','Set mechanical stops and practice unlocking and re-racking with the empty bar.')
function detailOnly(x){
 return !!special(x)&&anatomyKey(x)?.groups[x.m]!==1
}
