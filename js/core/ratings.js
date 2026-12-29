// Setlog hypertrophy matrix, 2026-12-30. Keyed by original seed ID, independent of role assignments.
// Each muscle entry contains the tier, confidence in the expected response, and selection rationale.
export const ratings = {
  "x-bench-press-barbell": { setup: "Small loading steps and a consistent touch point make the flat press easy to progress.", muscles: {
    chest: ["S","High","Flat bench training has repeatedly increased pec size. The connected bar makes small load increases and consistent touch depth practical."],
    front: ["B","Moderate","Shoulder flexion assists the press. Chest or triceps often end the set first."],
    triceps: ["B","Moderate","Elbow extension contributes heavily. Pressing alone can undertrain the long head."],
    upper: ["B","Low","Upper fibers assist the flat press, but an incline has a better case for regional emphasis."],
  } },
  "x-bench-press-dumbbell": { setup: "Independent hands allow a deeper start if comfortable. Setup can limit heavy sets.", muscles: {
    chest: ["S","Moderate","Independent hands allow a comfortable loaded opening. Direct comparison with a fly supports chest growth. Heavy dumbbell setup can cap progression."],
    front: ["B","Low","Shoulder flexion assists the press. Chest or triceps often end the set first."],
    triceps: ["B","Low","Elbow extension contributes heavily. Pressing alone can undertrain the long head."],
    upper: ["B","Low","Upper fibers assist the flat press, but an incline has a better case for regional emphasis."],
  } },
  "x-bench-press-smith-machine": { setup: "Align the bench with the fixed track so the bottom stays comfortable.", muscles: {
    chest: ["S","Moderate","A fitted rail allows hard horizontal pressing without balancing the bar. Measured pec growth supports this setup. No rail advantage is proven."],
    front: ["B","Low","Shoulder flexion assists the press. Chest or triceps often end the set first."],
    triceps: ["B","Low","Elbow extension contributes heavily. Pressing alone can undertrain the long head."],
    upper: ["B","Moderate","Upper fibers assist the flat press, but an incline has a better case for regional emphasis."],
  } },
  "x-incline-bench-press-barbell": { setup: "Keep the incline consistent. Steeper angles favor shoulder flexion.", muscles: {
    chest: ["A","Low","Strong adduction remains, although more of the demand shifts toward shoulder flexion."],
    front: ["A","Low","An upward press loads the anterior deltoid well. Steeper angles increase the shoulder demand."],
    triceps: ["B","Low","Elbow extension helps finish the press, with no assurance the long head limits the set."],
    upper: ["S","Moderate","A moderate incline combines flexion and adduction with easy loading. Regional evidence comes from a guided bar, so transfer to free weights is indirect."],
  } },
  "x-incline-bench-press-dumbbell": { setup: "Independent hands accommodate different shoulder paths. Setup costs more effort.", muscles: {
    chest: ["A","Low","Strong adduction remains, although more of the demand shifts toward shoulder flexion."],
    front: ["A","Low","An upward press loads the anterior deltoid well. Steeper angles increase the shoulder demand."],
    triceps: ["B","Low","Elbow extension helps finish the press, with no assurance the long head limits the set."],
    upper: ["S","Moderate","Independent hand paths permit a comfortable loaded opening on an incline. Regional support comes from pressing on a Smith machine."],
  } },
  "x-incline-bench-press-smith-machine": { setup: "The incline trial used a 44° Smith setup. That angle is not a universal optimum.", muscles: {
    chest: ["A","Moderate","Strong adduction remains, although more of the demand shifts toward shoulder flexion."],
    front: ["A","Low","An upward press loads the anterior deltoid well. Steeper angles increase the shoulder demand."],
    triceps: ["B","Low","Elbow extension helps finish the press, with no assurance the long head limits the set."],
    upper: ["S","Moderate","The guided incline press improved thickness at an upper measurement site more than flat pressing. This is limited evidence for a regional preference."],
  } },
  "x-decline-bench-press-barbell": { setup: "Decline requires secure leg support and consistent touch depth.", muscles: {
    chest: ["A","Low","Heavy pressing is feasible, though the decline can shorten the available bottom range."],
    front: ["C","Low","Less shoulder elevation makes this a weak choice for focused front-delt work."],
    triceps: ["B","Low","Elbow extension carries part of the load and shares the endpoint with the pecs."],
    upper: ["C","Low","The downward path offers little reason to choose this angle for clavicular emphasis."],
  } },
  "x-decline-bench-press-dumbbell": { setup: "Use matched arm paths. Entry and exit can be the limiting step.", muscles: {
    chest: ["A","Low","Heavy pressing is feasible, though the decline can shorten the available bottom range."],
    front: ["C","Low","Less shoulder elevation makes this a weak choice for focused front-delt work."],
    triceps: ["B","Low","Elbow extension carries part of the load and shares the endpoint with the pecs."],
    upper: ["C","Low","The downward path offers little reason to choose this angle for clavicular emphasis."],
  } },
  "x-floor-press-barbell": { setup: "Upper arms stop at the floor. A pause makes the shortened range repeatable.", muscles: {
    chest: ["B","Low","The floor limits shoulder extension at the bottom, trading some loaded chest excursion for a fixed stop."],
    front: ["C","Low","The upper arm meets the floor before a deeper stretch is available."],
    triceps: ["B","Low","The upper portion retains elbow extension, although the floor removes some elbow travel."],
  } },
  "x-chest-press-machine": { setup: "Assume the handles allow a deep start and the seat fits the lifter.", muscles: {
    chest: ["S","Low","A backrest and adjustable handles can make the pecs the main limiter during horizontal pressing. S assumes adequate depth and a path that fits."],
    front: ["B","Low","Shoulder flexion assists the press. Chest or triceps often end the set first."],
    triceps: ["B","Low","Elbow extension contributes heavily. Pressing alone can undertrain the long head."],
    upper: ["B","Low","Upper fibers assist the flat press, but an incline has a better case for regional emphasis."],
  } },
  "x-incline-chest-press-machine": { setup: "Check that the upward path still crosses the upper chest rather than becoming overhead work.", muscles: {
    chest: ["A","Low","Strong adduction remains, although more of the demand shifts toward shoulder flexion."],
    front: ["A","Low","An upward press loads the anterior deltoid well. Steeper angles increase the shoulder demand."],
    triceps: ["B","Low","Elbow extension helps finish the press, with no assurance the long head limits the set."],
    upper: ["S","Moderate","A suitable inclined track permits loaded upward adduction with low balancing demands. Support comes indirectly from a guided incline press."],
  } },
  "x-chest-fly-dumbbell": { setup: "Gravity loads the open position most. Keep a small, fixed elbow bend.", muscles: {
    chest: ["S","Moderate","A near-fixed elbow keeps elbow extensors from limiting the set. The open position is demanding and measured growth was similar to the dumbbell press."],
    front: ["C","Low","The front delt assists horizontal adduction, but a forward raise loads its flexion function more directly."],
  } },
  "x-incline-chest-fly-dumbbell": { setup: "Use a modest incline. The dumbbells give little resistance when stacked over the shoulders.", muscles: {
    chest: ["A","Low","Adduction still loads the pecs. A steep low-to-high path emphasizes shoulder flexion."],
    front: ["B","Low","The upward arc needs shoulder flexion, but the pecs share the effort."],
    upper: ["A","Low","An upward and inward arc is mechanically plausible for clavicular emphasis. Press data only support the general direction."],
  } },
  "x-chest-fly-machine": { setup: "Pec deck. Set the starting position to allow a controlled open stretch.", muscles: {
    chest: ["S","Low","A pec deck stabilizes the torso and loads horizontal adduction without elbow extension. S depends on resistance near the open position."],
    front: ["C","Low","The front delt assists horizontal adduction, but a forward raise loads its flexion function more directly."],
  } },
  "x-cable-crossover-cable": { setup: "Assume a chest-height crossover with a stable stance and repeatable cable angle.", muscles: {
    chest: ["S","Low","Cable direction can preserve adduction torque into the closed position. S assumes a stance that permits hard chest work without torso movement."],
    front: ["C","Low","The front delt assists horizontal adduction, but a forward raise loads its flexion function more directly."],
  } },
  "x-low-cable-fly-cable": { setup: "Assume low-to-high travel. A steep raise reduces the closing component.", muscles: {
    chest: ["B","Low","Adduction still loads the pecs. A steep low-to-high path emphasizes shoulder flexion."],
    front: ["B","Low","The upward arc needs shoulder flexion, but the pecs share the effort."],
    upper: ["A","Low","An upward and inward arc is mechanically plausible for clavicular emphasis. Press data only support the general direction."],
  } },
  "x-pullover-dumbbell": { setup: "A stable rib cage prevents trunk extension from supplying apparent shoulder range.", muscles: {
    chest: ["C","Low","The pecs can extend an elevated arm, but other shoulder extensors share the work."],
    lats: ["B","Low","Shoulder extension from overhead loads the lats early. The dumbbell loses leverage near vertical."],
    triceps: ["C","Very low","The long head helps move the shoulder while the elbow angle stays nearly fixed."],
  } },
  "x-push-up": { setup: "Elevate difficulty as needed. An easy set loses value even with good technique.", muscles: {
    chest: ["A","Moderate","Pressing can grow the pecs when resistance is sufficient. Hand elevation and body mass set the practical load."],
    front: ["B","Low","Shoulder flexion assists each rep. The press angle changes how much load it carries."],
    serratus: ["B","Low","Scapular protraction works against body weight. The deliberate extra reach in a plus variation makes it a direct target."],
    triceps: ["B","Moderate","Elbow extension contributes, but chest fatigue and bodyweight scaling constrain the dose."],
  } },
  "x-incline-push-up": { setup: "Hands elevated. Useful for scaling down, with a lower resistance ceiling.", muscles: {
    chest: ["B","Low","Pressing can grow the pecs when resistance is sufficient. Hand elevation and body mass set the practical load."],
    front: ["C","Low","Shoulder flexion assists each rep. The press angle changes how much load it carries."],
    serratus: ["B","Low","Scapular protraction works against body weight. The deliberate extra reach in a plus variation makes it a direct target."],
    triceps: ["C","Low","Elbow extension contributes, but chest fatigue and bodyweight scaling constrain the dose."],
  } },
  "x-decline-push-up": { setup: "Feet elevated. Stop short of a pike if upper chest is the goal.", muscles: {
    chest: ["A","Low","Pressing can grow the pecs when resistance is sufficient. Hand elevation and body mass set the practical load."],
    front: ["B","Low","Shoulder flexion assists each rep. The press angle changes how much load it carries."],
    serratus: ["B","Low","Scapular protraction works against body weight. The deliberate extra reach in a plus variation makes it a direct target."],
    triceps: ["B","Low","Elbow extension contributes, but chest fatigue and bodyweight scaling constrain the dose."],
    upper: ["A","Low","Elevating the feet changes the pressing angle toward clavicular work. Incline press findings are indirect here."],
  } },
  "x-push-up-weighted": { setup: "Hold a vest or plate position constant. Avoid shortening the bottom.", muscles: {
    chest: ["A","Low","Pressing can grow the pecs when resistance is sufficient. Hand elevation and body mass set the practical load."],
    front: ["B","Low","Shoulder flexion assists each rep. The press angle changes how much load it carries."],
    serratus: ["B","Low","Scapular protraction works against body weight. The deliberate extra reach in a plus variation makes it a direct target."],
    triceps: ["B","Low","Elbow extension contributes, but chest fatigue and bodyweight scaling constrain the dose."],
  } },
  "x-chest-dip": { setup: "Forward lean and comfortable depth distinguish the chest dip.", muscles: {
    chest: ["A","Low","Forward lean and comfortable shoulder extension can load the pecs deeply. Individual depth tolerance matters."],
    front: ["B","Low","Bringing the arm forward from behind the torso loads the front delt. Chest fatigue may dominate."],
    triceps: ["B","Low","Elbows straighten under load, although torso angle shifts effort toward the chest."],
  } },
  "x-chest-dip-weighted": { setup: "Progress with small increments while keeping forward lean and depth.", muscles: {
    chest: ["A","Low","Forward lean and comfortable shoulder extension can load the pecs deeply. Individual depth tolerance matters."],
    front: ["B","Low","Bringing the arm forward from behind the torso loads the front delt. Chest fatigue may dominate."],
    triceps: ["B","Low","Elbows straighten under load, although torso angle shifts effort toward the chest."],
  } },
  "x-chest-dip-assisted": { setup: "Reduce assistance as strength improves. Keep the same torso angle.", muscles: {
    chest: ["A","Low","Forward lean and comfortable shoulder extension can load the pecs deeply. Individual depth tolerance matters."],
    front: ["B","Low","Bringing the arm forward from behind the torso loads the front delt. Chest fatigue may dominate."],
    triceps: ["B","Low","Elbows straighten under load, although torso angle shifts effort toward the chest."],
  } },
  "x-deadlift-barbell": { setup: "Floor start gives high whole-body demand. Gripping and trunk fatigue can intervene.", muscles: {
    glutes: ["A","Low","Hip extension is heavily loaded. Grip and trunk demands can limit the work before glute fatigue."],
    grip: ["B","Low","Heavy unstrapped holds challenge the finger flexors. The rest of the lift costs considerable effort."],
    hams: ["B","Low","Simultaneous knee and hip extension reduces length change across the two-joint hamstrings."],
    quads: ["C","Low","Knee extension drives the start. An upright stance permits more knee contribution than a hip-dominant pull."],
    spine: ["B","Low","The erectors resist a large flexion moment, but much of the work is static and shared."],
    traps: ["C","Low","The load pulls the shoulders down. Sustained support offers little active elevation."],
  } },
  "x-sumo-deadlift-barbell": { setup: "Wide stance and more upright torso change hip and knee demands.", muscles: {
    inner: ["B","Low","A wide stance and hip extension recruit adductor magnus, with limited direct adduction."],
    glutes: ["A","Low","Hip extension is heavily loaded. Grip and trunk demands can limit the work before glute fatigue."],
    grip: ["B","Low","Heavy unstrapped holds challenge the finger flexors. The rest of the lift costs considerable effort."],
    hams: ["C","Low","Simultaneous knee and hip extension reduces length change across the two-joint hamstrings."],
    quads: ["B","Low","Knee extension drives the start. An upright stance permits more knee contribution than a hip-dominant pull."],
    spine: ["B","Low","The erectors resist a large flexion moment, but much of the work is static and shared."],
    traps: ["C","Low","The load pulls the shoulders down. Sustained support offers little active elevation."],
  } },
  "x-deadlift-trap-bar": { setup: "Handle height matters. A deep start generally allows more knee contribution.", muscles: {
    glutes: ["A","Low","Hip extension is heavily loaded. Grip and trunk demands can limit the work before glute fatigue."],
    grip: ["B","Low","Heavy unstrapped holds challenge the finger flexors. The rest of the lift costs considerable effort."],
    hams: ["C","Low","Simultaneous knee and hip extension reduces length change across the two-joint hamstrings."],
    quads: ["B","Low","Knee extension drives the start. An upright stance permits more knee contribution than a hip-dominant pull."],
    spine: ["B","Low","The erectors resist a large flexion moment, but much of the work is static and shared."],
    traps: ["C","Low","The load pulls the shoulders down. Sustained support offers little active elevation."],
  } },
  "x-deadlift-dumbbell": { setup: "Dumbbells permit an individual path, with smaller available loads in many gyms.", muscles: {
    glutes: ["B","Low","Hip extension is heavily loaded. Grip and trunk demands can limit the work before glute fatigue."],
    grip: ["B","Low","Heavy unstrapped holds challenge the finger flexors. The rest of the lift costs considerable effort."],
    hams: ["B","Low","Simultaneous knee and hip extension reduces length change across the two-joint hamstrings."],
    quads: ["C","Low","Knee extension drives the start. An upright stance permits more knee contribution than a hip-dominant pull."],
    spine: ["B","Low","The erectors resist a large flexion moment, but much of the work is static and shared."],
    traps: ["C","Low","The load pulls the shoulders down. Sustained support offers little active elevation."],
  } },
  "x-rack-pull-barbell": { setup: "Pin height sets the working range. Assume a pull from just below the knee.", muscles: {
    glutes: ["C","Low","Only the final part of hip extension remains, with little loading in deep flexion."],
    grip: ["B","Low","Pins allow heavy holds, but loading the trunk adds cost to dedicated grip work."],
    hams: ["C","Low","The short hinge limits length change while other muscles drive lockout."],
    spine: ["B","Low","A heavy static trunk demand is possible, but high pins reduce the lever and excursion."],
    traps: ["C","Low","Heavy shoulder support is possible at high whole-body cost with little elevation."],
  } },
  "x-bent-over-row-barbell": { setup: "Hold trunk angle stable. Low-back fatigue can cut the set short.", muscles: {
    biceps: ["C","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["B","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["B","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["C","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
    spine: ["C","Low","Holding the torso in a hinge challenges the erectors without much shortening or lengthening."],
  } },
  "x-pendlay-row-barbell": { setup: "Each rep starts from rest. Explosive intent makes the loaded lowering phase variable.", muscles: {
    biceps: ["C","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["B","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["B","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["C","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
    spine: ["C","Low","Holding the torso in a hinge challenges the erectors without much shortening or lengthening."],
  } },
  "x-bent-over-one-arm-row-dumbbell": { setup: "Brace with one hand and avoid turning a trunk twist into extra range.", muscles: {
    biceps: ["B","Low","Elbow flexion assists the pull. A small row trial favored curls for overall elbow-flexor growth."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["A","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["B","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["C","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-chest-supported-row-dumbbell": { setup: "Support should leave room for the shoulder blades to glide forward.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["A","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["A","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["B","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-t-bar-row": { setup: "Assume an unsupported T-bar. Use the dedicated chest-supported entry for the padded version.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["A","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["B","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["B","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
    spine: ["C","Low","Holding the torso in a hinge challenges the erectors without much shortening or lengthening."],
  } },
  "x-seated-row-cable": { setup: "Allow a forward reach without rocking back to complete the rep.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["A","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["A","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["B","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-seated-row-machine": { setup: "Adjust the seat and pad for a full reach. Handle geometry determines elbow path.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["A","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["A","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["B","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-lat-pulldown-cable": { setup: "A comfortable grip and vertical forearm matter more than maximum grip width.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    lats: ["S","Low","Scalable cable resistance and a thigh pad allow loaded overhead adduction. Grip width has no established hypertrophy advantage."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-lat-pulldown-close-grip-cable": { setup: "Close handles encourage a tucked path. Elbow flexors can limit the set.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    lats: ["S","Low","A close handle allows a tucked arm path and progressive shoulder extension from overhead. Elbow flexors may limit the last reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-lat-pulldown-machine": { setup: "Assume a machine that allows full overhead reach and a comfortable arm path.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    lats: ["S","Low","A guided pull can provide heavy adduction without torso sway. The machine must allow an overhead start and a comfortable elbow path."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-straight-arm-pulldown-cable": { setup: "Low elbow bend throughout. Cable angle controls the overhead torque.", muscles: {
    chest: ["C","Low","The pecs can help extend an elevated arm. The cable or machine path determines the demand."],
    lats: ["A","Low","A long lever resists shoulder extension while reducing elbow-flexor demands. The resistance arc matters."],
    triceps: ["C","Very low","The long head assists shoulder extension, but the fixed elbow leaves the other heads little dynamic work."],
  } },
  "x-pull-up": { setup: "Body weight is the starting load. Grip or insufficient reps can limit work.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    grip: ["C","Low","The fingers sustain an unstrapped bodyweight hold. Pulling capacity usually ends the set before isolated grip fatigue."],
    lats: ["A","Low","Overhead pulling gives the lats a large working arc. Body weight or assistance sets the loading range. Grip or elbow flexors can limit effective reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-pull-up-weighted": { setup: "Add resistance only while preserving overhead reach and height at the top.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    grip: ["C","Low","The fingers sustain an unstrapped bodyweight hold. Pulling capacity usually ends the set before isolated grip fatigue."],
    lats: ["S","Low","Adjustable external load permits long-term progression from an overhead start. Grip or elbow flexors can limit effective reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-pull-up-assisted": { setup: "Counterweight allows hard reps even when full body weight is too heavy.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    lats: ["A","Low","Overhead pulling gives the lats a large working arc. Body weight or assistance sets the loading range. Grip or elbow flexors can limit effective reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-chin-up": { setup: "Supinated grip increases the elbow-flexion opportunity if tolerated.", muscles: {
    biceps: ["A","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    grip: ["C","Low","The fingers sustain an unstrapped bodyweight hold. Pulling capacity usually ends the set before isolated grip fatigue."],
    lats: ["A","Low","Overhead pulling gives the lats a large working arc. Body weight or assistance sets the loading range. Grip or elbow flexors can limit effective reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-chin-up-weighted": { setup: "Keep a stable shoulder range as load rises. Supination must remain comfortable.", muscles: {
    biceps: ["A","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    grip: ["C","Low","The fingers sustain an unstrapped bodyweight hold. Pulling capacity usually ends the set before isolated grip fatigue."],
    lats: ["S","Low","Adjustable external load permits long-term progression from an overhead start. Grip or elbow flexors can limit effective reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-chin-up-assisted": { setup: "Assistance helps scale the palms-up pull. Record the counterweight.", muscles: {
    biceps: ["A","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    lats: ["A","Low","Overhead pulling gives the lats a large working arc. Body weight or assistance sets the loading range. Grip or elbow flexors can limit effective reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-inverted-row": { setup: "Foot position determines load. Body rigidity and available height limit progression.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["B","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["B","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["B","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-back-extension": { setup: "Assume a bodyweight hip hinge on a bench. A rigid back shifts emphasis to the hips.", muscles: {
    glutes: ["B","Low","Hip extension loads the glutes when the pelvis can move. Restraint or a static hold reduces this contribution."],
    hams: ["B","Low","A hip hinge recruits the two-joint hamstrings. Fixing the pelvis limits the relevant excursion."],
    spine: ["B","Low","Pelvic support and controlled spinal excursion make the erectors easier to target. A rigid hinge mainly trains them isometrically."],
  } },
  "x-back-extension-weighted": { setup: "Load placement on the chest changes torque. Distinguish hip motion from spinal motion.", muscles: {
    glutes: ["A","Low","Hip extension loads the glutes when the pelvis can move. Restraint or a static hold reduces this contribution."],
    hams: ["B","Low","A hip hinge recruits the two-joint hamstrings. Fixing the pelvis limits the relevant excursion."],
    spine: ["A","Low","Pelvic support and controlled spinal excursion make the erectors easier to target. A rigid hinge mainly trains them isometrically."],
  } },
  "x-back-extension-machine": { setup: "Assume a generic back pad. Confirm whether the pelvis is fixed before grading higher.", muscles: {
    glutes: ["C","Low","Hip extension loads the glutes when the pelvis can move. Restraint or a static hold reduces this contribution."],
    hams: ["C","Low","A hip hinge recruits the two-joint hamstrings. Fixing the pelvis limits the relevant excursion."],
    spine: ["A","Low","Pelvic support and controlled spinal excursion make the erectors easier to target. A rigid hinge mainly trains them isometrically."],
  } },
  "x-shrug-barbell": { setup: "Bar in front can restrict shoulder travel. Grip assistance changes the hand stimulus.", muscles: {
    grip: ["B","Low","Unstrapped support can tax the fingers, though the hands work statically and straps reduce this demand."],
    traps: ["S","Low","Elevation against resistance directly challenges the upper traps. The shoulder must be free to move."],
  } },
  "x-shrug-dumbbell": { setup: "Side handles permit independent shoulder paths. Grip can become the limiter.", muscles: {
    grip: ["B","Low","Unstrapped support can tax the fingers, though the hands work statically and straps reduce this demand."],
    traps: ["S","Low","Elevation against resistance directly challenges the upper traps. The shoulder must be free to move."],
  } },
  "x-overhead-press-barbell": { setup: "A fixed bar and standing trunk create bracing demands.", muscles: {
    front: ["B","Low","The front delt elevates the arm against load. Stable support helps keep balance and trunk work from ending the set."],
    side: ["B","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["B","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-overhead-press-dumbbell": { setup: "Independent dumbbells add balance demands. Avoid excessive backward lean.", muscles: {
    front: ["B","Low","The front delt elevates the arm against load. Stable support helps keep balance and trunk work from ending the set."],
    side: ["B","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["B","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-seated-overhead-press-dumbbell": { setup: "A backrest limits trunk contribution. Starting heavy dumbbells can be difficult.", muscles: {
    front: ["A","Low","The front delt elevates the arm against load. Stable support helps keep balance and trunk work from ending the set."],
    side: ["B","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["B","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-seated-overhead-press-barbell": { setup: "The seat removes leg drive. The connected grip still constrains shoulder path.", muscles: {
    front: ["A","Low","The front delt elevates the arm against load. Stable support helps keep balance and trunk work from ending the set."],
    side: ["B","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["B","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-shoulder-press-machine": { setup: "Assume a backrest, useful bottom range and a handle path the shoulders tolerate.", muscles: {
    front: ["S","Low","A well-fitting supported press loads shoulder elevation from the bottom and makes small load changes practical without a balance bottleneck."],
    side: ["B","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["B","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-shoulder-press-smith-machine": { setup: "Align seat and rail before loading. Torso support allows steady progression.", muscles: {
    front: ["S","Low","A backrest and rail let the front delts drive repeated elevation under increasing load. A rail that forces an awkward path loses this advantage."],
    side: ["B","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["B","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-arnold-press-dumbbell": { setup: "Rotation changes the path without demonstrated extra growth.", muscles: {
    front: ["B","Low","The front delt elevates the arm against load. Stable support helps keep balance and trunk work from ending the set."],
    side: ["B","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["B","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-landmine-press-barbell": { setup: "An angled bar gives a diagonal press. The load changes as the bar rises.", muscles: {
    front: ["B","Low","The diagonal press loads shoulder flexion, but the landmine loses leverage as the bar rises."],
    serratus: ["B","Low","A forward reach at the finish adds protraction. Stopping at elbow lockout reduces that work."],
    triceps: ["B","Low","Elbow extension remains useful despite substantial shoulder assistance."],
    upper: ["C","Low","An upward path engages the clavicular pecs, with less inward motion than incline pressing."],
  } },
  "x-lateral-raise-dumbbell": { setup: "Gravity offers little torque at the bottom. Keep the arc and torso angle repeatable.", muscles: {
    side: ["S","Moderate","Controlled abduction directly loads the lateral delt. Matched-range dumbbell and cable raises produced similar growth."],
    traps: ["C","Low","The scapula rotates as the arm rises. A shrug gives more focused elevation."],
  } },
  "x-lateral-raise-cable": { setup: "Pulley height controls where shoulder torque peaks. A cable alone confers no proven edge.", muscles: {
    side: ["S","Moderate","Controlled abduction directly loads the lateral delt. Matched-range dumbbell and cable raises produced similar growth."],
    traps: ["C","Low","The scapula rotates as the arm rises. A shrug gives more focused elevation."],
  } },
  "x-lateral-raise-machine": { setup: "Set the pivot and pads to allow comfortable abduction and no forced shrug.", muscles: {
    side: ["S","Low","Fitted pads allow hard abduction without gripping weights or balancing the torso. The resistance curve and fit determine how much of the arc is useful."],
    traps: ["C","Low","The scapula rotates as the arm rises. A shrug gives more focused elevation."],
  } },
  "x-front-raise-dumbbell": { setup: "Gravity resists most near horizontal. Avoid swinging through the bottom.", muscles: {
    front: ["B","Low","Shoulder flexion directly loads the front delt. A cable can resist the bottom if its line crosses the arm at an angle."],
    upper: ["C","Low","The clavicular pec assists flexion, but the raise provides little horizontal adduction."],
  } },
  "x-front-raise-cable": { setup: "Standard low cable from in front. Change stance to adjust the resistance angle.", muscles: {
    front: ["A","Low","Shoulder flexion directly loads the front delt. A cable can resist the bottom if its line crosses the arm at an angle."],
    upper: ["C","Low","The clavicular pec assists flexion, but the raise provides little horizontal adduction."],
  } },
  "x-upright-row-barbell": { setup: "Use a comfortable grip and stop at a reproducible elbow height.", muscles: {
    biceps: ["C","Low","Flexion occurs with a pronated grip and short elbow excursion."],
    side: ["B","Low","Raising the elbows out loads abduction, with elbow flexors and traps sharing the effort."],
    traps: ["B","Low","Scapular elevation contributes, but the shoulder and elbow path can limit progression."],
  } },
  "x-upright-row-cable": { setup: "A cable attachment permits more individual wrist positioning.", muscles: {
    biceps: ["C","Low","Flexion occurs with a pronated grip and short elbow excursion."],
    side: ["B","Low","Raising the elbows out loads abduction, with elbow flexors and traps sharing the effort."],
    traps: ["B","Low","Scapular elevation contributes, but the shoulder and elbow path can limit progression."],
  } },
  "x-face-pull-cable": { setup: "Assume a high pull toward the face with some rotation, not a dedicated cuff drill.", muscles: {
    biceps: ["C","Low","The elbow bends under light load while the rear shoulder usually sets the limit."],
    mid: ["B","Low","Retraction is meaningful, but smaller shoulder muscles may fatigue before the scapular retractors."],
    rear: ["B","Low","Pulling the elbows outward loads horizontal abduction. Rotation and retraction share the resistance."],
    cuff: ["B","Low","Active external rotation challenges the posterior cuff. A plain high row provides less rotational resistance."],
  } },
  "x-reverse-fly-dumbbell": { setup: "An unsupported hinge can limit the set. Match the shoulder angle across reps.", muscles: {
    mid: ["B","Low","Retraction assists unless the scapulae are held relatively still. A row allows more direct scapular loading."],
    rear: ["B","Low","Horizontal abduction directly loads the posterior delt. Torso support and a useful starting angle improve targeting."],
  } },
  "x-reverse-fly-machine": { setup: "Reverse pec deck. Let the arms travel forward while the chest remains supported.", muscles: {
    mid: ["B","Low","Retraction assists unless the scapulae are held relatively still. A row allows more direct scapular loading."],
    rear: ["S","Low","Chest support permits loaded horizontal abduction without relying on the lower back. The forward start must allow the rear shoulder to do the work."],
  } },
  "x-reverse-fly-cable": { setup: "Use two cables with the arms starting in front. Compare Cross-Body Cable Reverse Fly for an across-body start.", muscles: {
    mid: ["B","Low","Retraction assists unless the scapulae are held relatively still. A row allows more direct scapular loading."],
    rear: ["S","Low","Opposing cables can load horizontal abduction near the forward start. A stable torso keeps the shoulder driving the movement."],
  } },
  "x-handstand-push-up": { setup: "Balance, wrist loading and head clearance can constrain range.", muscles: {
    front: ["C","Low","The front delt elevates the arm against load. Stable support helps keep balance and trunk work from ending the set."],
    side: ["C","Low","Abduction contributes as the elbows move out, although pressing shares the load with front delts and triceps."],
    triceps: ["C","Low","Elbow extension finishes the lift. Shoulder fatigue can limit the number of challenging elbow extensions."],
    traps: ["C","Low","Scapular upward rotation contributes, with little isolated elevation against the load."],
  } },
  "x-bicep-curl-barbell": { setup: "Straight-bar supination is fixed. Use only a grip that permits comfortable full reps.", muscles: {
    biceps: ["A","Low","Supinated flexion directly loads the biceps. Support, elbow torque and grip comfort matter more than shoulder angle alone."],
    brach: ["B","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-bicep-curl-ez-bar": { setup: "An angled bar offers partial supination. Hold grip width constant.", muscles: {
    biceps: ["A","Low","Supinated flexion directly loads the biceps. Support, elbow torque and grip comfort matter more than shoulder angle alone."],
    brach: ["A","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-bicep-curl-dumbbell": { setup: "Allow each hand to find its own comfortable supinated position.", muscles: {
    biceps: ["A","Low","Supinated flexion directly loads the biceps. Support, elbow torque and grip comfort matter more than shoulder angle alone."],
    brach: ["B","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-bicep-curl-cable": { setup: "Standard arm-at-side cable curl. Resistance depends on pulley distance.", muscles: {
    biceps: ["S","Moderate","A stable arm-at-side position and adjustable cable line support direct elbow flexion and gradual progression. Shoulder extension is optional."],
    brach: ["B","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-bicep-curl-machine": { setup: "Check the pivot and resistance curve. Some machines lose torque near extension.", muscles: {
    biceps: ["A","Low","Supinated flexion directly loads the biceps. Support, elbow torque and grip comfort matter more than shoulder angle alone."],
    brach: ["B","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-hammer-curl-dumbbell": { setup: "Neutral grip can suit limited supination. Gravity peaks around midrange.", muscles: {
    biceps: ["B","Low","The biceps still flexes the elbow, but the neutral grip shares demand with the other flexors."],
    brach: ["S","Low","Neutral elbow flexion gives both muscles substantial work. Grip-specific superiority has not been demonstrated."],
  } },
  "x-hammer-curl-cable": { setup: "Rope or parallel handle. A stable stance keeps the upper arm fixed.", muscles: {
    biceps: ["B","Low","The biceps still flexes the elbow, but the neutral grip shares demand with the other flexors."],
    brach: ["S","Low","Neutral elbow flexion gives both muscles substantial work. Grip-specific superiority has not been demonstrated."],
  } },
  "x-incline-curl-dumbbell": { setup: "Arm behind torso. The dumbbell still has low elbow torque near vertical.", muscles: {
    biceps: ["S","Moderate","Shoulder extension lengthens the biceps. MRI favored incline over dumbbell preacher for biceps volume, even though early elbow torque may be low."],
    brach: ["A","Moderate","Both muscles grew with incline curls, although the dumbbell preacher condition produced greater gains in both."],
  } },
  "x-concentration-curl-dumbbell": { setup: "Brace the elbow against the thigh. Small weight increments can be difficult.", muscles: {
    biceps: ["A","Low","Supinated flexion directly loads the biceps. Support, elbow torque and grip comfort matter more than shoulder angle alone."],
    brach: ["B","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-preacher-curl-barbell": { setup: "Keep the upper arm supported. A straight bar fixes the hand angle.", muscles: {
    biceps: ["A","Low","Supinated flexion directly loads the biceps. Support, elbow torque and grip comfort matter more than shoulder angle alone."],
    brach: ["A","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-preacher-curl-dumbbell": { setup: "Pad support standardizes the upper arm. Each hand can find its own position.", muscles: {
    biceps: ["S","Moderate","Support and early elbow torque enable repeatable hard curls. Biceps grew substantially despite a smaller gain than incline curls in a direct comparison."],
    brach: ["S","Moderate","The pad permits a loaded start. MRI found greater brachialis and brachioradialis growth than with incline dumbbell curls."],
  } },
  "x-preacher-curl-machine": { setup: "The cam and pad determine early resistance. Check bottom torque before assuming an advantage.", muscles: {
    biceps: ["S","Low","A well-fitted pad and cam can load the early and middle curl without shoulder swing. Machine geometry determines whether that assumption holds."],
    brach: ["A","Low","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-reverse-curl-barbell": { setup: "Straight pronated grip makes wrist endurance a common constraint.", muscles: {
    biceps: ["C","Low","Pronation reduces the mechanical advantage of biceps relative to other flexors."],
    brach: ["A","Low","Pronated flexion shifts relative demand away from biceps. Wrist stability can cap the load."],
    grip: ["C","Low","Holding the bar taxes the fingers, usually below dedicated grip loads."],
    ext: ["B","Low","The extensors resist wrist flexion throughout. No active extension is required."],
  } },
  "x-triceps-pushdown-cable": { setup: "Stable elbows at the side. Track the same pulley and bar setup.", muscles: {
    triceps: ["A","Moderate","Stable elbow extension builds the triceps directly. The arm-at-side position gave less growth than overhead work in a direct comparison and remains a strong option."],
  } },
  "x-triceps-pushdown-rope-cable": { setup: "Rope permits independent hand paths. There is no proven growth advantage from spreading it.", muscles: {
    triceps: ["A","Low","Stable elbow extension is easy to progress. The long head starts shorter than in overhead work."],
  } },
  "x-overhead-triceps-extension-cable": { setup: "Choose a cable angle that still resists deep flexion. Overhead tolerance matters.", muscles: {
    triceps: ["S","Moderate","Direct elbow extension with the long head lengthened at the shoulder. MRI favored overhead cable work for the whole triceps, especially the long head."],
  } },
  "x-overhead-triceps-extension-dumbbell": { setup: "Gravity and the shared dumbbell constrain the bottom. Keep elbows comfortable.", muscles: {
    triceps: ["A","Low","Shoulder elevation can lengthen the long head. Support and the resistance angle determine useful tension at elbow flexion."],
  } },
  "x-triceps-extension-machine": { setup: "Check shoulder position and pivot. A pad alone does not imply overhead loading.", muscles: {
    triceps: ["A","Low","Shoulder elevation can lengthen the long head. Support and the resistance angle determine useful tension at elbow flexion."],
  } },
  "x-skullcrusher-barbell": { setup: "Assume a lying barbell extension with stable upper arms. The bar fixes the grip.", muscles: {
    triceps: ["A","Moderate","Shoulder elevation can lengthen the long head. Support and the resistance angle determine useful tension at elbow flexion."],
  } },
  "x-skullcrusher-dumbbell": { setup: "Independent hands allow adjustment. Consistency at the bottom matters.", muscles: {
    triceps: ["A","Low","Shoulder elevation can lengthen the long head. Support and the resistance angle determine useful tension at elbow flexion."],
  } },
  "x-close-grip-bench-press-barbell": { setup: "Narrower than a regular bench, with comfortable wrists. Pressing still involves the chest.", muscles: {
    chest: ["B","Low","Pressing still loads the pecs, but the tucked arm path reduces horizontal adduction."],
    front: ["B","Low","Shoulder flexion assists from the lower position. The narrow pressing path shifts work toward elbow extension."],
    triceps: ["A","Low","A large elbow-extension demand can stimulate the triceps. The shoulder path and chest assistance affect selectivity."],
  } },
  "x-triceps-kickback-dumbbell": { setup: "Keep the arm back and stable. Gravity peaks near lockout.", muscles: {
    triceps: ["B","Low","Elbow extension is direct, but the dumbbell is hardest near lockout and easy at deep flexion."],
  } },
  "x-triceps-dip": { setup: "Upright dip with elbow extension emphasis. Body weight sets the initial load.", muscles: {
    chest: ["B","Low","Pressing still loads the pecs, but the tucked arm path reduces horizontal adduction."],
    front: ["B","Low","Shoulder flexion assists from the lower position. The narrow pressing path shifts work toward elbow extension."],
    triceps: ["A","Low","An upright dip keeps elbow extension demanding. The chest shares the load and shoulder depth tolerance can cap the useful arc."],
  } },
  "x-triceps-dip-weighted": { setup: "Progress the upright dip without shortening the bottom.", muscles: {
    chest: ["B","Low","Pressing still loads the pecs, but the tucked arm path reduces horizontal adduction."],
    front: ["B","Low","Shoulder flexion assists from the lower position. The narrow pressing path shifts work toward elbow extension."],
    triceps: ["A","Low","An upright dip keeps elbow extension demanding. The chest shares the load and shoulder depth tolerance can cap the useful arc."],
  } },
  "x-triceps-dip-assisted": { setup: "Choose assistance that permits full controlled reps. Record assistance separately.", muscles: {
    chest: ["B","Low","Pressing still loads the pecs, but the tucked arm path reduces horizontal adduction."],
    front: ["B","Low","Shoulder flexion assists from the lower position. The narrow pressing path shifts work toward elbow extension."],
    triceps: ["A","Low","An upright dip keeps elbow extension demanding. The chest shares the load and shoulder depth tolerance can cap the useful arc."],
  } },
  "x-bench-dip": { setup: "Shoulders move behind the body and may limit depth or loading first.", muscles: {
    chest: ["C","Low","Pressing still loads the pecs, but the tucked arm path reduces horizontal adduction."],
    front: ["C","Low","Shoulder flexion assists from the lower position. The narrow pressing path shifts work toward elbow extension."],
    triceps: ["C","Low","Elbow extension bears load, but shoulder position and awkward progression often limit effort before the triceps do."],
  } },
  "x-wrist-curl-dumbbell": { setup: "Rest the forearm. Use a handle angle compatible with available supination.", muscles: {
    flex: ["S","Low","Supported flexion loads the wrist through an arc. Handle fit and small resistance steps matter more than total weight."],
  } },
  "x-wrist-curl-barbell": { setup: "Connected hands force a common grip angle. Forearm support improves repeatability.", muscles: {
    flex: ["A","Low","Supported flexion loads the wrist through an arc. Handle fit and small resistance steps matter more than total weight."],
  } },
  "x-reverse-wrist-curl-dumbbell": { setup: "Support the forearm and lift the back of the hand without raising the elbow.", muscles: {
    ext: ["S","Low","Resisted wrist extension can challenge the extensors directly. Forearm support limits elbow substitution."],
  } },
  "x-squat-barbell": { setup: "Assume a controlled deep squat with a repeatable trunk angle. Bracing cost is real.", muscles: {
    inner: ["S","Moderate","Deep hip flexion loads the hip-extending portion of adductor magnus. MRI supports adductor growth with depth. Add direct adduction for a different action."],
    glutes: ["S","High","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    hams: ["C","Moderate","The hip and knee actions offset hamstring length changes. Little measured growth makes the squat a weak substitute for a leg curl."],
    quads: ["S","High","The vasti respond to heavy knee extension during a controlled squat. Bracing is worth the cost when it permits hard leg work. Add isolated extension for rectus femoris."],
  } },
  "x-front-squat-barbell": { setup: "Front rack can limit a hard set before the legs do.", muscles: {
    inner: ["B","Low","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["A","Low","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    hams: ["C","Low","Hip and knee motion offset length changes. Squat studies found little hamstring growth."],
    quads: ["A","Low","Strong knee extension loads the vasti. Rectus femoris often receives less stimulus than with leg extensions."],
  } },
  "x-squat-smith-machine": { setup: "Adjust foot placement to allow both knee and hip motion along the rail.", muscles: {
    inner: ["A","Low","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["A","Low","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    hams: ["C","Low","Hip and knee motion offset length changes. Squat studies found little hamstring growth."],
    quads: ["S","Moderate","Strong knee extension loads the vasti. Rectus femoris often receives less stimulus than with leg extensions."],
  } },
  "x-hack-squat-machine": { setup: "The sled supports the torso. Favor usable knee travel over chasing maximum depth.", muscles: {
    inner: ["A","Low","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["A","Low","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    hams: ["C","Low","Hip and knee motion offset length changes. Squat studies found little hamstring growth."],
    quads: ["S","Low","A supported sled allows large knee moments through repeatable knee flexion. High effort is worthwhile if quads drive the hard reps. No direct win over squats is established."],
  } },
  "x-pendulum-squat-machine": { setup: "The lever arc varies by machine. A productive bottom and a stable back pad are assumed.", muscles: {
    inner: ["A","Low","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["A","Low","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    hams: ["C","Low","Hip and knee motion offset length changes. Squat studies found little hamstring growth."],
    quads: ["S","Low","A guided arc can combine deep knee flexion with little balancing effort. S assumes the lever still challenges the lower half and fits the lifter."],
  } },
  "x-leg-press-machine": { setup: "Standardize foot placement and pelvic contact. Extra depth alone is no guarantee.", muscles: {
    inner: ["A","Moderate","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["A","Moderate","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    hams: ["C","Low","Hip and knee motion offset length changes. Squat studies found little hamstring growth."],
    quads: ["S","Moderate","High knee-extension demand with back support. The vasti grew in direct comparisons. Leg extension offers a stronger case for rectus femoris."],
  } },
  "x-goblet-squat-dumbbell": { setup: "The front-held dumbbell can be harder to hold than to squat.", muscles: {
    inner: ["B","Low","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["B","Low","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    quads: ["B","Low","Strong knee extension loads the vasti. Rectus femoris often receives less stimulus than with leg extensions."],
  } },
  "x-goblet-squat-kettlebell": { setup: "The kettlebell rack can limit external resistance before the legs fatigue.", muscles: {
    inner: ["B","Low","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["B","Low","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    quads: ["B","Low","Strong knee extension loads the vasti. Rectus femoris often receives less stimulus than with leg extensions."],
  } },
  "x-squat-bodyweight": { setup: "Useful early on. Difficulty becomes hard to increase without changing the exercise.", muscles: {
    inner: ["C","Low","Adductor magnus assists extension from deep hip flexion. This does not establish growth across every adductor."],
    glutes: ["C","Low","Hip extension out of substantial flexion loads gluteus maximus. Shallow hip travel reduces this benefit."],
    quads: ["C","Low","Strong knee extension loads the vasti. Rectus femoris often receives less stimulus than with leg extensions."],
  } },
  "x-pistol-squat": { setup: "Single-leg depth, ankle mobility and balance often limit repetitions.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["B","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-bulgarian-split-squat-dumbbell": { setup: "Rear foot elevated. Use consistent stride and front-leg depth. Grip may limit loading.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["S","Low","A deep front hip and substantial single-leg extension load gluteus maximus through a large arc. S assumes a stable stride. The split-squat trial measured the thigh only."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["A","Moderate","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-bulgarian-split-squat-barbell": { setup: "Rear foot elevated. The bar allows loading but adds substantial balance demands.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["A","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["A","Moderate","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-lunge-dumbbell": { setup: "Keep step length repeatable. Avoid pushing off excessively with the trailing leg.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["A","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-lunge-barbell": { setup: "A bar increases trunk demands. Standardize the direction of the step.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["A","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-walking-lunge-dumbbell": { setup: "Shifting balance and breathing can end the set before either leg is locally tired.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["A","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-lunge": { setup: "Assume an unweighted lunge. Repetition count may rise faster than local effort.", muscles: {
    inner: ["C","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["C","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["C","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-step-up-dumbbell": { setup: "Box height and trailing-leg push-off change how much work the lead leg does.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["A","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["B","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-romanian-deadlift-barbell": { setup: "Keep a small stable knee bend and a repeatable hinge. Straps alter grip involvement.", muscles: {
    glutes: ["A","Low","Hip extension is heavily loaded near the bottom. Hamstrings and back endurance can limit effort."],
    grip: ["B","Low","Heavy unstrapped holds load the finger flexors. The hinge can end the set first."],
    hams: ["S","Moderate","A loaded hinge challenges the two-joint hamstrings as the hips flex with little knee motion. Eccentric evidence only partly transfers to ordinary repetitions."],
    spine: ["A","Low","The trunk resists flexion through a long lever. Much of the erector work is isometric."],
  } },
  "x-romanian-deadlift-dumbbell": { setup: "Independent weights allow a comfortable path. Grip and dumbbell availability can limit loading.", muscles: {
    glutes: ["A","Low","Hip extension is heavily loaded near the bottom. Hamstrings and back endurance can limit effort."],
    grip: ["B","Low","Heavy unstrapped holds load the finger flexors. The hinge can end the set first."],
    hams: ["S","Moderate","Dumbbells allow an individual hinge path with little knee travel. S assumes sufficient load and grip. Specific eccentric protocols transfer indirectly."],
    spine: ["A","Low","The trunk resists flexion through a long lever. Much of the erector work is isometric."],
  } },
  "x-stiff-leg-deadlift-barbell": { setup: "Relatively straight knees preserve hip-driven loading. Keep depth consistent.", muscles: {
    glutes: ["A","Low","Hip extension is heavily loaded near the bottom. Hamstrings and back endurance can limit effort."],
    grip: ["B","Low","Heavy unstrapped holds load the finger flexors. The hinge can end the set first."],
    hams: ["S","Moderate","Relatively straight knees preserve lengthening during the hinge. Repeated hip extension can favor selected two-joint muscles and misses the short head."],
    spine: ["B","Low","The trunk resists flexion through a long lever. Much of the erector work is isometric."],
  } },
  "x-good-morning-barbell": { setup: "A long trunk lever can make back fatigue the first constraint.", muscles: {
    glutes: ["B","Low","Hip extension is heavily loaded near the bottom. Hamstrings and back endurance can limit effort."],
    hams: ["B","Low","Hip flexion against resistance lengthens the two-joint hamstrings. The short head needs knee-flexion work."],
    spine: ["B","Low","The trunk resists flexion through a long lever. Much of the erector work is isometric."],
  } },
  "x-leg-extension-machine": { setup: "Standard seated setup. Align the knee with the pivot and keep the pelvis steady.", muscles: {
    quads: ["S","High","All four heads contribute without a hip-extension requirement. Direct results support rectus femoris coverage that squatting or pressing can miss."],
  } },
  "x-lying-leg-curl-machine": { setup: "Prone hip position shortens the two-joint hamstrings relative to a seated curl.", muscles: {
    calf: ["C","Low","Gastrocnemius can assist knee flexion, but hamstrings dominate and the ankle does little active work."],
    hams: ["A","Moderate","Strong isolated knee flexion including the short head. The two-joint muscles start shorter and grew less than in the seated protocol, yet still grew."],
  } },
  "x-seated-leg-curl-machine": { setup: "Hip flexion and thigh restraint help maintain a loaded long starting position.", muscles: {
    calf: ["C","Low","Gastrocnemius can assist knee flexion, but hamstrings dominate and the ankle does little active work."],
    hams: ["S","Moderate","Knee flexion trains both short and long heads. Hip flexion additionally lengthens the two-joint muscles, which grew more than with prone curls in a direct comparison."],
  } },
  "x-nordic-hamstring-curl": { setup: "Use enough assistance to control the lowering range. Strength can limit usable excursion.", muscles: {
    calf: ["C","Low","Gastrocnemius can assist knee flexion, but hamstrings dominate and the ankle does little active work."],
    hams: ["A","Moderate","Resisting knee extension during the descent challenges knee flexors strongly. Useful for selected muscles, although it is difficult to scale through the whole range."],
  } },
  "x-hip-thrust-barbell": { setup: "Maintain a consistent bench height, foot position and hip lockout.", muscles: {
    glutes: ["S","High","Heavy hip extension near lockout with little balance demand. MRI supports glute growth comparable to the squat protocol despite a different loading profile."],
    hams: ["C","Moderate","Bent knees and short hip excursion limit the hamstring contribution. The squat–thrust trial found little hamstring growth."],
  } },
  "x-hip-thrust-machine": { setup: "Check that the belt and lever allow useful hip travel without pelvic compensation.", muscles: {
    glutes: ["S","Moderate","Direct hip extension loads the glutes with little knee travel. Pelvic control helps keep motion at the hip."],
    hams: ["C","Low","Hamstrings assist extension, but bent knees or short hip travel can reduce demand relative to a hinge."],
  } },
  "x-glute-bridge": { setup: "A floor start shortens hip travel. Body weight limits progression.", muscles: {
    glutes: ["B","Low","Direct hip extension loads the glutes with little knee travel. Pelvic control helps keep motion at the hip."],
    hams: ["C","Low","Hamstrings assist extension, but bent knees or short hip travel can reduce demand relative to a hinge."],
  } },
  "x-glute-kickback-cable": { setup: "Assume a controlled cable hip extension. Avoid opening the pelvis to add range.", muscles: {
    glutes: ["A","Moderate","Cable hip extension directly resists the gluteal action. The tested version favored overall and distal growth over abduction. Pelvic rotation can unload the target."],
    hams: ["C","Low","Hamstrings assist extension, but bent knees or short hip travel can reduce demand relative to a hinge."],
  } },
  "x-glute-kickback-machine": { setup: "A pad stabilizes the path. Hip excursion depends on machine fit.", muscles: {
    glutes: ["A","Low","Direct hip extension loads the glutes with little knee travel. Pelvic control helps keep motion at the hip."],
    hams: ["C","Low","Hamstrings assist extension, but bent knees or short hip travel can reduce demand relative to a hinge."],
  } },
  "x-hip-abduction-machine": { setup: "Assume seated abduction. Avoid rocking the trunk to move a heavier stack.", muscles: {
    glutes: ["B","Low","Upper gluteus maximus can contribute to abduction. Overall growth may favor hip extension."],
    outer: ["S","Low","Pelvic support and thigh pads make it easy to progressively resist abduction. The imaging trial used a cable, so transfer to seated work is indirect."],
  } },
  "x-hip-adduction-machine": { setup: "Use a tolerable opening angle and stable pelvis. Avoid bouncing off the end stops.", muscles: {
    inner: ["S","Low","A thigh pad allows progressive adduction from an open position without a balance requirement. Direct machine superiority remains untested here."],
  } },
  "x-standing-calf-raise-machine": { setup: "Knees stay relatively straight while heels descend and rise over the platform.", muscles: {
    calf: ["S","Moderate","With knees relatively straight the gastrocnemius stays longer. Standing training produced greater growth of both heads than seated training."],
    soleus: ["S","Moderate","Both knee positions load soleus through plantar flexion. The MRI comparison found no clear difference in soleus growth. Stable loading supports either choice."],
  } },
  "x-seated-calf-raise-machine": { setup: "Knees bent near a right angle. Match ankle excursion across reps.", muscles: {
    calf: ["C","Moderate","Knee flexion shortens gastrocnemius. MRI showed little growth with the seated setup."],
    soleus: ["S","Moderate","Both knee positions load soleus through plantar flexion. The MRI comparison found no clear difference in soleus growth. Stable loading supports either choice."],
  } },
  "x-calf-press-on-leg-press-machine": { setup: "Keep knee position stable on the sled and use controlled heel travel.", muscles: {
    calf: ["S","Low","The sled permits heavy plantar flexion through a repeatable arc with knees nearly straight. This extrapolates the knee-position evidence."],
    soleus: ["A","Low","Soleus contributes through plantar flexion even with straight knees. Standing training also grew this muscle."],
  } },
  "x-calf-raise-dumbbell": { setup: "Assume an unsupported standing raise. Grip and balance can cap progression.", muscles: {
    calf: ["B","Low","A relatively straight knee keeps gastrocnemius long. Resistance in dorsiflexion is useful if the heel can descend."],
    soleus: ["B","Low","Soleus contributes through plantar flexion even with straight knees. Standing training also grew this muscle."],
  } },
  "x-crunch": { setup: "Body weight only. Increase the challenge if many reps become easy.", muscles: {
    abs: ["B","Low","Shortening the distance between ribs and pelvis loads rectus abdominis. External resistance improves long-term progression."],
    oblique: ["C","Low","Both sides assist flexion. The symmetric motion provides limited direct rotation or side bending."],
  } },
  "x-crunch-machine": { setup: "Choose a machine that allows trunk curl instead of simply closing the hip.", muscles: {
    abs: ["S","Low","A fitted machine supports repeatable, progressively loaded trunk flexion. The rating drops if the hips close while the spine stays still."],
    oblique: ["C","Low","Both sides assist flexion. The symmetric motion provides limited direct rotation or side bending."],
  } },
  "x-cable-crunch-cable": { setup: "Keep the hips relatively still and curl the ribs toward the pelvis.", muscles: {
    abs: ["S","Low","A cable allows gradual increases in resisted trunk curling. Pelvic control keeps the abs doing the shortening instead of the hip flexors."],
    oblique: ["C","Low","Both sides assist flexion. The symmetric motion provides limited direct rotation or side bending."],
  } },
  "x-decline-crunch": { setup: "Bench angle sets leverage. Assume an unweighted trunk curl.", muscles: {
    abs: ["B","Low","Shortening the distance between ribs and pelvis loads rectus abdominis. External resistance improves long-term progression."],
    oblique: ["C","Low","Both sides assist flexion. The symmetric motion provides limited direct rotation or side bending."],
  } },
  "x-sit-up": { setup: "Reaching a seated position shifts work toward hip flexion.", muscles: {
    abs: ["C","Low","Trunk flexion starts the sit-up, then hip flexion contributes heavily. It is harder to keep resistance focused on the abs."],
    hip: ["C","Low","Hip flexion contributes most after the trunk curls up. Foot support and torso momentum make the load difficult to standardize."],
    oblique: ["C","Low","The obliques help stabilize the pelvis. Symmetric leg motion offers little direct rotational resistance."],
  } },
  "x-bicycle-crunch": { setup: "Controlled rotation matters. Rapid alternating reps are difficult to progress.", muscles: {
    abs: ["B","Low","Pelvic curl or trunk flexion gives the abs active work. Raising the thigh alone leaves mostly bracing."],
    hip: ["C","Low","Raising the thigh loads hip flexors. Grip, momentum and abdominal fatigue can stop hanging versions early."],
    oblique: ["B","Low","Rotation adds oblique work. Symmetric reps mostly demand pelvic control."],
  } },
  "x-hanging-leg-raise": { setup: "Straight knees lengthen the lever. Include pelvic tilt to challenge the abs dynamically.", muscles: {
    abs: ["B","Low","Pelvic curl or trunk flexion gives the abs active work. Raising the thigh alone leaves mostly bracing."],
    hip: ["B","Low","Raising the thigh loads hip flexors. Grip, momentum and abdominal fatigue can stop hanging versions early."],
    oblique: ["C","Low","The obliques help stabilize the pelvis. Symmetric leg motion offers little direct rotational resistance."],
  } },
  "x-hanging-knee-raise": { setup: "Bent knees shorten the lever. Avoid swinging from the shoulders.", muscles: {
    abs: ["B","Low","Pelvic curl or trunk flexion gives the abs active work. Raising the thigh alone leaves mostly bracing."],
    hip: ["B","Low","Raising the thigh loads hip flexors. Grip, momentum and abdominal fatigue can stop hanging versions early."],
    oblique: ["C","Low","The obliques help stabilize the pelvis. Symmetric leg motion offers little direct rotational resistance."],
  } },
  "x-lying-leg-raise": { setup: "Control the lowering phase and pelvic position. The floor supports the trunk.", muscles: {
    abs: ["B","Low","Pelvic curl or trunk flexion gives the abs active work. Raising the thigh alone leaves mostly bracing."],
    hip: ["B","Low","Raising the thigh loads hip flexors. Grip, momentum and abdominal fatigue can stop hanging versions early."],
    oblique: ["C","Low","The obliques help stabilize the pelvis. Symmetric leg motion offers little direct rotational resistance."],
  } },
  "x-toes-to-bar": { setup: "Grip and swing can end a hanging set before the abdominal muscles tire.", muscles: {
    abs: ["B","Low","Pelvic curl or trunk flexion gives the abs active work. Raising the thigh alone leaves mostly bracing."],
    hip: ["B","Low","Raising the thigh loads hip flexors. Grip, momentum and abdominal fatigue can stop hanging versions early."],
    oblique: ["C","Low","The obliques help stabilize the pelvis. Symmetric leg motion offers little direct rotational resistance."],
  } },
  "x-ab-wheel": { setup: "Start from a reproducible position. Reach farther only while controlling the pelvis.", muscles: {
    abs: ["A","Low","A long lever strongly challenges anti-extension. Shoulder limits and rollout distance complicate load comparisons."],
    lats: ["C","Low","Pulling back uses shoulder extension, but the abdominal demand often limits range and effort."],
  } },
  "x-russian-twist": { setup: "Without external resistance, rotational torque is difficult to scale.", muscles: {
    abs: ["C","Low","Rectus helps brace the trunk, with little resisted trunk flexion."],
    oblique: ["C","Low","Rotation or resisting rotation challenges the obliques. Pelvic stability and the line of pull determine trunk torque."],
  } },
  "x-russian-twist-weighted": { setup: "Holding a plate adds load but gravity does not directly oppose horizontal rotation.", muscles: {
    abs: ["C","Low","Rectus helps brace the trunk, with little resisted trunk flexion."],
    oblique: ["B","Low","Rotation or resisting rotation challenges the obliques. Pelvic stability and the line of pull determine trunk torque."],
  } },
  "x-dead-bug": { setup: "Coordination drill with limited resistance. Limb extension adjusts the challenge.", muscles: {
    abs: ["C","Low","Bracing resists extension. Holding longer can become an endurance test before resistance meaningfully increases."],
    oblique: ["C","Low","Both sides stabilize the trunk without a strong asymmetric load."],
  } },
  "x-pallof-press-cable": { setup: "Resist a cable pulling sideways. Keep distance and arm reach constant.", muscles: {
    abs: ["C","Low","Rectus helps brace the trunk, with little resisted trunk flexion."],
    oblique: ["B","Low","Rotation or resisting rotation challenges the obliques. Pelvic stability and the line of pull determine trunk torque."],
  } },
  "x-wood-chop-cable": { setup: "Control diagonal trunk motion. Large hip turns reduce the oblique demand.", muscles: {
    abs: ["C","Low","Rectus helps brace the trunk, with little resisted trunk flexion."],
    oblique: ["A","Low","Rotation or resisting rotation challenges the obliques. Pelvic stability and the line of pull determine trunk torque."],
  } },
  "x-plank": { setup: "Time alone becomes an endurance measure. Elbow position changes leverage.", muscles: {
    abs: ["C","Low","Bracing resists extension. Holding longer can become an endurance test before resistance meaningfully increases."],
    oblique: ["C","Low","Both sides stabilize the trunk without a strong asymmetric load."],
  } },
  "x-side-plank": { setup: "The lower shoulder and hip share support. Keep a fixed body line.", muscles: {
    abs: ["C","Low","The main demand is lateral support rather than trunk flexion."],
    outer: ["B","Low","The stance hip helps hold the pelvis up, but the trunk can tire first."],
    oblique: ["A","Low","The trunk resists side bending. A longer lever or added load can keep the hold challenging."],
    ql: ["B","Low","The lower side supports the pelvis against gravity. Shoulder endurance can intervene."],
  } },
  "x-hollow-hold": { setup: "Lengthen arms and legs to adjust the anti-extension moment.", muscles: {
    abs: ["C","Low","Bracing resists extension. Holding longer can become an endurance test before resistance meaningfully increases."],
    hip: ["B","Low","Sustaining the raised legs challenges hip flexion. Progression largely depends on leverage and duration."],
  } },
  "x-l-sit": { setup: "Hip compression, arm support and mobility can end the hold.", muscles: {
    abs: ["C","Low","Bracing resists extension. Holding longer can become an endurance test before resistance meaningfully increases."],
    hip: ["B","Low","Sustaining the raised legs challenges hip flexion. Progression largely depends on leverage and duration."],
  } },
  "x-farmer-s-walk-dumbbell": { setup: "The dumbbell walk uses a different log format from the timed carry. Keep them distinct.", muscles: {
    grip: ["B","Low","Sustained unstrapped gripping loads the fingers. Walking and trunk demands can shorten each hold."],
    oblique: ["C","Low","Symmetrical handles largely balance lateral torque. Walking adds intermittent trunk demands without sustained one-sided resistance."],
    ql: ["C","Low","With balanced loads the lateral trunk moment is small. Gait adds fluctuating demands, making this less targeted than a suitcase carry."],
    traps: ["B","Low","Scapular support against a downward pull is substantial but static."],
    flex: ["C","Low","Wrist position is maintained while the fingers grip. There is little active wrist flexion."],
  } },
  "x-back-extension-isometric": { setup: "A timed torso hold creates static extension demand. Record angle and duration.", muscles: {
    glutes: ["C","Low","Hip extension loads the glutes when the pelvis can move. Restraint or a static hold reduces this contribution."],
    hams: ["C","Low","A hip hinge recruits the two-joint hamstrings. Fixing the pelvis limits the relevant excursion."],
    spine: ["B","Low","A repeatable lever challenges static spinal extension. Longer holds eventually emphasize endurance and the movement has no dynamic excursion."],
  } },
  "x-cable-external-rotation": { setup: "Elbow by the side. Aim for posterior cuff rotation with a consistent cable line.", muscles: {
    rear: ["C","Low","Posterior deltoid can assist, but the light rotational load favors the cuff."],
    cuff: ["S","Low","External rotation directly challenges infraspinatus and teres minor. Elbow support and the resistance angle affect how consistently they are loaded."],
  } },
  "x-cable-pullover": { setup: "Compare with straight-arm pulldown only when setup matches.", muscles: {
    chest: ["C","Low","The pecs can help extend an elevated arm. The cable or machine path determines the demand."],
    lats: ["A","Low","A long lever resists shoulder extension while reducing elbow-flexor demands. The resistance arc matters."],
    triceps: ["C","Very low","The long head assists shoulder extension, but the fixed elbow leaves the other heads little dynamic work."],
  } },
  "x-farmer-s-carry": { setup: "This timed bilateral carry tracks external load and seconds. Grip can be the first limit.", muscles: {
    grip: ["B","Low","Sustained unstrapped gripping loads the fingers. Walking and trunk demands can shorten each hold."],
    oblique: ["C","Low","Symmetrical handles largely balance lateral torque. Walking adds intermittent trunk demands without sustained one-sided resistance."],
    ql: ["C","Low","Symmetrical loading minimizes the sustained side-bending moment. Walking adds brief lateral demands with limited specificity."],
    traps: ["B","Low","Scapular support against a downward pull is substantial but static."],
    flex: ["C","Low","Wrist position is maintained while the fingers grip. There is little active wrist flexion."],
  } },
  "x-h-row-machine": { setup: "A supported horizontal pull. Seat height and elbow path shift lat versus upper-back emphasis.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["A","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["A","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["B","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-h-row-one-handed": { setup: "Tuck the working elbow toward the hip and keep the chest supported for the lat rating.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["S","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["B","Low","Retraction from a controlled reach loads the middle traps and rhomboids. Support helps preserve that motion."],
    rear: ["C","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-incline-bench-y-raise": { setup: "Prone incline with thumbs up. Let the scapula glide as the arms form a Y.", muscles: {
    lowerTraps: ["S","Low","The incline supports the torso while the shoulder blades rotate upward during a diagonal reach. Direct growth data are sparse."],
    rear: ["C","Low","The diagonal arc recruits the rear shoulder less specifically than horizontal abduction."],
    side: ["B","Low","Deltoids assist elevation, but the light scapular exercise limits their loading."],
  } },
  "x-incline-push-up-plus": { setup: "Hands elevated, with a full press followed by deliberate protraction.", muscles: {
    chest: ["B","Low","Pressing can grow the pecs when resistance is sufficient. Hand elevation and body mass set the practical load."],
    front: ["C","Low","Shoulder flexion assists each rep. The press angle changes how much load it carries."],
    serratus: ["A","Low","Scapular protraction works against body weight. The deliberate extra reach in a plus variation makes it a direct target."],
    triceps: ["C","Low","Elbow extension contributes, but chest fatigue and bodyweight scaling constrain the dose."],
  } },
  "x-low-step-up": { setup: "A low step limits hip travel. Minimize trailing-leg assistance.", muscles: {
    inner: ["C","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["B","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-reverse-crunch": { setup: "Roll the pelvis off the support without throwing the knees toward the face.", muscles: {
    abs: ["B","Low","Rolling the pelvis toward the ribs actively shortens the abs. Swinging the thighs shifts work to the hip flexors."],
    oblique: ["C","Low","Bilateral pelvic curl has minimal lateral or rotational resistance."],
  } },
  "x-reverse-crunch-weighted": { setup: "Keep load position constant. Swinging the legs reduces the pelvic curl.", muscles: {
    abs: ["A","Low","Rolling the pelvis toward the ribs actively shortens the abs. Swinging the thighs shifts work to the hip flexors."],
    oblique: ["C","Low","Bilateral pelvic curl has minimal lateral or rotational resistance."],
  } },
  "x-reverse-wrist-curl-machine": { setup: "Use a pad that fits the forearm and preserves wrist motion.", muscles: {
    ext: ["S","Low","Resisted wrist extension can challenge the extensors directly. Forearm support limits elbow substitution."],
  } },
  "x-standing-calf-raise-smith": { setup: "Use stable foot support with relaxed, nearly straight knees. Check rail alignment.", muscles: {
    calf: ["S","Moderate","A guided standing raise preserves the straight-knee advantage and reduces balance demands. The particular rail was not tested against a calf machine."],
    soleus: ["S","Moderate","Soleus contributes through plantar flexion even with straight knees. Standing training also grew this muscle."],
  } },
  "x-standing-hip-extension": { setup: "Keep the pelvis fixed and drive one thigh backward without arching the lumbar spine.", muscles: {
    glutes: ["A","Low","Direct hip extension loads the glutes with little knee travel. Pelvic control helps keep motion at the hip."],
    hams: ["C","Low","Hamstrings assist extension, but bent knees or short hip travel can reduce demand relative to a hinge."],
  } },
  "x-standing-unilateral-leg-curl": { setup: "Secure the working thigh. Standing hip angle varies by machine.", muscles: {
    calf: ["C","Low","Gastrocnemius can assist knee flexion, but hamstrings dominate and the ankle does little active work."],
    hams: ["A","Low","Direct knee flexion reaches the short head too. Flexing the hip adds length to the two-joint hamstrings."],
  } },
  "x-suitcase-carry-one-hand": { setup: "Carry one load at the side with a level trunk. Switch sides for balanced exposure.", muscles: {
    grip: ["B","Low","Sustained unstrapped gripping loads the fingers. Walking and trunk demands can shorten each hold."],
    oblique: ["B","Low","A unilateral load increases the demand to resist bending. Symmetrical loads reduce that demand."],
    ql: ["B","Low","A one-sided load creates a lateral trunk moment. Grip or walking capacity can end the carry first."],
    traps: ["C","Low","Scapular support against a downward pull is substantial but static."],
  } },
  "x-supported-split-squat-dumbbell": { setup: "A free hand provides support. Both feet stay on the floor, unlike a Bulgarian split squat.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["A","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["S","Low","The fixed stance and hand support allow hard front-leg knee extension with little balance demand. A long stride with limited knee travel weakens this case."],
  } },
  "x-chest-supported-t-bar-row": { setup: "Use chest support and allow loaded retraction. A tucked path shifts work to the lats.", muscles: {
    biceps: ["B","Low","The elbow bends against the load. Back fatigue may limit the set and a pronated hand can reduce the biceps share."],
    brach: ["B","Low","The elbow flexors carry load across grips, but shoulder and back fatigue can stop the set."],
    lats: ["A","Low","Shoulder extension loads the lats best when the elbows travel toward the hips. A flared pull changes the emphasis."],
    mid: ["S","Low","A firm pad reduces lumbar fatigue. A full forward reach followed by resisted retraction can load the middle traps and rhomboids heavily."],
    rear: ["B","Low","The rear delt contributes as the elbow moves behind the torso. Wider paths give it more leverage."],
  } },
  "x-kelso-shrug-t-bar": { setup: "Keep elbows straight and move only the shoulder blades over the chest pad.", muscles: {
    lowerTraps: ["B","Low","Retraction involves the lower fibers, but this path lacks the upward rotation of overhead work."],
    mid: ["S","Low","A fixed elbow removes arm flexion as a bottleneck while chest support allows the retractors to work through a repeatable excursion."],
  } },
  "x-wrist-curl-machine": { setup: "Use only a wrist path and pad position that fit. A fixed grip may restrict comfortable motion.", muscles: {
    flex: ["S","Low","Supported flexion loads the wrist through an arc. Handle fit and small resistance steps matter more than total weight."],
  } },
  "x-incline-cable-fly": { setup: "Low pulleys and a slightly inclined bench preserve an upward closing arc.", muscles: {
    chest: ["A","Low","Adduction still loads the pecs. A steep low-to-high path emphasizes shoulder flexion."],
    front: ["B","Low","The upward arc needs shoulder flexion, but the pecs share the effort."],
    upper: ["A","Low","An upward and inward arc is mechanically plausible for clavicular emphasis. Press data only support the general direction."],
  } },
  "x-weighted-push-up-plus": { setup: "Add a vest while keeping a full push-up and final scapular reach.", muscles: {
    chest: ["A","Low","Pressing can grow the pecs when resistance is sufficient. Hand elevation and body mass set the practical load."],
    front: ["B","Low","Shoulder flexion assists each rep. The press angle changes how much load it carries."],
    serratus: ["S","Low","Added weight makes protraction progressively harder. Keep the final reach even near fatigue. Pressing muscles can become the earlier limit."],
    triceps: ["B","Low","Elbow extension contributes, but chest fatigue and bodyweight scaling constrain the dose."],
  } },
  "x-push-up-plus": { setup: "Perform a floor push-up with a deliberate final reach.", muscles: {
    chest: ["A","Low","Pressing can grow the pecs when resistance is sufficient. Hand elevation and body mass set the practical load."],
    front: ["B","Low","Shoulder flexion assists each rep. The press angle changes how much load it carries."],
    serratus: ["A","Low","Scapular protraction works against body weight. The deliberate extra reach in a plus variation makes it a direct target."],
    triceps: ["B","Low","Elbow extension contributes, but chest fatigue and bodyweight scaling constrain the dose."],
  } },
  "x-supported-single-arm-lat-pulldown": { setup: "Brace the body and pull one elbow down without side bending.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    lats: ["S","Low","A braced unilateral pull can align resistance with the individual shoulder path and preserve the overhead start without trunk side bending."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-neutral-grip-pulldown": { setup: "Parallel handles allow a comfortable path without assuming a regional advantage.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    lats: ["S","Low","Parallel handles can make a full overhead pull comfortable and repeatable. This is a fit advantage for some lifters, not a proven growth edge."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-neutral-grip-pull-up": { setup: "Parallel handles allow the wrists to stay neutral. Body weight fixes the starting load.", muscles: {
    biceps: ["B","Low","Loaded elbow flexion can build the arm. A palms-up chin gives the biceps a more favorable pulling role."],
    brach: ["B","Low","The brachialis contributes across grips. Back and grip fatigue make the arm stimulus variable."],
    grip: ["C","Low","The fingers sustain an unstrapped bodyweight hold. Pulling capacity usually ends the set before isolated grip fatigue."],
    lats: ["A","Low","Overhead pulling gives the lats a large working arc. Body weight or assistance sets the loading range. Grip or elbow flexors can limit effective reps."],
    mid: ["C","Low","Scapular movement assists the pull, but horizontal retraction is limited compared with rows."],
    rear: ["C","Low","Shoulder extension involves the rear delt. A direct horizontal abduction exercise is easier to target."],
  } },
  "x-pullover-machine": { setup: "An elbow pad reduces grip demands. Check that the cam resists the overhead arc.", muscles: {
    chest: ["C","Low","The pecs can help extend an elevated arm. The cable or machine path determines the demand."],
    lats: ["S","Low","An elbow pad lets shoulder extension drive the pull while largely bypassing grip and elbow flexion. S assumes useful machine torque overhead."],
    triceps: ["C","Very low","The long head assists shoulder extension, but the fixed elbow leaves the other heads little dynamic work."],
  } },
  "x-lumbar-extension-with-pelvic-restraint": { setup: "The pelvis stays fixed. Focus on the lumbar portion of the erectors.", muscles: {
    spine: ["S","Low","Pelvic restraint reduces hip substitution and allows loaded lumbar motion. Specificity evidence supports the setup more strongly than direct size data."],
  } },
  "x-controlled-45-degree-back-extension": { setup: "Use a tolerated trunk range and modest external resistance. This is distinct from a rigid hip hinge.", muscles: {
    glutes: ["B","Low","Hip extension loads the glutes when the pelvis can move. Restraint or a static hold reduces this contribution."],
    hams: ["C","Low","A hip hinge recruits the two-joint hamstrings. Fixing the pelvis limits the relevant excursion."],
    spine: ["S","Low","Controlled spinal movement against a repeatable lever can load the erectors dynamically. The grade assumes the trunk moves independently of hip extension."],
  } },
  "x-machine-shrug": { setup: "Assume shoulder pads bypass grip and allow free elevation.", muscles: {
    traps: ["S","Low","Elevation against resistance directly challenges the upper traps. The shoulder must be free to move."],
  } },
  "x-smith-machine-shrug": { setup: "Position the body so the rails do not block elevation.", muscles: {
    grip: ["B","Low","Unstrapped support can tax the fingers, though the hands work statically and straps reduce this demand."],
    traps: ["S","Low","Elevation against resistance directly challenges the upper traps. The shoulder must be free to move."],
  } },
  "x-supported-cable-shrug": { setup: "Brace against a low cable and allow the scapulae to lower fully.", muscles: {
    grip: ["C","Low","Unstrapped support can tax the fingers, though the hands work statically and straps reduce this demand."],
    traps: ["S","Low","Elevation against resistance directly challenges the upper traps. The shoulder must be free to move."],
  } },
  "x-trap-bar-shrug": { setup: "Side handles keep the implement clear of the thighs.", muscles: {
    grip: ["B","Low","Unstrapped support can tax the fingers, though the hands work statically and straps reduce this demand."],
    traps: ["S","Low","Elevation against resistance directly challenges the upper traps. The shoulder must be free to move."],
  } },
  "x-incline-shrug": { setup: "Chest support reduces trunk work. An incline adds retraction to elevation.", muscles: {
    grip: ["B","Low","Unstrapped support can tax the fingers, though the hands work statically and straps reduce this demand."],
    traps: ["A","Low","Elevation against resistance directly challenges the upper traps. The shoulder must be free to move."],
  } },
  "x-landmine-press-with-reach": { setup: "Allow the shoulder blade to travel at the end of each press.", muscles: {
    front: ["B","Low","The diagonal press loads shoulder flexion, but the landmine loses leverage as the bar rises."],
    serratus: ["A","Low","The deliberate final reach loads protraction while pressing. The landmine becomes easier toward the top so the reach may be underloaded."],
    triceps: ["B","Low","Elbow extension remains useful despite substantial shoulder assistance."],
    upper: ["C","Low","An upward path engages the clavicular pecs, with less inward motion than incline pressing."],
  } },
  "x-lying-cable-lateral-raise": { setup: "Use a supported position with resistance across the starting arc.", muscles: {
    side: ["S","Low","A lying position limits torso sway and can preserve cable torque early in abduction. That mechanical advantage has no demonstrated growth premium."],
    traps: ["C","Low","The scapula rotates as the arm rises. A shrug gives more focused elevation."],
  } },
  "x-supported-single-arm-cable-lateral-raise": { setup: "The free hand braces the torso. Avoid leaning farther with each rep.", muscles: {
    side: ["S","Low","Torso support and an adjustable cable line make the arm path easy to repeat under high effort. The support itself has no proven growth premium."],
    traps: ["C","Low","The scapula rotates as the arm rises. A shrug gives more focused elevation."],
  } },
  "x-leaning-dumbbell-lateral-raise": { setup: "A fixed lean changes the angle of peak torque.", muscles: {
    side: ["A","Low","Controlled abduction directly loads the lateral delt. Matched-range dumbbell and cable raises produced similar growth."],
    traps: ["C","Low","The scapula rotates as the arm rises. A shrug gives more focused elevation."],
  } },
  "x-supported-behind-body-cable-front-raise": { setup: "Start slightly behind the torso with a cable angle that resists flexion.", muscles: {
    front: ["S","Low","A supported cable can resist shoulder flexion from behind the torso without elbow extension. S assumes the pulley creates torque at the start."],
    upper: ["C","Low","The clavicular pec assists flexion, but the raise provides little horizontal adduction."],
  } },
  "x-wide-grip-upright-row": { setup: "A wider hand position changes the elbow path. Use a comfortable range.", muscles: {
    biceps: ["C","Low","Flexion occurs with a pronated grip and short elbow excursion."],
    side: ["B","Low","Raising the elbows out loads abduction, with elbow flexors and traps sharing the effort."],
    traps: ["B","Low","Scapular elevation contributes, but the shoulder and elbow path can limit progression."],
  } },
  "x-face-pull-with-external-rotation": { setup: "Finish by rotating the forearms back, without substituting a low row.", muscles: {
    biceps: ["C","Low","The elbow bends under light load while the rear shoulder usually sets the limit."],
    mid: ["B","Low","Retraction is meaningful, but smaller shoulder muscles may fatigue before the scapular retractors."],
    rear: ["A","Low","Pulling the elbows outward loads horizontal abduction. Rotation and retraction share the resistance."],
    cuff: ["A","Low","Active external rotation challenges the posterior cuff. A plain high row provides less rotational resistance."],
  } },
  "x-cross-body-cable-reverse-fly": { setup: "Start with the upper arm across the torso. Keep the trunk still.", muscles: {
    mid: ["B","Low","Retraction assists unless the scapulae are held relatively still. A row allows more direct scapular loading."],
    rear: ["S","Low","The across-body start increases available horizontal abduction. Maintaining tension there depends on the cable line and avoiding trunk rotation."],
  } },
  "x-chest-supported-dumbbell-reverse-fly": { setup: "Support removes the unsupported hinge. Gravity still favors the top.", muscles: {
    mid: ["B","Low","Retraction assists unless the scapulae are held relatively still. A row allows more direct scapular loading."],
    rear: ["A","Low","Horizontal abduction directly loads the posterior delt. Torso support and a useful starting angle improve targeting."],
  } },
  "x-bayesian-cable-curl": { setup: "Arm behind torso. Match elbow travel before attributing any effect to shoulder angle.", muscles: {
    biceps: ["S","Moderate","A behind-body cable can maintain early elbow torque. A matched-profile study found no clear edge over a preacher cable curl."],
    brach: ["A","Moderate","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-cable-preacher-curl": { setup: "Use a pad and a cable line that challenges the chosen elbow range.", muscles: {
    biceps: ["S","Moderate","Support and a configurable resistance profile allow consistent elbow flexion. The direct comparison found no clear advantage over the Bayesian curl."],
    brach: ["A","Moderate","Brachialis assists flexion throughout the curl. Brachioradialis also contributes, with its share sensitive to hand position and load."],
  } },
  "x-cross-body-hammer-curl": { setup: "Keep a neutral grip as the hand moves toward the other shoulder.", muscles: {
    biceps: ["B","Low","The biceps still flexes the elbow, but the neutral grip shares demand with the other flexors."],
    brach: ["A","Low","Neutral elbow flexion gives both muscles substantial work. Grip-specific superiority has not been demonstrated."],
  } },
  "x-reverse-ez-bar-curl": { setup: "An angled grip can ease wrist positioning relative to a straight bar.", muscles: {
    biceps: ["C","Low","Pronation reduces the mechanical advantage of biceps relative to other flexors."],
    brach: ["A","Low","Pronated flexion shifts relative demand away from biceps. Wrist stability can cap the load."],
    grip: ["C","Low","Holding the bar taxes the fingers, usually below dedicated grip loads."],
    ext: ["B","Low","The extensors resist wrist flexion throughout. No active extension is required."],
  } },
  "x-lying-cable-triceps-extension": { setup: "Support the torso and angle the arms toward the head. Preserve torque with the elbow flexed.", muscles: {
    triceps: ["S","Low","A bench limits trunk effort while a cable can keep the elbow loaded in deep flexion. Its S is extrapolated from extension mechanics and related trials."],
  } },
  "x-unilateral-cable-wrist-curl": { setup: "Rest the forearm and choose a comfortable degree of supination.", muscles: {
    flex: ["S","Low","Supported flexion loads the wrist through an arc. Handle fit and small resistance steps matter more than total weight."],
  } },
  "x-ez-bar-wrist-curl": { setup: "An angled bar reduces fixed supination demands but connects the hands.", muscles: {
    flex: ["A","Low","Supported flexion loads the wrist through an arc. Handle fit and small resistance steps matter more than total weight."],
  } },
  "x-behind-the-back-cable-wrist-curl": { setup: "Keep the elbows fixed. Do not turn the movement into an arm pull.", muscles: {
    flex: ["A","Low","Supported flexion loads the wrist through an arc. Handle fit and small resistance steps matter more than total weight."],
  } },
  "x-wrist-roller-flexion": { setup: "Roll in the flexion direction with the arms supported where possible.", muscles: {
    flex: ["B","Low","Supported flexion loads the wrist through an arc. Handle fit and small resistance steps matter more than total weight."],
  } },
  "x-supported-cable-wrist-extension": { setup: "Set the pulley to oppose wrist extension without moving the elbow.", muscles: {
    ext: ["S","Low","Resisted wrist extension can challenge the extensors directly. Forearm support limits elbow substitution."],
  } },
  "x-reverse-ez-bar-wrist-curl": { setup: "Use the angled sections to avoid forcing a flat pronated grip.", muscles: {
    ext: ["A","Low","Resisted wrist extension can challenge the extensors directly. Forearm support limits elbow substitution."],
  } },
  "x-reverse-barbell-wrist-curl": { setup: "Both hands share a straight bar, which can constrain wrist position.", muscles: {
    ext: ["A","Low","Resisted wrist extension can challenge the extensors directly. Forearm support limits elbow substitution."],
  } },
  "x-wrist-roller-extension": { setup: "Wind in the extension direction. Unsupported shoulders can fatigue early.", muscles: {
    ext: ["B","Low","Resisted wrist extension can challenge the extensors directly. Forearm support limits elbow substitution."],
  } },
  "x-supported-bulgarian-split-squat": { setup: "Rear foot elevated and a free hand braced. Keep working depth constant.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["S","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["C","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["S","Low","Hand support makes front-knee travel easier to repeat. The S relies on preserving knee load while reducing balance demands. The support effect is untested."],
  } },
  "x-lateral-step-up": { setup: "Step sideways without pushing off with the lower foot.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["B","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["B","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-lateral-lunge": { setup: "Bend into one hip and knee while keeping the other leg long.", muscles: {
    inner: ["B","Low","Adductor magnus assists hip extension. Depth, stance and weight transfer make its share uncertain."],
    glutes: ["B","Low","A loaded ascent from hip flexion challenges the glutes. A short step or shallow descent limits that demand."],
    hams: ["C","Low","Simultaneous knee and hip extension gives the hamstrings little independent excursion."],
    outer: ["B","Low","Pelvic control challenges the stance hip, but stabilization alone is hard to progress for the abductors."],
    quads: ["B","Low","Front-leg knee extension can load the vasti well. Support and external load determine whether balance limits effort."],
  } },
  "x-reclined-leg-extension": { setup: "Use a back pad setting with less hip flexion, keeping the pelvis secure.", muscles: {
    quads: ["S","Moderate","Less hip flexion lengthens rectus femoris. One comparison favored this setup for that head, with no clear advantage for vastus lateralis."],
  } },
  "x-reverse-nordic-curl": { setup: "Lean back from the knees with hips extended. Scale with assistance.", muscles: {
    quads: ["A","Moderate","A relatively extended hip and deep knee flexion lengthen rectus femoris. Loading and assistance are harder to standardize."],
  } },
  "x-sissy-squat": { setup: "Knees travel forward under a long trunk lever. Support can reduce balance demands.", muscles: {
    quads: ["A","Low","A relatively extended hip and deep knee flexion lengthen rectus femoris. Loading and assistance are harder to standardize."],
  } },
  "x-hip-flexed-eccentric-leg-curl": { setup: "Accentuated hip flexion with eccentric loading. Distinct from a standard seated curl.", muscles: {
    calf: ["C","Low","Gastrocnemius can assist knee flexion, but hamstrings dominate and the ankle does little active work."],
    hams: ["S","Moderate","A hip-flexed eccentric curl can load the two-joint hamstrings at long lengths. Strong results apply to a specific protocol with specialized loading."],
  } },
  "x-supported-cable-hip-abduction": { setup: "Brace with the hands and move one thigh outward without tilting the trunk.", muscles: {
    glutes: ["B","Moderate","The upper fibers can help abduct the hip. The measured proximal response makes this a useful complement to hip extension for gluteus maximus."],
    outer: ["S","Moderate","Resisted abduction directly loads the lateral hip. Imaging supports a modest combined medius and minimus response. The study cannot separate them."],
  } },
  "x-standing-hip-abduction-machine": { setup: "Align the pad with the thigh and keep the pelvis level.", muscles: {
    glutes: ["B","Low","Upper gluteus maximus can contribute to abduction. Overall growth may favor hip extension."],
    outer: ["A","Low","Abduction directly loads the lateral hip. The strongest imaging evidence here combines gluteus medius and minimus."],
  } },
  "x-loaded-side-lying-hip-abduction": { setup: "A cuff weight supplies gravity resistance. Avoid rolling backward.", muscles: {
    glutes: ["B","Low","Upper gluteus maximus can contribute to abduction. Overall growth may favor hip extension."],
    outer: ["A","Low","Abduction directly loads the lateral hip. The strongest imaging evidence here combines gluteus medius and minimus."],
  } },
  "x-band-hip-abduction": { setup: "Band resistance usually rises toward the shortened end. Record band and stance.", muscles: {
    glutes: ["C","Low","Upper gluteus maximus can contribute to abduction. Overall growth may favor hip extension."],
    outer: ["B","Low","Abduction directly loads the lateral hip. The strongest imaging evidence here combines gluteus medius and minimus."],
  } },
  "x-supported-cable-hip-adduction": { setup: "Draw the thigh inward against a low cable without swinging the torso.", muscles: {
    inner: ["S","Low","A cable can load adduction through a useful arc while hand support reduces balance demands. No direct machine comparison was identified."],
  } },
  "x-copenhagen-adduction": { setup: "A supported top leg holds or lifts the pelvis. Lever length changes the challenge.", muscles: {
    inner: ["B","Low","The supporting thigh works hard in adduction, but trunk endurance and lever changes complicate dosing. Size results are uncertain across studies."],
  } },
  "x-side-lying-hip-adduction": { setup: "Lift the lower leg against gravity. An ankle weight extends progression.", muscles: {
    inner: ["B","Low","Adduction directly challenges the inner thigh. Loading, balance and the capacity to progress distinguish the variants."],
  } },
  "x-donkey-calf-raise": { setup: "Keep knees relatively straight and load the hips with the trunk supported.", muscles: {
    calf: ["A","Low","A relatively straight knee keeps gastrocnemius long. Resistance in dorsiflexion is useful if the heel can descend."],
    soleus: ["A","Low","Soleus contributes through plantar flexion even with straight knees. Standing training also grew this muscle."],
  } },
  "x-loaded-single-leg-standing-calf-raise": { setup: "Brace with one hand so balance does not determine heel travel.", muscles: {
    calf: ["A","Low","A relatively straight knee keeps gastrocnemius long. Resistance in dorsiflexion is useful if the heel can descend."],
    soleus: ["A","Low","Soleus contributes through plantar flexion even with straight knees. Standing training also grew this muscle."],
  } },
  "x-bent-knee-leg-press-calf-raise": { setup: "Maintain the same knee bend while the ankle moves. Do not turn the rep into a leg press.", muscles: {
    calf: ["C","Low","Knee flexion shortens gastrocnemius. MRI showed little growth with the seated setup."],
    soleus: ["A","Low","Bent knees reduce gastrocnemius leverage while soleus remains loaded. Superior soleus growth over standing is unproven."],
  } },
  "x-weighted-decline-crunch": { setup: "Hold a repeatable external load against the chest and curl the trunk.", muscles: {
    abs: ["S","Low","The decline increases the gravitational challenge during trunk flexion. A fixed external load makes progression measurable without extending into a sit-up."],
    oblique: ["C","Low","Both sides assist flexion. The symmetric motion provides limited direct rotation or side bending."],
  } },
  "x-weighted-stability-ball-crunch": { setup: "Allow supported trunk extension. Ball placement changes leverage.", muscles: {
    abs: ["A","Low","Shortening the distance between ribs and pelvis loads rectus abdominis. External resistance improves long-term progression."],
    oblique: ["C","Low","Both sides assist flexion. The symmetric motion provides limited direct rotation or side bending."],
  } },
  "x-supported-weighted-knee-raise": { setup: "Use forearm pads and external load. Distinguish thigh lift from pelvic curl.", muscles: {
    abs: ["B","Low","A deliberate posterior pelvic tilt adds active abdominal work. Without that finish the weighted thigh lift mostly challenges the hip flexors."],
    hip: ["S","Low","Thigh elevation with external resistance directly challenges hip flexion. Forearm support removes the hanging grip as a frequent limiter."],
    oblique: ["C","Low","The obliques help stabilize the pelvis. Symmetric leg motion offers little direct rotational resistance."],
  } },
  "x-hanging-knee-raise-with-pelvic-curl": { setup: "Finish by rolling the pelvis toward the ribs rather than swinging.", muscles: {
    abs: ["A","Low","Pelvic curl or trunk flexion gives the abs active work. Raising the thigh alone leaves mostly bracing."],
    hip: ["B","Low","Raising the thigh loads hip flexors. Grip, momentum and abdominal fatigue can stop hanging versions early."],
    oblique: ["C","Low","The obliques help stabilize the pelvis. Symmetric leg motion offers little direct rotational resistance."],
  } },
  "x-weighted-seated-hip-flexion": { setup: "Lift one thigh from a seat under a pad or strap. High starting flexion shortens the range.", muscles: {
    hip: ["A","Low","A pad or strap directly resists thigh elevation. Beginning seated shortens the available arc relative to a supported standing version."],
  } },
  "x-rotary-torso-machine": { setup: "Stabilize the pelvis and rotate the trunk through a comfortable range.", muscles: {
    abs: ["C","Low","Rectus helps brace the trunk, with little resisted trunk flexion."],
    oblique: ["S","Low","With the pelvis secured, the stack resists trunk rotation and can be increased in small steps. The true rotation axis must suit the lifter."],
  } },
  "x-cable-trunk-rotation": { setup: "Keep cable height constant and limit pivoting through the feet.", muscles: {
    abs: ["C","Low","Rectus helps brace the trunk, with little resisted trunk flexion."],
    oblique: ["S","Low","Cable direction and stance can keep resistance on trunk rotation. The grade assumes the hips and arms do not supply most of the motion."],
  } },
  "x-weighted-side-plank": { setup: "Keep the load over the pelvis. Shoulder tolerance can cap the hold.", muscles: {
    abs: ["C","Low","The main demand is lateral support rather than trunk flexion."],
    outer: ["B","Low","The stance hip helps hold the pelvis up, but the trunk can tire first."],
    oblique: ["A","Low","The trunk resists side bending. A longer lever or added load can keep the hold challenging."],
    ql: ["A","Low","The lower side supports the pelvis against gravity. Shoulder endurance can intervene."],
  } },
  "x-side-lying-dumbbell-external-rotation": { setup: "Target the posterior cuff with the elbow supported by the side.", muscles: {
    rear: ["C","Low","Posterior deltoid can assist, but the light rotational load favors the cuff."],
    cuff: ["S","Low","Side-lying rotation resists the posterior cuff. An eight-week study measured infraspinatus growth in one protocol. It cannot establish whole-cuff growth."],
  } },
  "x-cable-internal-rotation": { setup: "Subscapularis emphasis. Pec and lat assistance prevents isolation.", muscles: {
    cuff: ["S","Low","Internal rotation directly challenges subscapularis. Large pec and lat contributions make its individual stimulus uncertain."],
  } },
  "x-supported-external-rotation-at-shoulder-height": { setup: "Support the upper arm. The posterior cuff works at a different shoulder angle.", muscles: {
    rear: ["C","Low","Posterior deltoid can assist, but the light rotational load favors the cuff."],
    cuff: ["A","Low","External rotation directly challenges infraspinatus and teres minor. Elbow support and the resistance angle affect how consistently they are loaded."],
  } },
  "x-band-external-rotation": { setup: "Band tension rises as the hand moves outward. Starting slack matters.", muscles: {
    rear: ["C","Low","Posterior deltoid can assist, but the light rotational load favors the cuff."],
    cuff: ["A","Low","External rotation directly challenges infraspinatus and teres minor. Elbow support and the resistance angle affect how consistently they are loaded."],
  } },
  "x-supported-scaption-raise": { setup: "Supraspinatus emphasis. Use dumbbells with torso support, slightly forward of the frontal plane.", muscles: {
    front: ["B","Low","The arm travels slightly forward, sharing the work with the anterior delt."],
    cuff: ["A","Low","External rotation directly challenges infraspinatus and teres minor. Elbow support and the resistance angle affect how consistently they are loaded."],
    side: ["A","Low","Elevation in the scapular plane loads the deltoid alongside supraspinatus."],
  } },
  "x-supported-dumbbell-external-rotation": { setup: "Use support under the elbow and position the forearm to resist gravity.", muscles: {
    rear: ["C","Low","Posterior deltoid can assist, but the light rotational load favors the cuff."],
    cuff: ["A","Low","External rotation directly challenges infraspinatus and teres minor. Elbow support and the resistance angle affect how consistently they are loaded."],
  } },
  "x-cable-scaption": { setup: "Supraspinatus emphasis. Choose a pulley position that resists early elevation.", muscles: {
    front: ["B","Low","The arm travels slightly forward, sharing the work with the anterior delt."],
    cuff: ["A","Low","Raising the arm in the scapular plane involves supraspinatus, with substantial deltoid assistance."],
    side: ["A","Low","Elevation in the scapular plane loads the deltoid alongside supraspinatus."],
  } },
  "x-supported-cable-y-raise": { setup: "Support the chest and let the scapula rotate during the diagonal reach.", muscles: {
    lowerTraps: ["S","Low","A cable can oppose diagonal elevation while chest support prevents a torso swing. The case rests on scapular mechanics and activation."],
    rear: ["C","Low","The diagonal arc recruits the rear shoulder less specifically than horizontal abduction."],
    side: ["B","Low","Deltoids assist elevation, but the light scapular exercise limits their loading."],
  } },
  "x-prone-y-raise": { setup: "A horizontal bench shifts the hardest point. Small load increments matter.", muscles: {
    lowerTraps: ["A","Low","Overhead diagonal elevation demands upward rotation and posterior tilt. Avoid replacing it with a shrug."],
    rear: ["C","Low","The diagonal arc recruits the rear shoulder less specifically than horizontal abduction."],
    side: ["B","Low","Deltoids assist elevation, but the light scapular exercise limits their loading."],
  } },
  "x-machine-y-raise": { setup: "A guided diagonal path is useful only if the shoulder blade can rotate.", muscles: {
    lowerTraps: ["A","Low","Overhead diagonal elevation demands upward rotation and posterior tilt. Avoid replacing it with a shrug."],
    rear: ["C","Low","The diagonal arc recruits the rear shoulder less specifically than horizontal abduction."],
    side: ["B","Low","Deltoids assist elevation, but the light scapular exercise limits their loading."],
  } },
  "x-unilateral-cable-serratus-punch": { setup: "Reach the shoulder blade forward while keeping the elbow angle fixed.", muscles: {
    serratus: ["S","Low","A cable can directly oppose the forward movement of the scapula with little elbow involvement. The grade relies on actual scapular travel."],
  } },
  "x-dumbbell-serratus-punch": { setup: "Supine with a vertical arm. Reach toward the ceiling without bending the elbow.", muscles: {
    serratus: ["B","Low","Moving the shoulder blade around the rib cage directly loads protraction. The resistance must oppose the reach."],
  } },
  "x-scapular-push-up": { setup: "Keep elbows straight throughout and move the scapulae against body weight.", muscles: {
    serratus: ["B","Low","Moving the shoulder blade around the rib cage directly loads protraction. The resistance must oppose the reach."],
  } },
  "x-overhead-shrug": { setup: "Arms stay overhead. Scapular elevation shares load with shoulder stabilization.", muscles: {
    lowerTraps: ["B","Low","Scapular control contributes, but several large muscles share the demand."],
    traps: ["B","Low","Elevation overhead recruits the upper traps. Shoulder stability can cap loading."],
  } },
  "x-scapular-pull-up": { setup: "Hold the elbows straight and lift the body by depressing the shoulder girdle.", muscles: {
    lats: ["C","Low","The lats can depress the shoulder girdle, with much less excursion than a full pull-up."],
    lowerTraps: ["B","Low","Scapular control contributes, but several large muscles share the demand."],
  } },
  "x-chest-supported-wide-elbow-machine-row": { setup: "Let the shoulder blades reach forward, then retract under load.", muscles: {
    biceps: ["B","Low","Elbow flexion contributes but scapular or deltoid fatigue may end the set."],
    brach: ["B","Low","Loaded elbow flexion trains the underlying flexors indirectly."],
    lats: ["B","Low","With flared elbows the shoulder moves less toward the hip, reducing lat emphasis."],
    mid: ["S","Low","Chest support and an elbows-out path let the shoulder blades move forward and back under resistance without depending on a long hip hinge."],
    rear: ["A","Low","A flared upper arm increases horizontal abduction. Shoulder excursion matters more than simply pinching the blades."],
  } },
  "x-wide-grip-seated-cable-row": { setup: "Use a broad handle and a controlled reach. Keep the torso angle repeatable.", muscles: {
    biceps: ["B","Low","Elbow flexion contributes but scapular or deltoid fatigue may end the set."],
    brach: ["B","Low","Loaded elbow flexion trains the underlying flexors indirectly."],
    lats: ["C","Low","With flared elbows the shoulder moves less toward the hip, reducing lat emphasis."],
    mid: ["S","Low","An elbows-out pull from a controlled reach allows heavy scapular retraction. The same judgment applies to independent handles with a matching path."],
    rear: ["A","Low","A flared upper arm increases horizontal abduction. Shoulder excursion matters more than simply pinching the blades."],
  } },
  "x-chest-supported-rear-delt-row": { setup: "Drive the upper arms out and back with the torso supported.", muscles: {
    biceps: ["B","Low","Elbow flexion contributes but scapular or deltoid fatigue may end the set."],
    brach: ["B","Low","Loaded elbow flexion trains the underlying flexors indirectly."],
    lats: ["C","Low","With flared elbows the shoulder moves less toward the hip, reducing lat emphasis."],
    mid: ["A","Low","Retraction from a forward reach emphasizes the scapular retractors. Torso support reduces competing effort."],
    rear: ["S","Low","Chest support and flared upper arms permit substantial horizontal abduction under load. The grade falls if the arms mainly tuck or the blades alone move."],
  } },
  "x-wide-elbow-upper-back-row": { setup: "Assume a free-weight row to the upper torso with elbows flared.", muscles: {
    biceps: ["B","Low","Elbow flexion contributes but scapular or deltoid fatigue may end the set."],
    brach: ["B","Low","Loaded elbow flexion trains the underlying flexors indirectly."],
    lats: ["C","Low","With flared elbows the shoulder moves less toward the hip, reducing lat emphasis."],
    mid: ["A","Low","A flared row can load retraction strongly, although maintaining the unsupported torso angle can end the set first."],
    rear: ["A","Low","A flared upper arm increases horizontal abduction. Shoulder excursion matters more than simply pinching the blades."],
  } },
  "x-chest-supported-lat-biased-row": { setup: "Keep elbows relatively tucked and drive them toward the hips.", muscles: {
    biceps: ["B","Low","Elbow flexion assists while the back remains the main target."],
    brach: ["B","Low","A neutral grip permits strong elbow flexion, but shoulder extension determines the endpoint."],
    lats: ["S","Low","A deliberately tucked path and chest support combine loaded shoulder extension with low trunk demand. This matches the setup assumed for the single-arm H-row."],
    mid: ["B","Low","Scapular retraction still contributes even with the elbow tucked."],
    rear: ["B","Low","The rear shoulder extends the arm with less horizontal abduction than in a wide row."],
  } },
  "x-supported-cable-side-bend": { setup: "A side pulley gives adjustable lateral resistance. Fix the pelvis.", muscles: {
    oblique: ["S","Low","A side pulley directly opposes lateral flexion. Bracing the lower body limits balance demands, although QL shares the work."],
    ql: ["S","Very low","The QL contributes to same-side bending. Obliques share torque and selective growth remains uncertain."],
  } },
  "x-dumbbell-side-bend": { setup: "Hold one dumbbell. Gravity creates a moment on the opposite side.", muscles: {
    oblique: ["A","Low","Direct lateral flexion permits controlled loading. External support reduces balance demands."],
    ql: ["B","Very low","The QL contributes to same-side bending. Obliques share torque and selective growth remains uncertain."],
  } },
  "x-supported-loaded-hip-hike": { setup: "Keep the stance leg steady. Load elevation of the free side of the pelvis.", muscles: {
    outer: ["B","Low","The stance-side abductors help level the pelvis. A direct abduction exercise is easier to standardize."],
    ql: ["S","Very low","Raising one side of the pelvis against resistance matches a QL action. Stance-hip muscles can take over."],
  } },
  "x-supported-loaded-finger-curl": { setup: "Support the forearms and flex the fingers through a repeatable opening range.", muscles: {
    grip: ["S","Low","Dynamic finger flexion allows progressive resistance. Grip span and the point of peak resistance affect loaded excursion."],
  } },
  "x-finger-flexion-machine": { setup: "Use a device with adjustable grip span and resistance through finger motion.", muscles: {
    grip: ["S","Very low","Dynamic finger flexion allows progressive resistance. Grip span and the point of peak resistance affect loaded excursion."],
  } },
  "x-adjustable-hand-gripper": { setup: "Record the setting and handle spread. Peak closing force can limit the working range.", muscles: {
    grip: ["A","Very low","Dynamic finger flexion allows progressive resistance. Grip span and the point of peak resistance affect loaded excursion."],
  } },
  "x-weighted-dead-hang": { setup: "Use a fixed bar diameter and time a secure grip. Body mass sets the initial load.", muscles: {
    grip: ["A","Low","A sustained hold is specific to supporting grip. Finger position and external load affect progression."],
  } },
  "x-fingerboard-hang": { setup: "Edge size and grip position change load distribution. This is a specialist exercise.", muscles: {
    grip: ["A","Low","A sustained hold is specific to supporting grip. Finger position and external load affect progression."],
  } },
  "x-barbell-hold": { setup: "Take the bar from a rack and hold it without straps. Record time and weight.", muscles: {
    grip: ["A","Low","A sustained hold is specific to supporting grip. Finger position and external load affect progression."],
    traps: ["B","Low","Supporting a heavy bar resists depression without moving through much elevation."],
  } },
  "x-supported-cable-hip-flexion": { setup: "Brace the torso and raise the thigh from behind or beside the body.", muscles: {
    hip: ["S","Low","A cuff and hand support allow progressively resisted thigh elevation from a relatively open hip position without a hanging grip."],
  } },
  "x-hip-flexion-machine": { setup: "Use a thigh pad and hold the pelvis steady through the available range.", muscles: {
    hip: ["S","Low","A thigh pad can directly resist hip flexion with minimal grip or balance demand. A machine that starts too high may truncate the useful range."],
  } },
  "x-tibialis-raise-machine": { setup: "Secure the heel. Check that the pad allows a loaded downward start.", muscles: {
    shin: ["S","Low","A fitted pad allows small increases in resistance through active dorsiflexion. The training evidence here used isometrics, so device choice is inferred."],
  } },
  "x-tib-bar-raise": { setup: "Support the legs with heels free to pivot. Track leverage and external weight.", muscles: {
    shin: ["S","Low","A supported tib bar can add repeatable load as the forefoot rises. The effective lever changes with bar placement. No device comparison establishes superiority."],
  } },
  "x-supported-cable-dorsiflexion": { setup: "Align a foot strap so the cable opposes lifting the forefoot.", muscles: {
    shin: ["S","Low","A low cable can oppose dorsiflexion over an adjustable arc. A secure heel and consistent strap placement matter more than the stack number."],
  } },
  "x-loaded-single-leg-dorsiflexion": { setup: "Train one foot with an independent load and heel support.", muscles: {
    shin: ["A","Low","Pulling the forefoot toward the shin loads tibialis anterior. Direct training evidence concerns isometrics, not device superiority."],
  } },
  "x-band-dorsiflexion": { setup: "Anchor in front of the foot. Record band tension and starting distance.", muscles: {
    shin: ["A","Low","Pulling the forefoot toward the shin loads tibialis anterior. Direct training evidence concerns isometrics, not device superiority."],
  } },
  "x-wall-tibialis-raise": { setup: "Foot distance changes leverage. External progression is less straightforward.", muscles: {
    shin: ["B","Low","Pulling the forefoot toward the shin loads tibialis anterior. Direct training evidence concerns isometrics, not device superiority."],
  } },
  "x-weighted-hanging-knee-raise": { setup: "Added load increases hip demand. Grip and swing can limit control.", muscles: {
    abs: ["B","Low","A deliberate posterior pelvic tilt adds active abdominal work. Without that finish the weighted thigh lift mostly challenges the hip flexors."],
    hip: ["A","Low","A high lever demand isolates thigh elevation if the pelvis stays still. Grip may end hanging sets."],
  } },
  "x-flat-cable-fly": { setup: "Use a bench with paired cables. Keep the line across the chest.", muscles: {
    chest: ["S","Low","Bench support and paired cables make horizontal adduction easy to isolate. A useful starting angle and reliable access to the setup matter."],
    front: ["C","Low","Assistance in horizontal adduction provides a limited flexion challenge."],
    upper: ["B","Low","A horizontal path includes clavicular fibers without preferential upward pressing."],
  } },
};
