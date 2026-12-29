import * as THREE from 'three';
import { createToolMesh, createMicroScrew, TOOL_META } from './tools.js';

const UP = new THREE.Vector3(0, 1, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();

/**
 * Per-component real-world repair plans for all 24 parts of iPhone 16 Pro Max.
 * Each plan specifies the exact ordered steps, tools, fasteners, and removal displacement.
 */
export const REPAIR_PLANS = {
  pentalobe_screws: {
    tools: ['p2'],
    removeOffset: [0, -10, 0],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrew', tool: 'p2', screwType: 'p2', screws: [[-7.6, -81.5, 0], [7.6, -81.5, 0]], normal: [0, -1, 0], dur: 2.0, title: 'Unscrew twin bottom P2 Pentalobe security screws', detail: 'Turn counter-clockwise with the 0.8 mm P2 Pentalobe driver and park screws on the magnetic mat.' },
    ],
  },
  back_glass: {
    tools: ['heatgun', 'suction', 'pick', 'spudger'],
    removeOffset: [0, 0, -28],
    removeEuler: [0.06, -0.22, 0],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', normal: [0, 0, -1], zSide: 'min', dur: 1.8, title: 'Soften perimeter IP68 adhesive (65°C)', detail: 'Sweep the hot-air nozzle smoothly along the rear glass edges to loosen factory gasket glue.' },
      { kind: 'suctionPull', tool: 'suction', normal: [0, 0, -1], zSide: 'min', pull: [0, 0, -5], tilt: [0.11, 0, 0], dur: 1.4, title: 'Latch suction cup & open entry gap', detail: 'Press suction cup onto lower back glass and pull straight out to create a 3 mm opening gap.' },
      { kind: 'slicePerimeter', tool: 'pick', normal: [0, 0, -1], zSide: 'min', dur: 2.1, title: 'Slice waterproof adhesive with ESD opening pick', detail: 'Slide the cobalt-blue nylon pick around the bottom, left, top, and right perimeter seams.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[-8, -14], [0, -18]], dur: 1.3, title: 'Hinge Back Glass open & unclip flex', detail: 'Swing panel clear and pop the rear inductive charging coil FPC connector with a black nylon spudger.' },
    ],
  },
  display: {
    tools: ['p2', 'heatgun', 'suction', 'pick', 'spudger'],
    removeOffset: [0, 0, 28],
    removeEuler: [-0.05, 0.22, 0],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', normal: [0, 0, 1], zSide: 'max', dur: 1.6, title: 'Warm Ceramic Shield perimeter seal', detail: 'Soften the front display waterproof adhesive after backing out bottom Pentalobe security screws.' },
      { kind: 'suctionPull', tool: 'suction', normal: [0, 0, 1], zSide: 'max', pull: [0, 0, 5], tilt: [-0.1, 0, 0], dur: 1.3, title: 'Pull display seam open with suction cup', detail: 'Apply steady upward lift on the lower glass to break initial perimeter tension.' },
      { kind: 'slicePerimeter', tool: 'pick', normal: [0, 0, 1], zSide: 'max', dur: 2.0, title: 'Slice display clips & IP68 adhesive', detail: 'Trace all four screen borders with a thin ESD pick, avoiding the left-edge display flex ribbons.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, 1], zSide: 'max', points: [[-18, -8], [-12, 16]], dur: 1.3, title: 'Book-open OLED & disconnect display flexes', detail: 'Gently lift both display/sensor FPC connectors using a flat nylon spudger.' },
    ],
  },
  camera_island: {
    tools: ['heatgun', 'pick'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', normal: [0, 0, -1], zSide: 'min', dur: 1.4, title: 'Heat Pro Camera plateau adhesive ring', detail: 'Apply localized heat around the stepped glass camera bezel to soften structural adhesive.' },
      { kind: 'slicePerimeter', tool: 'pick', normal: [0, 0, -1], zSide: 'min', dur: 1.5, title: 'Separate plateau lip & lift assembly', detail: 'Work an ESD opening pick under the bezel perimeter and lift clear.' },
    ],
  },
  frame: {
    tools: ['p2', 'spudger'],
    removeOffset: [0, 0, 0],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrew', tool: 'p2', screwType: 'p2', screws: [[-7.6, -81.5, 0], [7.6, -81.5, 0]], normal: [0, -1, 0], dur: 1.6, title: 'Remove bottom P2 Pentalobe frame screws', detail: 'Back out both exterior security screws before stripping internal standoffs.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[-34, 48], [34, 48], [-34, -44], [34, -44]], dur: 1.4, title: 'Inspect machined Grade 5 Titanium standoffs', detail: 'All sub-modules anchor into precision perimeter screw bosses bonded to the aluminum midplate.' },
    ],
  },
  logic_board: {
    tools: ['y000', 'spudger'],
    removeOffset: [0, 0, -22],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.22, 0.82], [0.78, 0.78], [0.25, 0.22], [0.75, 0.24]], dur: 1.9, title: 'Unscrew 4 logic board Y000 bracket fasteners', detail: 'Use the Y000 Tri-Point driver to remove EMI cowling & standoff screws anchoring the stacked A18 Pro PCB.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[-6, 10], [-4, -4], [6, -12]], dur: 1.3, title: 'Pop mezzanine FPC flexes & lift PCB', detail: 'Disconnect display, battery, and camera press-connectors before sliding the dual-layer logic board out.' },
    ],
  },
  camera_modules: {
    tools: ['y000', 'spudger'],
    removeOffset: [0, 0, -22],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.22, 0.82], [0.8, 0.5], [0.25, 0.18]], dur: 1.7, title: 'Unscrew rear camera Y000 retention cowling', detail: 'Back out three Y000 micro-screws securing the steel triple-camera bracket.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[-8, -10], [0, -10], [8, -10]], dur: 1.2, title: 'Unclip triple FPC connectors & lift array', detail: 'Pry up the three rear sensor press-fit connectors and extract the 48 MP + 5× Tetraprism module.' },
    ],
  },
  battery: {
    tools: ['spudger', 'tweezers'],
    removeOffset: [0, 0, -20],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[4, 16]], dur: 0.9, title: 'Disconnect BMS power flex', detail: 'Pop the battery press-connector off the logic board header first to de-energize the phone.' },
      { kind: 'pullTabs', tool: 'tweezers', normal: [0, 0, -1], dur: 1.9, title: 'Pull white stretch-release adhesive tabs', detail: 'Grip each adhesive tab with curved ESD tweezers and pull steadily at 45° until free.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[-10, -12]], dur: 1.0, title: 'Lift 4,685 mAh foil-pouch battery clear', detail: 'Extract the L-shaped cell from the lower-left cavity without bending the pouch.' },
    ],
  },
  magsafe: {
    tools: ['heatgun', 'spudger'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', normal: [0, 0, -1], zSide: 'min', dur: 1.3, title: 'Soften MagSafe foil PSA adhesive', detail: 'Warm the inductive coil and 18-magnet ring backing gently.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[0, -18], [0, 18]], dur: 1.2, title: 'Peel inductive coil & magnet ring free', detail: 'Use a flat nylon spudger to lift the copper coil and alignment magnet cleanly.' },
    ],
  },
  usbc: {
    tools: ['y000', 'spudger'],
    removeOffset: [0, -6, -16],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.2, 0.5], [0.8, 0.5]], dur: 1.4, title: 'Unscrew lower USB-C retention bracket', detail: 'Remove the two Y000 screws clamping the Type-C port sleeve to the bottom titanium rail.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[0, 6]], dur: 1.1, title: 'Lift USB-C flex & port sleeve', detail: 'Wiggle the Type-C receptacle inward and clear of the lower bezel aperture.' },
    ],
  },
  taptic: {
    tools: ['y000', 'spudger'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.18, 0.5], [0.52, 0.78], [0.84, 0.42]], dur: 1.6, title: 'Unscrew 3 Taptic Engine mounting screws', detail: 'Back out the three standoff/tri-point screws anchoring the linear actuator.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[-10, 0]], dur: 1.0, title: 'Disconnect flex & lift Taptic Engine', detail: 'Pop the haptic drive connector and lift the tungsten actuator clear.' },
    ],
  },
  speaker: {
    tools: ['y000', 'spudger'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.2, 0.78], [0.82, 0.72], [0.5, 0.22]], dur: 1.6, title: 'Unscrew lower loudspeaker housing', detail: 'Remove three Y000 fasteners holding the bottom acoustic chamber over the frame gasket.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[0, 5]], dur: 1.0, title: 'Pry speaker enclosure from spring contacts', detail: 'Lift the sealed acoustic box gently clear of the lower-right cavity.' },
    ],
  },
  truedepth: {
    tools: ['y000', 'spudger'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.2, 0.55], [0.82, 0.55]], dur: 1.4, title: 'Unscrew Face ID bracket fasteners', detail: 'Release the top Y000 security bracket protecting the calibrated TrueDepth array.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[-4, -4], [4, -4]], dur: 1.1, title: 'Disconnect dual TrueDepth flexes & lift', detail: 'Use a nylon spudger to unclip the selfie/IR ribbons cleanly.' },
    ],
  },
  earpiece: {
    tools: ['y000', 'tweezers'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.2, 0.5], [0.8, 0.5]], dur: 1.4, title: 'Unscrew top earpiece speaker screws', detail: 'Remove the two top Y000 fasteners sealing the upper acoustic box.' },
      { kind: 'pryAndLift', tool: 'tweezers', normal: [0, 0, -1], zSide: 'min', points: [[0, -3]], dur: 1.0, title: 'Lift earpiece & ambient sensor flex', detail: 'Ease the upper speaker box out with ESD tweezers.' },
    ],
  },
  lidar_flex: {
    tools: ['y000', 'tweezers'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.5, 0.8], [0.5, 0.22]], dur: 1.4, title: 'Unscrew LiDAR & Flash retaining plate', detail: 'Back out two small bracket screws alongside the camera well.' },
      { kind: 'pryAndLift', tool: 'tweezers', normal: [0, 0, -1], zSide: 'min', points: [[0, 0]], dur: 1.0, title: 'Detach LiDAR VCSEL & Flash flex', detail: 'Unclip the connector and lift the optical sensor flex cleanly.' },
    ],
  },
  sim_esim: {
    tools: ['y000', 'spudger'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'standoff', normal: [0, 0, -1], rel: [[0.5, 0.82], [0.5, 0.18]], dur: 1.3, title: 'Remove SIM reader shield standoffs', detail: 'First eject external SIM tray, then unscrew the reader daughterboard.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[0, 0]], dur: 1.0, title: 'Pop lower interconnect & lift reader', detail: 'Unclip board-to-board connector cleanly.' },
    ],
  },
  lower_antenna: {
    tools: ['y000', 'tweezers'],
    removeOffset: [0, 0, -18],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.25, 0.65], [0.78, 0.35]], dur: 1.3, title: 'Remove barometric vent & antenna screws', detail: 'Unscrew the lower-left diversity antenna & pressure vent screws.' },
      { kind: 'pryAndLift', tool: 'tweezers', normal: [0, 0, -1], zSide: 'min', points: [[0, 0]], dur: 1.0, title: 'Lift membrane module cleanly', detail: 'Peel back the adhesive vent flex with ESD tweezers.' },
    ],
  },
  antenna_5g: {
    tools: ['y000', 'tweezers'],
    removeOffset: [6, 0, -16],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: [0, 0, -1], rel: [[0.5, 0.84], [0.5, 0.18]], dur: 1.3, title: 'Unscrew 5G mmWave module bracket', detail: 'Back out retaining screws fastening the side-rail mmWave module.' },
      { kind: 'pryAndLift', tool: 'tweezers', normal: [0, 0, -1], zSide: 'min', points: [[0, 6], [0, -8]], dur: 1.1, title: 'Unclip coax RF pigtails & extract array', detail: 'Use fine curved tweezers to lift micro-coax plugs straight up before removing the antenna.' },
    ],
  },
  btn_flex: {
    tools: ['spudger', 'tweezers'],
    removeOffset: [6, 0, -16],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[0, 12]], dur: 1.0, title: 'Disconnect power & Camera Control flex', detail: 'Pop the flex connector at the logic board perimeter.' },
      { kind: 'pryAndLift', tool: 'tweezers', normal: [0, 0, -1], zSide: 'min', points: [[0, 6], [0, -10]], dur: 1.2, title: 'Peel Kapton switch strip from rail', detail: 'Guide the tactile dome strip away from the internal wall with curved tweezers.' },
    ],
  },
  vol_flex: {
    tools: ['spudger', 'tweezers'],
    removeOffset: [-6, 0, -16],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'pryAndLift', tool: 'spudger', normal: [0, 0, -1], zSide: 'min', points: [[0, 12]], dur: 1.0, title: 'Disconnect Action & Volume FPC', detail: 'Release the left-rail switch ribbon connector.' },
      { kind: 'pryAndLift', tool: 'tweezers', normal: [0, 0, -1], zSide: 'min', points: [[0, 6], [0, -10]], dur: 1.2, title: 'Lift tactile dome carrier from pocket', detail: 'Peel the PSA adhesive switch flex free with ESD tweezers.' },
    ],
  },
  action_btn: {
    tools: ['tweezers', 'spudger'],
    removeOffset: [-10, 0, 0],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'pryAndLift', tool: 'tweezers', normal: [-1, 0, 0], zSide: 'xMin', points: [[0, 0]], dur: 1.1, title: 'Release Action button retention C-clip', detail: 'Reach inside the left frame channel with tweezers to slide off the spring clip.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [-1, 0, 0], zSide: 'xMin', points: [[0, 0]], dur: 0.9, title: 'Push milled Titanium keycap outward', detail: 'Slide the button cap and IP68 O-ring seal out of the chassis.' },
    ],
  },
  volume_btns: {
    tools: ['tweezers', 'spudger'],
    removeOffset: [-10, 0, 0],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'pryAndLift', tool: 'tweezers', normal: [-1, 0, 0], zSide: 'xMin', points: [[0, 8], [0, -8]], dur: 1.2, title: 'Slide off dual Volume C-clips', detail: 'Unclip both steel retention collars behind the left titanium rail.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [-1, 0, 0], zSide: 'xMin', points: [[0, 8], [0, -8]], dur: 0.9, title: 'Extract Volume Up & Down caps', detail: 'Push both milled titanium rockers outward cleanly.' },
    ],
  },
  side_btn: {
    tools: ['tweezers', 'spudger'],
    removeOffset: [10, 0, 0],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'pryAndLift', tool: 'tweezers', normal: [1, 0, 0], zSide: 'xMax', points: [[0, 0]], dur: 1.1, title: 'Unclip Power button steel backer', detail: 'Detaches internal retaining spring along the right titanium rail.' },
      { kind: 'pryAndLift', tool: 'spudger', normal: [1, 0, 0], zSide: 'xMax', points: [[0, 0]], dur: 0.9, title: 'Extract Side Power keycap', detail: 'Push titanium pill cleanly out from the rail pocket.' },
    ],
  },
  camera_control: {
    tools: ['spudger', 'pick'],
    removeOffset: [10, 0, 0],
    removeEuler: [0, 0, 0],
    steps: [
      { kind: 'pryAndLift', tool: 'spudger', normal: [1, 0, 0], zSide: 'xMax', points: [[0, 0]], dur: 1.0, title: 'Release Camera Control force sensor bracket', detail: 'Disconnect internal capacitive flex and push out retaining collar.' },
      { kind: 'pryAndLift', tool: 'pick', normal: [1, 0, 0], zSide: 'xMax', points: [[0, 0]], dur: 1.0, title: 'Lift flush sapphire module', detail: 'Ease sapphire crystal & stainless bezel out from right edge.' },
    ],
  },
};

const EXTRA_REPAIR_META = {
  vapor_chamber: { tools: ['y000', 'spudger'], screw: 'Unscrew vapor chamber copper plate', screwDetail: 'Remove Y000 standoff fasteners clamping the graphite/copper thermal plate.', lift: 'Peel copper vapor chamber clear of TIM', liftDetail: 'Slide spudger under thermal interface tape without bending thin vapor plate.', front: false },
  stylus_pen: { tools: ['tweezers'], releaseOnly: true, lift: 'Eject spring-loaded stylus', liftDetail: 'Press latch and draw stylus assembly cleanly out of its shielded silo.', front: false },
  keypad: { tools: ['y000', 'tweezers'], screw: 'Unscrew tactile keypad carrier', screwDetail: 'Remove perimeter fasteners holding the membrane dome matrix.', lift: 'Unclip keypad FPC ribbon', liftDetail: 'Lift keypad PCB clear of front frame with curved ESD tweezers.', front: true },
  hinge: { tools: ['y000', 'spudger'], screw: 'Unscrew geared hinge torque brackets', screwDetail: 'Remove precision Torx/Y000 hinge bracket screws at spine corners.', lift: 'Extract articulated hinge assembly', liftDetail: 'Route flexible display ribbon cleanly through hinge channel.', front: false },
  kickstand: { tools: ['y000', 'spudger'], screw: 'Unscrew dual torque hinge mounts', screwDetail: 'Remove countersunk tension screws beneath rear trim flap.', lift: 'Lift friction kickstand assembly', liftDetail: 'Separate stainless/aluminum kickstand leaves from lower chassis.', front: false },
  strap: { tools: ['spudger'], releaseOnly: true, lift: 'Depress quick-release strap latches', liftDetail: 'Push flush lug release buttons and slide both watch/headset straps free.', front: false },
  band_lugs: { tools: ['tweezers', 'spudger'], screw: 'Slide lug spring-bar lock clear', screwDetail: 'Disengage internal titanium quick-release latch pins.', lift: 'Remove strap mounting lug collars', liftDetail: 'Inspect recessed stainless retention channels along case walls.', front: false },
  sensors: { tools: ['y000', 'tweezers'], screw: 'Unscrew optical sensor array bezel', screwDetail: 'Remove micro-screws anchoring ToF/bio/obstacle sensor carrier.', lift: 'Pop sensor FPC & extract optics', liftDetail: 'Lift photodiode / binocular array clear with ESD tweezers.', front: false },
  keyboard: { tools: ['y000', 'spudger'], screw: 'Unscrew upper keyboard deck screws', screwDetail: 'Remove micro-fastener array clamping scissor-switch tray.', lift: 'Disconnect backlight & key matrix flexes', liftDetail: 'Unlatch ZIF ribbon headers and lift keyboard deck out.', front: true },
  trackpad: { tools: ['y000', 'spudger'], screw: 'Remove Force Touch trackpad brackets', screwDetail: 'Unscrew perimeter trackpad alignment shims carefully.', lift: 'Disconnect haptic trackpad IPD flex', liftDetail: 'Ease glass trackpad cleanly through lower palmrest bay.', front: false },
  cooling: { tools: ['y000', 'spudger'], screw: 'Unscrew heatsink & radial blower screws', screwDetail: 'Loosen captured spring screws in crisscross thermal sequence.', lift: 'Unplug PWM fan header & lift cooler', liftDetail: 'Detach fan power cable and break paste seal with gentle twist.', front: false },
  ssd: { tools: ['y000', 'spudger'], screw: 'Remove M.2 NVMe retaining screw', screwDetail: 'Turn single standoff screw securing the M.2 SSD / expansion carrier.', lift: 'Draw NVMe SSD cleanly from slot', liftDetail: 'Tilt 2280/2230 flash module 25° and slide clear of M-key connector.', front: false },
  stand: { tools: ['y000', 'spudger'], screw: 'Unscrew hinged aluminum stand bolts', screwDetail: 'Access covered dual-axis VESA/stand hinge bolts via rear recess.', lift: 'Lift machined aluminum L-stand', liftDetail: 'Support display enclosure while separating brushed foot hinge.', front: false },
  controls: { tools: ['y000', 'tweezers'], screw: 'Unscrew Hall/Alps thumbstick carrier', screwDetail: 'Back out dual PCB fasteners securing stick/trigger gimbal assembly.', lift: 'Release trigger & stick ZIF ribbon', liftDetail: 'Lift analog module and tactile dome board cleanly.', front: true },
  optical_drive: { tools: ['y000', 'spudger'], screw: 'Unscrew modular Blu-ray drive screw', screwDetail: 'Free single retention fastener clamping disc drive bay.', lift: 'Detach SATA/power bridge & slide drive', liftDetail: 'Disengage internal board header and extract optical unit.', front: false },
  psu: { tools: ['y000', 'spudger'], screw: 'Unscrew internal AC/DC PSU mounts', screwDetail: 'Back out long high-voltage ground & chassis screws.', lift: 'Disconnect main DC busbar & extract PSU', liftDetail: 'Slide shielded power brick cleanly along guide rails.', front: false },
  earbuds: { tools: ['spudger', 'tweezers'], releaseOnly: true, lift: 'Extract earbuds & lift inner cradles', liftDetail: 'Remove acoustic buds and pry pogo-pin charging dock pods clear.', front: true },
  earpads: { tools: ['pick', 'spudger'], toolKind: 'heatPerimeter', lift: 'Unclip twist/snap earpad acoustic cushions', liftDetail: 'Work plastic pick under perimeter bayonets around both earcups.', front: true },
  headband: { tools: ['y000', 'spudger'], screw: 'Unscrew yoke pivot & hinge covers', screwDetail: 'Remove fine Torx yoke trim screws exposing steel headband wire.', lift: 'Release inter-cup audio flex & separate', liftDetail: 'Unclip headband harness without pinching braided coax.', front: true },
  front_lens: { tools: ['pick', 'spudger'], releaseOnly: true, lift: 'Release bayonet / bayonet lens hood lock', liftDetail: 'Depress lens lock pin and rotate multi-element optic collar counter-clockwise.', front: true },
  bayonet_mount: { tools: ['y000', 'tweezers'], screw: 'Unscrew 4 stainless mount flange bolts', screwDetail: 'Use high-torque PH0/Y000 bit on steel bayonet ring fasteners.', lift: 'Lift mount & pogo contact flex clear', liftDetail: 'Disconnect lens-communication pin ring carefully.', front: true },
  sensor_ibis: { tools: ['y000', 'spudger'], screw: 'Back out calibrated 3-point IBIS screws', screwDetail: 'Mark calibration depths before removing floating sensor springs.', lift: 'Extract 5-axis IBIS CMOS stage', liftDetail: 'Pop shielded sensor ribbon and lift magnetic stage straight back.', front: false },
  evf_shutter: { tools: ['y000', 'spudger'], screw: 'Unscrew top pentaprism / EVF shroud', screwDetail: 'Remove concealed screws beneath eyecup and hot-shoe rails.', lift: 'Unplug OLED EVF & shutter solenoid', liftDetail: 'Disconnect flat orange flexes before lifting top optical unit.', front: true },
  card_slots: { tools: ['y000', 'tweezers'], screw: 'Unscrew CFexpress / SD card door', screwDetail: 'Free spring hinge bracket and slot shield fasteners.', lift: 'Lift dual-slot reader sub-board', liftDetail: 'Pop mezzanine card reader flex with curved ESD tweezers.', front: false },
  propellers: { tools: ['tweezers'], releaseOnly: true, lift: 'Compress & twist quick-release propellers', liftDetail: 'Push down spring rotor collar and rotate blades 45° to unlock.', front: true },
  motors: { tools: ['y000', 'tweezers'], screw: 'Unscrew carbon arm-tip motor bolts', screwDetail: 'Remove bottom stator mounting bolts beneath each rotor arm.', lift: 'Unsolder / unclip 3-phase ESC motor leads', liftDetail: 'Draw brushless bell and copper stator cleanly out of arm pod.', front: true },
  gimbal: { tools: ['y000', 'tweezers'], screw: 'Unscrew 4 silicone damper mount screws', screwDetail: 'Release vibration-isolation gimbal frame bolts beneath nose cone.', lift: 'Detach micro-coax gimbal cable & lift', liftDetail: 'Slide fragile 3-axis camera harness clear with curved tweezers.', front: true },
  optics: { tools: ['y000', 'spudger'], screw: 'Unscrew pancake lens IPD rail mounts', screwDetail: 'Back out fine carriage screws along the dual-eye bridge.', lift: 'Disconnect dual-4K display flexes & lift', liftDetail: 'Unclip twin high-bandwidth optical engine ribbons cleanly.', front: true },
  dust_bin: { tools: ['spudger'], releaseOnly: true, lift: 'Depress red bin-release catch', liftDetail: 'Push quick-release latch and slide transparent bin cleanly off rail.', front: true },
  cyclones: { tools: ['y000', 'pick'], screw: 'Unscrew Torx ring beneath cyclone shroud', screwDetail: 'Remove recessed fasteners locking radial vortex ring to manifold.', lift: 'Twist & separate 14-cyclone radial core', liftDetail: 'Use opening pick to ease acoustic seal away from motor core.', front: true },
  hepa_filter: { tools: ['spudger'], releaseOnly: true, lift: 'Twist rear HEPA cone counter-clockwise', liftDetail: 'Rotate bayonet lock collar 45° and lift washable filter clear.', front: false },
  motor_core: { tools: ['y000', 'spudger'], screw: 'Remove motor housing clam-shell screws', screwDetail: 'Back out perimeter Torx bolts securing Hyperdymium shroud.', lift: 'Disconnect 25.2V bus lead & lift stator', liftDetail: 'Draw high-RPM ceramic-shaft impeller clear of rubber damper.', front: false },
  cleaner_head: { tools: ['spudger'], releaseOnly: true, lift: 'Release quick-connect cleaner head wand clip', liftDetail: 'Depress red wand latch and unclip 2-pin motor power rail.', front: true },
  glass_door: { tools: ['y000', 'suction'], screw: 'Unscrew front glass hinge pin bolts', screwDetail: 'Support tempered door while removing upper/lower hinge fasteners.', lift: 'Lift smoked glass door cleanly off hinges', liftDetail: 'Set hinged tempered panel flat on padded bench.', front: true },
  top_glass: { tools: ['suction', 'spudger'], releaseOnly: true, lift: 'Lift removable top enclosure glass', liftDetail: 'Latch silicone suction cup cleanly onto upper frame lid and lift clear.', front: true },
  toolhead: { tools: ['y000', 'tweezers'], screw: 'Unscrew 4-wire toolhead cover & gantry bolts', screwDetail: 'Detach magnetic front fan duct and undo linear carriage screws.', lift: 'Unclip USB-C umbilical & PTFE coupler', liftDetail: 'Lift direct-drive extruder and 300°C hotend assembly clear.', front: true },
  gantry: { tools: ['y000', 'spudger'], screw: 'Unscrew corner CoreXY belt idler mounts', screwDetail: 'Slacken tensioners and remove carbon rod bearing cap screws.', lift: 'Slide CoreXY carbon gantry rods free', liftDetail: 'Ease belt-driven rail carriage cleanly out of frame grooves.', front: true },
  build_plate: { tools: ['pick', 'spudger'], releaseOnly: true, lift: 'Flex & peel magnetic PEI spring steel sheet', liftDetail: 'Lift front grip tab off magnetic bed surface cleanly.', front: true },
  top_shell: { tools: ['pick', 'spudger'], releaseOnly: true, lift: 'Unclip knit acoustic dome bezel', liftDetail: 'Run thin opening pick around lower equator seam and lift hemisphere.', front: true },
  led_ring: { tools: ['spudger', 'tweezers'], releaseOnly: true, lift: 'Lift diffused Alexa LED light ring', liftDetail: 'Ease translucent polycarbonate halo ring off bottom base clips.', front: false },
};

for (const [id, m] of Object.entries(EXTRA_REPAIR_META)) {
  const dir = m.front ? 1 : -1;
  const zSide = m.front ? 'max' : 'min';
  REPAIR_PLANS[id] = {
    tools: m.tools,
    removeOffset: [0, 0, dir * 22],
    removeEuler: [0, 0, 0],
    steps: m.releaseOnly
      ? [{ kind: 'pryAndLift', tool: m.tools[0], normal: [0, 0, dir], zSide, points: [[0, 0]], dur: 1.4, title: m.lift, detail: m.liftDetail }]
      : [
          { kind: 'unscrewRel', tool: m.tools[0], screwType: 'y000', normal: [0, 0, dir], rel: [[0.25, 0.72], [0.75, 0.28]], dur: 1.3, title: m.screw, detail: m.screwDetail },
          { kind: 'pryAndLift', tool: m.tools[1] || 'spudger', normal: [0, 0, dir], zSide, points: [[0, 0]], dur: 1.1, title: m.lift, detail: m.liftDetail },
        ],
  };
}

export class RepairDemo {
  constructor(viewer) {
    this.viewer = viewer;
    this.handlers = {};
    this._active = false;
    this.partId = null;
    this.phaseIdx = 0;
    this.phaseT = 0;
    this.done = false;
    this.paused = false;

    this.fx = new THREE.Group();
    this.fx.name = 'repair-demo-fx';
    this.viewer.scene.add(this.fx);

    this.tools = new Map();
    this.screws = [];
    this.tabs = [];
    this.activeToolKey = null;
    this.savedObj = null;
    this.hiddenCovers = [];
    this.curPos = new THREE.Vector3();
    this.curQuat = new THREE.Quaternion();
    this.hasToolPose = false;

    // Soft warm amber adhesive-heating ring
    this.heatRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 6.4, 32),
      new THREE.MeshBasicMaterial({
        color: 0xff7b22,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -6,
      }),
    );
    this.heatRing.visible = false;
    this.fx.add(this.heatRing);

    this._onTick = this._onTick.bind(this);
    this.viewer.on('tick', this._onTick);
  }

  get active() {
    return this._active;
  }

  on(name, fn) {
    (this.handlers[name] ||= []).push(fn);
    return this;
  }

  _emit(name, payload) {
    (this.handlers[name] || []).forEach((fn) => fn(payload));
  }

  _getTool(kind) {
    if (!this.tools.has(kind)) {
      const mesh = createToolMesh(kind);
      mesh.visible = false;
      this.fx.add(mesh);
      this.tools.set(kind, mesh);
    }
    return this.tools.get(kind);
  }

  _setActiveTool(kind) {
    if (this.activeToolKey === kind) return;
    this.activeToolKey = kind;
    if (kind) this._getTool(kind);
    for (const m of this.tools.values()) m.visible = false;
    this.viewer.env?.setActiveTool?.(kind || null);
    this.hasToolPose = false;
  }

  _clearAux() {
    for (const s of this.screws) {
      this.fx.remove(s.mesh);
      s.mesh.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    }
    this.screws = [];
    for (const t of this.tabs) {
      this.fx.remove(t.mesh);
      t.mesh.geometry.dispose();
      t.mesh.material.dispose();
    }
    this.tabs = [];
    this.heatRing.visible = false;
  }

  getPlan(partId, model = this.viewer.model) {
    if (!partId) return null;
    if (model?.repairPlans?.[partId]) return model.repairPlans[partId];
    if (REPAIR_PLANS[partId]) return REPAIR_PLANS[partId];
    const side = model?.parts?.[partId]?.side;
    const tool = side === 'back' ? 'pick' : 'spudger';
    return {
      tools: ['y000', tool],
      removeOffset: side === 'front' ? [0, 0, 22] : [0, 0, -22],
      removeEuler: [0, 0, 0],
      steps: [
        { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', normal: side === 'front' ? [0, 0, 1] : [0, 0, -1], rel: [[0.25, 0.72], [0.75, 0.28]], dur: 1.3, title: 'Unscrew module retaining fasteners', detail: 'Remove the miniature tri-point / Torx fasteners securing this component.' },
        { kind: 'pryAndLift', tool, normal: side === 'front' ? [0, 0, 1] : [0, 0, -1], zSide: side === 'front' ? 'max' : 'min', points: [[0, 0]], dur: 1.0, title: 'Disconnect flex & lift assembly clear', detail: 'Unclip connectors cleanly and extract the module.' },
      ],
    };
  }

  /** Play the interactive repair tool & removal demo for `partId`. */
  play(partId) {
    this.stop(true);
    const model = this.viewer.model;
    const part = model?.parts[partId];
    const plan = this.getPlan(partId, model);
    if (!model || !part || !plan) return;

    this.partId = partId;
    this.part = part;
    this.plan = plan;
    this.targetObj = part.objects[0];
    this.savedObj = {
      obj: this.targetObj,
      pos: this.targetObj.position.clone(),
      quat: this.targetObj.quaternion.clone(),
      vis: this.targetObj.visible,
    };

    // Clear away outer rear cover layers when servicing an internal component so tools reach the bare PCB/battery unobstructed
    this.hiddenCovers = [];
    if (part.side === 'internal') {
      const covers = model.coverIds || ['back_glass', 'camera_island', 'magsafe'];
      for (const cid of covers) {
        if (cid === partId) continue;
        const cp = model.parts[cid]?.objects?.[0];
        if (cp && cp.visible) {
          this.hiddenCovers.push({ obj: cp, vis: cp.visible });
          cp.visible = false;
        }
      }
    }

    // Measure current world box of the target component
    this.baseBox = this.viewer._partBox(part);
    this.baseCenter = this.baseBox.getCenter(new THREE.Vector3());
    this.baseSize = this.baseBox.getSize(new THREE.Vector3());

    this.phaseIdx = 0;
    this.phaseT = 0;
    this.done = false;
    this._active = true;
    this._setupPhase(0);
    this.viewer.dirty = true;
  }

  /** Re-seat the displaced component smoothly back onto the phone and return tool to bench. */
  reseat() {
    if (!this.savedObj) return;
    const { obj, pos, quat, vis } = this.savedObj;
    obj.position.copy(pos);
    obj.quaternion.copy(quat);
    obj.visible = vis;
    for (const c of this.hiddenCovers) c.obj.visible = c.vis;
    this.hiddenCovers = [];
    this._setActiveTool(null);
    this._clearAux();
    this._active = false;
    this.done = false;
    this.viewer.dirty = true;
    this._emit('state', { partId: this.partId, state: 'seated', stepIndex: 0, totalSteps: this.plan?.steps.length || 0 });
  }

  /** Immediately cancel & clean up any running demo (optionally keeping savedObj cleared). */
  stop(restore = true) {
    this._active = false;
    this._setActiveTool(null);
    this._clearAux();
    for (const c of this.hiddenCovers) c.obj.visible = c.vis;
    this.hiddenCovers = [];
    if (restore && this.savedObj) {
      this.savedObj.obj.position.copy(this.savedObj.pos);
      this.savedObj.obj.quaternion.copy(this.savedObj.quat);
      this.savedObj.obj.visible = this.savedObj.vis;
    }
    this.savedObj = null;
    this.partId = null;
    this.done = false;
    this.viewer.dirty = true;
  }

  _setupPhase(idx) {
    this._clearAux();
    if (this.savedObj && this.targetObj) {
      this.stepStartOff = this.targetObj.position.clone().sub(this.savedObj.pos);
      this.stepStartRot = [this.targetObj.rotation.x, this.targetObj.rotation.y, this.targetObj.rotation.z];
    } else {
      this.stepStartOff = new THREE.Vector3();
      this.stepStartRot = [0, 0, 0];
    }
    const step = this.plan.steps[idx];
    if (!step) {
      if (this.savedObj && this.plan) {
        this.targetObj.visible = this.savedObj.vis;
        this.targetObj.position.copy(this.savedObj.pos).add(new THREE.Vector3(...(this.plan.removeOffset || [0, 0, 0])));
        const e = this.plan.removeEuler || [0, 0, 0];
        this.targetObj.rotation.set(e[0], e[1], e[2]);
        if (this.viewer.focusId === this.partId) this.viewer.highlight(this.partId);
      }
      this._setActiveTool(null);
      this.done = true;
      this._active = false;
      this._emit('state', {
        partId: this.partId,
        state: 'done',
        stepIndex: this.plan.steps.length,
        totalSteps: this.plan.steps.length,
        tools: this.plan.tools,
      });
      return;
    }

    this._setActiveTool(step.tool);
    this.viewer.dirty = true;

    const bx = this.baseBox;
    const c = this.baseCenter;
    const sz = this.baseSize;
    const nVec = new THREE.Vector3(...(step.normal || [0, 0, -1])).normalize();

    if (step.kind === 'unscrew' || step.kind === 'unscrewRel') {
      // Hide static Pentalobe mesh when animating individual screws backing out cleanly
      if (this.partId === 'pentalobe_screws') {
        this.targetObj.visible = false;
      }
      const list = [];
      if (step.screws) {
        const modelPos = this.viewer.model.group.position;
        for (const [lx, ly, lz] of step.screws) {
          list.push(new THREE.Vector3(modelPos.x + lx, modelPos.y + ly, modelPos.z + lz));
        }
      } else if (step.rel) {
        const faceZ = step.normal[2] > 0 ? bx.max.z : bx.min.z;
        for (const [rx, ry] of step.rel) {
          list.push(new THREE.Vector3(bx.min.x + sz.x * rx, bx.min.y + sz.y * ry, faceZ));
        }
      }
      for (const p of list) {
        const sm = createMicroScrew(step.screwType || 'y000');
        // Align screw head normal (+Y) along outward normal
        sm.quaternion.setFromUnitVectors(UP, nVec);
        sm.position.copy(p);
        this.fx.add(sm);
        this.screws.push({ mesh: sm, origin: p.clone(), nVec: nVec.clone(), spin: 0 });
      }
    } else if (step.kind === 'pullTabs') {
      // Twin white iPhone battery stretch-release pull tabs
      for (const dy of [-18, 12]) {
        const mat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.55, side: THREE.DoubleSide });
        const geo = new THREE.PlaneGeometry(5.5, 16);
        const mesh = new THREE.Mesh(geo, mat);
        const p = new THREE.Vector3(bx.max.x - 4, c.y + dy, bx.min.z - 0.5);
        mesh.position.copy(p);
        mesh.rotation.z = -0.35;
        this.fx.add(mesh);
        this.tabs.push({ mesh, origin: p.clone() });
      }
    } else if (step.kind === 'heatPerimeter') {
      this.heatRing.visible = true;
    }

    this._emit('state', {
      partId: this.partId,
      state: 'playing',
      stepIndex: idx,
      totalSteps: this.plan.steps.length,
      step,
      toolMeta: TOOL_META[step.tool],
    });
  }

  _poseTool(toolKind, pos, dirVec, spinAngle = 0) {
    const tool = this._getTool(toolKind);
    _q1.setFromUnitVectors(UP, _v2.copy(dirVec).normalize());
    if (!this.hasToolPose) {
      this.curPos.copy(pos);
      this.curQuat.copy(_q1);
      this.hasToolPose = true;
    } else {
      this.curPos.lerp(pos, 0.28);
      this.curQuat.slerp(_q1, 0.28);
    }
    tool.position.copy(this.curPos);
    tool.quaternion.copy(this.curQuat);
    if (spinAngle) tool.rotateY(spinAngle);
    tool.visible = true;
  }

  _onTick({ dt }) {
    if (!this._active || !this.plan || this.paused) return;
    const step = this.plan.steps[this.phaseIdx];
    if (!step) return;

    this.phaseT += dt;
    const u = clamp(this.phaseT / step.dur, 0, 1);
    const bx = this.baseBox;
    const c = this.baseCenter;
    const sz = this.baseSize;
    const faceZ = step.zSide === 'max' ? bx.max.z : bx.min.z;
    const normal = new THREE.Vector3(...(step.normal || [0, 0, -1])).normalize();

    if (step.kind === 'unscrew' || step.kind === 'unscrewRel') {
      const n = this.screws.length;
      const seg = 1 / Math.max(1, n);
      const curI = Math.min(n - 1, Math.floor(u / seg));
      const localU = clamp((u - curI * seg) / seg, 0, 1);

      for (let i = 0; i < n; i++) {
        const sc = this.screws[i];
        let progress = 0;
        if (i < curI) progress = 1;
        else if (i === curI) progress = easeIO(localU);
        const pullDist = progress * 8.5;
        sc.mesh.position.copy(sc.origin).addScaledVector(sc.nVec, pullDist);
        sc.mesh.quaternion.setFromUnitVectors(UP, sc.nVec);
        sc.mesh.rotateY(-progress * Math.PI * 6);
        sc.mesh.visible = i > curI ? true : progress < 0.96 || this.partId === 'pentalobe_screws';
      }

      const activeScrew = this.screws[curI];
      if (activeScrew) {
        // Angle slightly toward viewer if horizontal, or pure axis for bottom rail
        _v1.copy(activeScrew.nVec);
        const tipPos = activeScrew.mesh.position.clone().addScaledVector(activeScrew.nVec, 0.35);
        this._poseTool(step.tool, tipPos, _v1, -localU * Math.PI * 6);
      }
      if (this.partId === 'pentalobe_screws' && u > 0.95) {
        // Keep extracted screws clearly visible after animation finishes
        for (const sc of this.screws) sc.mesh.visible = true;
      }
    } else if (step.kind === 'heatPerimeter') {
      // Sweep perimeter rectangle (bottom -> left -> top -> right -> bottom)
      const pad = 4;
      const x0 = bx.min.x + pad, x1 = bx.max.x - pad;
      const y0 = bx.min.y + pad, y1 = bx.max.y - pad;
      const zFace = faceZ + normal.z * 2.5;
      const t4 = u * 4;
      let px = c.x, py = y0;
      if (t4 < 1) { px = x0 + (x1 - x0) * t4; py = y0; }
      else if (t4 < 2) { px = x1; py = y0 + (y1 - y0) * (t4 - 1); }
      else if (t4 < 3) { px = x1 - (x1 - x0) * (t4 - 2); py = y1; }
      else { px = x0; py = y1 - (y1 - y0) * (t4 - 3); }

      _v1.set(px, py, zFace);
      const aim = _v2.copy(normal).add(new THREE.Vector3(normal.z < 0 ? -0.18 : 0.18, 0.25, 0)).normalize();
      this._poseTool(step.tool, _v1, aim);

      this.heatRing.position.set(px, py, faceZ + normal.z * 0.6);
      this.heatRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      this.heatRing.scale.setScalar(0.85 + 0.25 * Math.sin(u * Math.PI * 10));
      this.heatRing.material.opacity = 0.65 * Math.sin(u * Math.PI);
    } else if (step.kind === 'suctionPull') {
      const pullCurve = u < 0.28 ? 0 : easeOut((u - 0.28) / 0.72);
      const attachY = bx.min.y + sz.y * 0.24;
      const cupPos = new THREE.Vector3(c.x, attachY, faceZ);
      if (step.pull) {
        cupPos.addScaledVector(new THREE.Vector3(...step.pull), pullCurve);
        this.targetObj.position.copy(this.savedObj.pos).addScaledVector(new THREE.Vector3(...step.pull), pullCurve);
      }
      if (step.tilt) {
        this.targetObj.rotation.set(
          step.tilt[0] * pullCurve,
          step.tilt[1] * pullCurve,
          step.tilt[2] * pullCurve,
        );
      }
      this._poseTool(step.tool, cupPos, normal);
    } else if (step.kind === 'slicePerimeter') {
      const x0 = bx.min.x + 1.2, x1 = bx.max.x - 1.2;
      const y0 = bx.min.y + 1.2, y1 = bx.max.y - 1.2;
      const t4 = u * 4;
      let px = c.x, py = y0;
      const edgeAim = new THREE.Vector3();
      if (t4 < 1) { px = x0 + (x1 - x0) * t4; py = y0; edgeAim.set(0.25, -0.78, normal.z * 0.55); }
      else if (t4 < 2) { px = x1; py = y0 + (y1 - y0) * (t4 - 1); edgeAim.set(0.78, 0.2, normal.z * 0.55); }
      else if (t4 < 3) { px = x1 - (x1 - x0) * (t4 - 2); py = y1; edgeAim.set(-0.25, 0.78, normal.z * 0.55); }
      else { px = x0; py = y1 - (y1 - y0) * (t4 - 3); edgeAim.set(-0.78, -0.2, normal.z * 0.55); }

      this._poseTool(step.tool, new THREE.Vector3(px, py, faceZ + normal.z * 0.8), edgeAim);
    } else if (step.kind === 'pullTabs') {
      const n = this.tabs.length;
      const seg = 1 / Math.max(1, n);
      const idx = Math.min(n - 1, Math.floor(u / seg));
      const lu = clamp((u - idx * seg) / seg, 0, 1);
      const pull = easeIO(lu);
      const tab = this.tabs[idx];
      if (tab) {
        tab.mesh.position.set(
          tab.origin.x + pull * 22,
          tab.origin.y + pull * 10,
          tab.origin.z - pull * 4,
        );
        tab.mesh.scale.y = 1 + pull * 1.4;
        const tip = tab.mesh.position.clone().add(new THREE.Vector3(3, 5, -1));
        this._poseTool(step.tool, tip, new THREE.Vector3(0.55, 0.35, -0.75));
      }
    } else if (step.kind === 'pryAndLift') {
      const pts = step.points || [[0, 0]];
      const seg = 1 / pts.length;
      const idx = Math.min(pts.length - 1, Math.floor(u / seg));
      const lu = clamp((u - idx * seg) / seg, 0, 1);
      const [ox, oy] = pts[idx];
      const baseX = c.x + ox;
      const baseY = c.y + oy;
      let surf = new THREE.Vector3(baseX, baseY, faceZ);
      if (step.zSide === 'xMin') surf.set(bx.min.x, baseY, c.z + ox);
      else if (step.zSide === 'xMax') surf.set(bx.max.x, baseY, c.z + ox);

      const pryAngle = Math.sin(lu * Math.PI) * 0.42;
      const aim = _v2.copy(normal).add(new THREE.Vector3(normal.z ? 0.32 : 0, 0.45 + pryAngle, normal.z ? 0 : 0.32)).normalize();
      this._poseTool(step.tool, surf, aim);

      // On the last step of the plan, smoothly slide the removed component clear from any open pull pose!
      if (this.phaseIdx === this.plan.steps.length - 1) {
        const lift = easeOut(clamp((u - 0.35) / 0.65, 0, 1));
        const off = new THREE.Vector3(...this.plan.removeOffset);
        const eul = this.plan.removeEuler;
        this.targetObj.position.copy(this.savedObj.pos).addScaledVector(this.stepStartOff, 1 - lift).addScaledVector(off, lift);
        this.targetObj.rotation.set(
          this.stepStartRot[0] * (1 - lift) + eul[0] * lift,
          this.stepStartRot[1] * (1 - lift) + eul[1] * lift,
          this.stepStartRot[2] * (1 - lift) + eul[2] * lift,
        );
        if (this.viewer.focusId === this.partId) this.viewer.highlight(this.partId);
      }
    }

    if (this.viewer.focusId === this.partId && step.kind === 'suctionPull') {
      this.viewer.highlight(this.partId);
    }

    this.viewer.dirty = true;

    if (this.phaseT >= step.dur) {
      this.phaseIdx++;
      this.phaseT = 0;
      this._setupPhase(this.phaseIdx);
    }
  }
}
