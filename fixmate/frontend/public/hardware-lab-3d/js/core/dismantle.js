import * as THREE from 'three';
import { rrShape } from './builder.js';
import { createToolMesh, createMicroScrew, TOOL_META } from './tools.js';

const ORANGE = 0xff6a2b;
const PHONE_X = 50;
const PHONE_Z = -68;
const TRAY_GAP = 12.0;
const SLOT_PAD = 5.0;
const SLOT_MIN = 11.5;
const FOAM_PAD = 4.5;
const CAM_DIR = new THREE.Vector3(-0.08, 1.08, 0.68).normalize();
const ISO_DIR = new THREE.Vector3(-0.42, 0.72, 0.78).normalize();

const UP = new THREE.Vector3(0, 1, 0);
const XAX = new THREE.Vector3(1, 0, 0);
const ZAX = new THREE.Vector3(0, 0, 1);

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _t = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _bx = new THREE.Box3();

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Real-world service teardown sequence from closed iPhone 16 Pro Max -> bare Titanium chassis
const DISMANTLE_ORDER = [
  'pentalobe_screws',
  'back_glass',
  'camera_island',
  'magsafe',
  'battery',
  'lidar_flex',
  'camera_modules',
  'logic_board',
  'antenna_5g',
  'sim_esim',
  'truedepth',
  'earpiece',
  'vol_flex',
  'btn_flex',
  'usbc',
  'taptic',
  'speaker',
  'lower_antenna',
  'display',
];

// World-flat (Y-up) tool choreography specs per component ID
const FLAT_PLANS = {
  pentalobe_screws: {
    tools: ['p2'],
    steps: [
      { kind: 'unscrewEdge', tool: 'p2', screwType: 'p2', dur: 1.8, title: 'Unscrew bottom P2 Pentalobe screws (×2)', detail: 'Back out both 0.8 mm 5-lobe security screws flanking the USB-C port.' },
    ],
  },
  back_glass: {
    tools: ['heatgun', 'suction', 'pick', 'spudger'],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', dur: 1.4, title: 'Warm Back Glass IP68 perimeter seal (65°C)', detail: 'Sweep hot-air nozzle smoothly along rear bezel adhesive.' },
      { kind: 'suctionPull', tool: 'suction', dur: 1.1, title: 'Latch suction cup & pull opening gap', detail: 'Attach silicone cup near bottom half and lift upward to open a 3 mm seam.' },
      { kind: 'slicePerimeter', tool: 'pick', dur: 1.6, title: 'Slice waterproof adhesive with ESD pick', detail: 'Trace blue nylon opening pick cleanly around all four corners.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[0, -14], [10, -16]], dur: 0.9, title: 'Unclip coil flex & move Back Glass to tray', detail: 'Pop MagSafe coil connector off midframe and seat panel in tray.' },
    ],
  },
  camera_island: {
    tools: ['heatgun', 'pick'],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', dur: 1.1, title: 'Soften Pro Camera plateau ring', detail: 'Warm perimeter glass ring around triple sapphire lenses.' },
      { kind: 'slicePerimeter', tool: 'pick', dur: 1.1, title: 'Separate bezel & lift to tray', detail: 'Work ESD opening pick under plateau rim and lift cleanly.' },
    ],
  },
  magsafe: {
    tools: ['heatgun', 'spudger'],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', dur: 1.0, title: 'Warm MagSafe coil & 18-magnet foil', detail: 'Soften pressure-sensitive adhesive backing.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[-12, 0], [12, 0]], dur: 1.0, title: 'Peel inductive coil to tray', detail: 'Lift copper MagSafe ring and alignment magnet clear.' },
    ],
  },
  battery: {
    tools: ['spudger', 'tweezers'],
    steps: [
      { kind: 'pryAndLift', tool: 'spudger', pts: [[-14, -4]], dur: 0.8, title: 'Disconnect Battery BMS connector', detail: 'Pop battery FPC press-fit header off logic board first.' },
      { kind: 'pullTabs', tool: 'tweezers', dur: 1.5, title: 'Pull white stretch-release adhesive tabs', detail: 'Grip each tab with curved ESD tweezers and pull steadily until adhesive frees.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[10, 6]], dur: 0.8, title: 'Lift 4,685 mAh battery to tray', detail: 'Remove L-shaped foil cell without flexing pouch.' },
    ],
  },
  logic_board: {
    tools: ['y000', 'spudger'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.2, 0.2], [0.8, 0.24], [0.24, 0.8], [0.76, 0.78]], dur: 1.5, title: 'Remove 4 Y000 logic board screws', detail: 'Turn counter-clockwise to remove EMI shield and standoff screws.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[-8, 6], [4, -4], [10, 8]], dur: 1.0, title: 'Pop FPC flexes & lift A18 Pro PCB', detail: 'Release display, camera, and charging connectors cleanly.' },
    ],
  },
  camera_modules: {
    tools: ['y000', 'spudger'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.22, 0.22], [0.78, 0.5], [0.25, 0.8]], dur: 1.3, title: 'Unscrew triple-camera bracket (Y000 × 3)', detail: 'Back out retention cowling screws anchoring the optical array.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[8, -8], [8, 0], [8, 8]], dur: 1.0, title: 'Unclip 3 sensor flexes & extract module', detail: 'Disconnect triple FPC headers and move 48 MP + 5× Tetraprism array to tray.' },
    ],
  },
  usbc: {
    tools: ['y000', 'spudger'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.4, 0.22], [0.4, 0.78]], dur: 1.1, title: 'Unscrew USB-C port clamp (Y000 × 2)', detail: 'Free the lower Type-C receptacle sleeve from the titanium bezel.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[-6, 0]], dur: 0.9, title: 'Lift USB-C charging flex to tray', detail: 'Slide Type-C port cleanly inward and into tray.' },
    ],
  },
  taptic: {
    tools: ['y000', 'spudger'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.22, 0.5], [0.5, 0.22], [0.8, 0.5]], dur: 1.2, title: 'Remove 3 Taptic Engine screws', detail: 'Unfasten Y000 screws securing the linear resonant actuator.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[0, -6]], dur: 0.9, title: 'Disconnect haptic flex & lift actuator', detail: 'Pop drive connector and park Taptic Engine in tray.' },
    ],
  },
  speaker: {
    tools: ['y000', 'spudger'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.22, 0.22], [0.8, 0.3], [0.45, 0.8]], dur: 1.2, title: 'Unscrew bottom loudspeaker housing', detail: 'Remove Y000 fasteners clamping the sealed acoustic box.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[-4, 0]], dur: 0.9, title: 'Lift acoustic box off spring contacts', detail: 'Move lower loudspeaker cleanly onto parts tray.' },
    ],
  },
  truedepth: {
    tools: ['y000', 'spudger'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.5, 0.2], [0.5, 0.8]], dur: 1.1, title: 'Unscrew Face ID bracket screws', detail: 'Release retaining shield over TrueDepth cameras.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[4, -4], [4, 4]], dur: 0.9, title: 'Pop dual Face ID flexes & lift', detail: 'Unclip sensor cables and transfer module to tray.' },
    ],
  },
  earpiece: {
    tools: ['y000', 'tweezers'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.45, 0.22], [0.45, 0.78]], dur: 1.1, title: 'Unscrew top earpiece speaker', detail: 'Remove top Y000 fasteners.' },
      { kind: 'pryAndLift', tool: 'tweezers', pts: [[0, 0]], dur: 0.9, title: 'Extract earpiece speaker with tweezers', detail: 'Lift upper speaker & ambient sensor flex cleanly.' },
    ],
  },
  lidar_flex: {
    tools: ['y000', 'tweezers'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.3, 0.3], [0.7, 0.7]], dur: 1.0, title: 'Remove LiDAR & Flash retainer screws', detail: 'Release optical sensor bracket.' },
      { kind: 'pryAndLift', tool: 'tweezers', pts: [[0, 0]], dur: 0.9, title: 'Lift LiDAR VCSEL flex to tray', detail: 'Detach flex connector with ESD tweezers.' },
    ],
  },
  sim_esim: {
    tools: ['y000', 'spudger'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'standoff', rel: [[0.25, 0.5], [0.75, 0.5]], dur: 1.1, title: 'Unscrew SIM / eSIM shield standoffs', detail: 'Back out dual standoff fasteners.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[0, 0]], dur: 0.8, title: 'Unclip SIM daughterboard', detail: 'Disconnect board-to-board header cleanly.' },
    ],
  },
  lower_antenna: {
    tools: ['y000', 'tweezers'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.3, 0.4], [0.7, 0.6]], dur: 1.0, title: 'Remove barometric vent bracket screws', detail: 'Unscrew lower-left diversity antenna fasteners.' },
      { kind: 'pryAndLift', tool: 'tweezers', pts: [[0, 0]], dur: 0.8, title: 'Lift vent & antenna flex', detail: 'Peel pressure membrane clear into tray.' },
    ],
  },
  antenna_5g: {
    tools: ['y000', 'tweezers'],
    steps: [
      { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.25, 0.5], [0.75, 0.5]], dur: 1.1, title: 'Unscrew 5G mmWave module bracket', detail: 'Remove mmWave retaining screws.' },
      { kind: 'pryAndLift', tool: 'tweezers', pts: [[-6, 0], [6, 0]], dur: 0.9, title: 'Unclip coax RF leads & extract antenna', detail: 'Lift micro-coax plugs with fine tweezers.' },
    ],
  },
  vol_flex: {
    tools: ['spudger', 'tweezers'],
    steps: [
      { kind: 'pryAndLift', tool: 'spudger', pts: [[8, 0]], dur: 0.8, title: 'Pop Action & Volume FPC connector', detail: 'Release left-rail flex plug.' },
      { kind: 'pryAndLift', tool: 'tweezers', pts: [[-8, 0], [6, 0]], dur: 0.9, title: 'Peel left-rail dome switch strip', detail: 'Extract adhesive switch flex with tweezers.' },
    ],
  },
  btn_flex: {
    tools: ['spudger', 'tweezers'],
    steps: [
      { kind: 'pryAndLift', tool: 'spudger', pts: [[-8, 0]], dur: 0.8, title: 'Pop Power & Camera Control flex', detail: 'Release right-rail flex plug.' },
      { kind: 'pryAndLift', tool: 'tweezers', pts: [[-8, 0], [8, 0]], dur: 0.9, title: 'Peel right-rail switch carrier', detail: 'Lift tactile & force-sense ribbon to tray.' },
    ],
  },
  display: {
    tools: ['heatgun', 'suction', 'pick', 'spudger'],
    steps: [
      { kind: 'heatPerimeter', tool: 'heatgun', dur: 1.3, title: 'Heat Ceramic Shield display perimeter', detail: 'Warm perimeter waterproof gasket around 6.9" OLED.' },
      { kind: 'suctionPull', tool: 'suction', dur: 1.1, title: 'Break display seal with suction cup', detail: 'Pull OLED frame gently away from titanium chassis.' },
      { kind: 'slicePerimeter', tool: 'pick', dur: 1.4, title: 'Slice display clips with ESD pick', detail: 'Run thin nylon pick around all 4 edges.' },
      { kind: 'pryAndLift', tool: 'spudger', pts: [[-10, 6]], dur: 0.9, title: 'Lift Super Retina XDR Display to tray', detail: 'Clear OLED glass from stripped Titanium Midframe!' },
    ],
  },
};

const EXTRA_FLAT_META = {
  vapor_chamber: { tools: ['y000', 'spudger'], screw: 'Unscrew copper vapor chamber', screwD: 'Loosen Y000 standoff fasteners clamping the graphite/copper cooling plate.', lift: 'Lift vapor chamber to tray', liftD: 'Release TIM thermal pad gently and organize onto tray.' },
  stylus_pen: { tools: ['tweezers'], release: true, lift: 'Extract stylus pen to tray', liftD: 'Unlatch spring lock and draw stylus cleanly out of bay.' },
  keypad: { tools: ['y000', 'tweezers'], screw: 'Unscrew tactile keypad frame', screwD: 'Remove perimeter micro-screws anchoring keyboard matrix.', lift: 'Disconnect dome matrix flex', liftD: 'Lift keypad PCB cleanly onto parts tray.' },
  hinge: { tools: ['y000', 'spudger'], screw: 'Unscrew geared hinge brackets', screwD: 'Remove precision hinge spine screws carefully.', lift: 'Extract articulated hinge core', liftD: 'Route folding ribbon cleanly out of hinge housing.' },
  kickstand: { tools: ['y000', 'spudger'], screw: 'Unscrew friction kickstand bolts', screwD: 'Remove concealed hinge torque screws cleanly.', lift: 'Lift hinged kickstand to tray', liftD: 'Separate aluminum kickstand cleanly from rear housing.' },
  strap: { tools: ['spudger'], release: true, lift: 'Release quick-lock strap latches', liftD: 'Slide watch/headset strap lug latches clear.' },
  band_lugs: { tools: ['tweezers'], release: true, lift: 'Remove strap lug collars', liftD: 'Slide quick-release titanium lug locks out.' },
  sensors: { tools: ['y000', 'tweezers'], screw: 'Unscrew optical sensor module', screwD: 'Back out fasteners securing vision/bio sensor carrier.', lift: 'Pop sensor FPC to tray', liftD: 'Disconnect delicate optical array ribbon cleanly.' },
  keyboard: { tools: ['y000', 'spudger'], screw: 'Unscrew upper keyboard tray', screwD: 'Back out deck retention fasteners around key frame.', lift: 'Disconnect key matrix flexes', liftD: 'Pop ZIF headers and organize keyboard onto tray.' },
  trackpad: { tools: ['y000', 'spudger'], screw: 'Remove Force Touch bracket screws', screwD: 'Back out perimeter trackpad shim fasteners.', lift: 'Disconnect IPD trackpad flex', liftD: 'Lift glass trackpad clear of palmrest bay.' },
  cooling: { tools: ['y000', 'spudger'], screw: 'Unscrew heatsink & fan bolts', screwD: 'Loosen captured cooler screws cleanly.', lift: 'Unplug fan cable & lift cooler', liftD: 'Clear paste seal and move thermal module to tray.' },
  ssd: { tools: ['y000', 'spudger'], screw: 'Unscrew M.2 NVMe mount screw', screwD: 'Back out single standoff fastener securing SSD.', lift: 'Draw NVMe flash module clear', liftD: 'Slide storage PCB out of M.2 connector cleanly.' },
  stand: { tools: ['y000', 'spudger'], screw: 'Unscrew aluminum stand bolts', screwD: 'Remove recessed stand hinge screws.', lift: 'Lift machined aluminum stand', liftD: 'Separate desktop stand assembly cleanly.' },
  controls: { tools: ['y000', 'tweezers'], screw: 'Unscrew thumbstick & trigger frame', screwD: 'Back out gimbal and trigger bracket fasteners.', lift: 'Release stick ZIF ribbon', liftD: 'Lift thumbstick & trigger modules into tray.' },
  optical_drive: { tools: ['y000', 'spudger'], screw: 'Unscrew optical disc bay bolt', screwD: 'Free modular Blu-ray drive screw cleanly.', lift: 'Slide optical drive to tray', liftD: 'Detach rear drive header cleanly.' },
  psu: { tools: ['y000', 'spudger'], screw: 'Unscrew internal PSU mount', screwD: 'Remove heavy chassis ground/mount fasteners.', lift: 'Disconnect DC harness & lift PSU', liftD: 'Move shielded power brick into parts tray.' },
  earbuds: { tools: ['spudger'], release: true, lift: 'Extract earbuds & cradle pods', liftD: 'Lift dual acoustic pods into teardown tray.' },
  earpads: { tools: ['pick'], release: true, lift: 'Unclip twist-lock earpad cushions', liftD: 'Pry perimeter clip snaps and park earpads on tray.' },
  headband: { tools: ['y000', 'spudger'], screw: 'Unscrew yoke hinge trim screws', screwD: 'Open swivel covers to free steel band joints.', lift: 'Disconnect bridge flex & lift', liftD: 'Separate articulated headband cleanly.' },
  front_lens: { tools: ['spudger'], release: true, lift: 'Unlock bayonet front lens element', liftD: 'Rotate front optic locking ring and lift clear.' },
  bayonet_mount: { tools: ['y000', 'tweezers'], screw: 'Unscrew 4 stainless flange bolts', screwD: 'Remove high-torque metal mount fasteners.', lift: 'Lift mount & pogo pin collar', liftD: 'Detach optical lens contact flex cleanly.' },
  sensor_ibis: { tools: ['y000', 'spudger'], screw: 'Remove 3 calibrated IBIS bolts', screwD: 'Back out floating sensor stabilization springs.', lift: 'Extract 5-axis CMOS carrier', liftD: 'Pop high-speed sensor FPC onto tray.' },
  evf_shutter: { tools: ['y000', 'spudger'], screw: 'Unscrew top EVF prism shroud', screwD: 'Free hot-shoe & finder bay fasteners cleanly.', lift: 'Unplug EVF & shutter unit', liftD: 'Detach top ribbons cleanly.' },
  card_slots: { tools: ['y000', 'tweezers'], screw: 'Unscrew CFexpress / SD card cage', screwD: 'Remove dual media slot shield screws.', lift: 'Pop card-reader flex to tray', liftD: 'Organize card reader sub-board in tray.' },
  propellers: { tools: ['tweezers'], release: true, lift: 'Twist off quick-release propellers', liftD: 'Depress rotor hub locks and remove blades.' },
  motors: { tools: ['y000', 'tweezers'], screw: 'Unscrew carbon arm motor bolts', screwD: 'Remove underside motor housing bolts.', lift: 'Detach 3-phase leads & lift motors', liftD: 'Pull brushless stator out of arm pod.' },
  gimbal: { tools: ['y000', 'tweezers'], screw: 'Unscrew gimbal damper plate', screwD: 'Back out vibration-mount frame screws.', lift: 'Unclip micro-coax & lift gimbal', liftD: 'Transfer 3-axis camera cleanly into tray.' },
  optics: { tools: ['y000', 'spudger'], screw: 'Unscrew pancake IPD bridge', screwD: 'Back out carriage guide screws cleanly.', lift: 'Unplug twin micro-OLED ribbons', liftD: 'Lift dual optical barrel engine onto tray.' },
  dust_bin: { tools: ['spudger'], release: true, lift: 'Unlatch clear dust bin', liftD: 'Depress red bin catch and park polycarbonate drum.' },
  cyclones: { tools: ['y000', 'pick'], screw: 'Unscrew cyclone shroud ring', screwD: 'Remove recessed manifold bolts cleanly.', lift: 'Separate 14-cyclone vortex core', liftD: 'Transfer radial cone array onto tray.' },
  hepa_filter: { tools: ['spudger'], release: true, lift: 'Twist bayonet HEPA filter clear', liftD: 'Rotate rear pleated filter 45° and park in tray.' },
  motor_core: { tools: ['y000', 'spudger'], screw: 'Unscrew digital motor clam-shell', screwD: 'Back out shrouded Hyperdymium fasteners.', lift: 'Disconnect 25.2V bus & lift motor', liftD: 'Extract 125k RPM impeller neatly.' },
  cleaner_head: { tools: ['spudger'], release: true, lift: 'Unclip Fluffy Optic cleaner head', liftD: 'Depress quick latch and free roller bar motor.' },
  glass_door: { tools: ['y000', 'suction'], screw: 'Unscrew tempered glass door hinges', screwD: 'Support door weight while loosening hinge pins.', lift: 'Move glass door cleanly to tray', liftD: 'Lower smoked glass safely onto ESD foam.' },
  top_glass: { tools: ['suction'], release: true, lift: 'Lift top glass lid via suction', liftD: 'Clear top frame panel onto workbench tray.' },
  toolhead: { tools: ['y000', 'tweezers'], screw: 'Unscrew direct extruder & hotend', screwD: 'Back out carriage bolts and open front duct cover.', lift: 'Unplug umbilical & PTFE coupler', liftD: 'Transfer toolhead cleanly onto tray.' },
  gantry: { tools: ['y000', 'spudger'], screw: 'Unscrew CoreXY carbon rail caps', screwD: 'Slacken tensioners and release linear rods.', lift: 'Lift carbon fiber X-gantry', liftD: 'Move lightweight X-rods safely to tray.' },
  build_plate: { tools: ['pick'], release: true, lift: 'Peel magnetic PEI build plate', liftD: 'Lift flexible spring-steel plate off bed magnets.' },
  top_shell: { tools: ['pick'], release: true, lift: 'Pry acoustic fabric upper shell', liftD: 'Run opening pick along seam and lift knit dome.' },
  led_ring: { tools: ['spudger'], release: true, lift: 'Lift bottom Alexa LED halo ring', liftD: 'Ease light diffuser gently off base frame.' },
};

for (const [id, m] of Object.entries(EXTRA_FLAT_META)) {
  FLAT_PLANS[id] = {
    tools: m.tools,
    steps: m.release
      ? [{ kind: 'pryAndLift', tool: m.tools[0], pts: [[0, 0]], dur: 1.1, title: m.lift, detail: m.liftD }]
      : [
          { kind: 'unscrewRel', tool: m.tools[0], screwType: 'y000', rel: [[0.25, 0.3], [0.75, 0.7]], dur: 1.1, title: m.screw, detail: m.screwD },
          { kind: 'pryAndLift', tool: m.tools[1] || 'spudger', pts: [[0, 0]], dur: 0.9, title: m.lift, detail: m.liftD },
        ],
  };
}

function localBox(objs, ref, out = new THREE.Box3()) {
  out.makeEmpty();
  ref.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(ref.matrixWorld).invert();
  const walk = (o) => {
    if (!o.visible) return;
    if (o.isMesh && o.geometry) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      _m.multiplyMatrices(inv, o.matrixWorld);
      _bx.copy(o.geometry.boundingBox).applyMatrix4(_m);
      out.union(_bx);
    }
    for (const c of o.children) walk(c);
  };
  objs.forEach(walk);
  return out;
}

function poseBox(lbox, pos, quat, out) {
  out.makeEmpty();
  for (let i = 0; i < 8; i++) {
    _c.set(
      i & 1 ? lbox.max.x : lbox.min.x,
      i & 2 ? lbox.max.y : lbox.min.y,
      i & 4 ? lbox.max.z : lbox.min.z,
    )
      .applyQuaternion(quat)
      .add(pos);
    out.expandByPoint(_c);
  }
  return out;
}

function firstSentence(text = '') {
  const m = /[.!?…](?=\s+[A-Z“"'(]|\s*$)/.exec(text.length > 24 ? text.slice(24) : text);
  return m ? text.slice(0, (text.length > 24 ? 24 : 0) + m.index + 1) : text;
}

/** Glowing highlight marker lying flat on XZ plane. */
class Marker {
  constructor(slabOp, lineOp) {
    const mk = (opacity) =>
      new THREE.MeshBasicMaterial({
        color: ORANGE,
        transparent: true,
        opacity,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -6,
      });
    this.slabOp = slabOp;
    this.lineOp = lineOp;
    this.slab = new THREE.Mesh(new THREE.BufferGeometry(), mk(slabOp));
    this.line = new THREE.Mesh(new THREE.BufferGeometry(), mk(lineOp));
    this.group = new THREE.Group();
    this.group.add(this.slab, this.line);
    this.group.visible = false;
    this.group.renderOrder = 4;
    this.w = this.d = -1;
  }

  size(w, d, lw = 0.65) {
    if (Math.abs(w - this.w) < 1e-3 && Math.abs(d - this.d) < 1e-3) return;
    this.w = w;
    this.d = d;
    const r = Math.min(2.0, w * 0.25, d * 0.25);
    const flat = (shape) => {
      const g = new THREE.ShapeGeometry(shape, 10);
      g.rotateX(-Math.PI / 2);
      return g;
    };
    const ring = rrShape(w + 2 * lw, d + 2 * lw, r + lw);
    ring.holes.push(rrShape(w, d, r));
    this.slab.geometry.dispose();
    this.line.geometry.dispose();
    this.slab.geometry = flat(rrShape(w, d, r));
    this.line.geometry = flat(ring);
  }

  fade(k) {
    this.slab.material.opacity = this.slabOp * k;
    this.line.material.opacity = this.lineOp * (0.45 + 0.55 * k);
  }

  dispose() {
    for (const m of [this.slab, this.line]) {
      m.geometry.dispose();
      m.material.dispose();
    }
  }
}

/**
 * Interactive Guided Teardown ("Dismantle it") Workbench.
 * Click any component on the phone (or list/pin) to dispatch the actual 3D repair tool
 * from the workbench caddy, remove fasteners/adhesive/flexes, and organize parts onto the tray.
 */
export class DismantleWorkbench {
  constructor(viewer) {
    this.viewer = viewer;
    this.handlers = {};
    this._active = false;
    for (const k of ['_tick', '_down', '_move', '_leave', '_camStart']) {
      this[k] = this[k].bind(this);
    }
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

  start(def) {
    const v = this.viewer;
    if (this._active) this.stop();
    if (!v.model) throw new Error('DismantleWorkbench.start: mount model first');

    this.def = def;
    this.model = v.model;
    this.root = v.model.group;
    const dom = (this.dom = v.renderer.domElement);
    const c = v.controls;
    const sc = v.key.shadow.camera;

    this.saved = {
      locked: v.locked,
      autoRotate: v.autoRotate,
      frame: { ...v.frame },
      enabled: c.enabled,
      maxPolar: c.maxPolarAngle,
      minDist: c.minDistance,
      maxDist: c.maxDistance,
      camNear: v.camera.near,
      groundY: v.ground.position.y,
      cursor: dom.style.cursor,
      shadow: [sc.left, sc.right, sc.top, sc.bottom, sc.far],
      rootPos: this.root.position.clone(),
      rootQuat: this.root.quaternion.clone(),
      explode: this.model.explodeFactor,
    };

    // Lay intact phone flat on ESD foam cradle with rear panel facing +Y up
    this.model.setExplode(0);
    const q1 = new THREE.Quaternion().setFromAxisAngle(ZAX, Math.PI / 2);
    const q2 = new THREE.Quaternion().setFromAxisAngle(XAX, Math.PI / 2);
    this.root.quaternion.copy(q2.multiply(q1));
    this.root.position.set(PHONE_X, this.model.d / 2 + 1.05, PHONE_Z);
    this.root.updateMatrixWorld(true);

    v.locked = true;
    v.autoRotate = false;
    v.focusId = null;
    v.highlight(null);
    v.hoverBox.visible = false;
    v.ground.position.y = 0;
    v.camera.near = 4;
    v.camera.updateProjectionMatrix();
    c.maxPolarAngle = Math.PI * 0.47;
    c.minDistance = 70;

    this.phase = 'play';
    this.autoAll = false;
    this.showAllPins = false;
    this.working = null; // { piece, plan, stepIdx, t, baseBox, center, size }
    this.hoverPiece = null;
    this.lastPiece = null;
    this.flashPiece = null;
    this.flashUntil = 0;
    this.timers = [];
    this.clock = 0;
    this.t0 = performance.now();
    this.timing = true;
    this.shownSec = -1;
    this.camTouched = false;
    this.ndc = new THREE.Vector2();
    this.ptrPx = { x: 0, y: 0 };
    this.ptrIn = false;
    this.ray = new THREE.Raycaster();
    this.toolMeshes = new Map();
    this.activeToolKey = null;
    this.auxScrews = [];
    this.auxTabs = [];
    this.toolPos = new THREE.Vector3();
    this.toolQuat = new THREE.Quaternion();
    this.hasToolPose = false;

    this._collect();
    this._buildFx();
    this._buildUi();
    this._active = true;
    this._measure();
    this._layout();
    v.env?.setMode?.('assembly');
    v.env?.setBoard?.({ w: this.model.h, h: this.model.w });
    this._fitShadows();

    dom.addEventListener('pointerdown', this._down, true);
    dom.addEventListener('pointermove', this._move);
    dom.addEventListener('pointerleave', this._leave);
    c.addEventListener('start', this._camStart);
    v.on('tick', this._tick);
    this._onFrame = () => this._updatePins();
    v.on('frame', this._onFrame);
    this.ro = new ResizeObserver(() => this._resized());
    this.ro.observe(v.el);

    this._flyCamera(900);
    this._refresh();
    this._emit('start', { total: this.pieces.length });
    v.dirty = true;
  }

  stop() {
    if (!this._active) return;
    this._active = false;
    this.autoAll = false;
    const v = this.viewer;
    const s = this.saved;
    const dom = this.dom;
    const c = v.controls;

    dom.removeEventListener('pointerdown', this._down, true);
    dom.removeEventListener('pointermove', this._move);
    dom.removeEventListener('pointerleave', this._leave);
    c.removeEventListener('start', this._camStart);
    const th = v.handlers?.tick;
    const ti = th ? th.indexOf(this._tick) : -1;
    if (ti >= 0) th.splice(ti, 1);
    const fh = v.handlers?.frame;
    const fi = fh ? fh.indexOf(this._onFrame) : -1;
    if (fi >= 0) fh.splice(fi, 1);
    this.ro?.disconnect();
    this.ro = null;
    clearTimeout(this.toastTimer);

    this._setTool(null);
    this._clearAux();

    for (const ph of this.phys) {
      ph.obj.position.copy(ph.origPos);
      ph.obj.quaternion.copy(ph.origQuat);
      ph.obj.scale.copy(ph.origScale);
      ph.obj.visible = true;
    }

    this.root.position.copy(s.rootPos);
    this.root.quaternion.copy(s.rootQuat);
    this.model.setExplode(s.explode);
    this.root.updateMatrixWorld(true);

    v.scene.remove(this.fx);
    this.fx.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    this.own.forEach((x) => x.dispose());
    this.foot.dispose();
    this.ui.root.remove();

    v.locked = s.locked;
    v.autoRotate = s.autoRotate;
    c.enabled = s.enabled;
    c.maxPolarAngle = s.maxPolar;
    c.minDistance = s.minDist;
    c.maxDistance = s.maxDist;
    v.camera.near = s.camNear;
    v.camera.updateProjectionMatrix();
    v.ground.position.y = s.groundY;
    dom.style.cursor = s.cursor;
    const sc = v.key.shadow.camera;
    [sc.left, sc.right, sc.top, sc.bottom, sc.far] = s.shadow;
    sc.updateProjectionMatrix();
    Object.assign(v.frame, s.frame);
    v._applyFrame();
    v.env?.setMode?.('showcase');
    v.env?.setBoard?.({ w: Math.max(v.model.w + 4, 82), h: 32 });
    v.setView(v.viewName, true);
    v.dirty = true;

    this.pieces = [];
    this.phys = [];
    this.working = null;
    this.timers = [];
    this._emit('stop');
  }

  restart() {
    if (!this._active) return;
    this.autoAll = false;
    this.working = null;
    this._setTool(null);
    this._clearAux();
    for (const p of this.pieces) {
      p.state = 'seated';
      const ph = p.ph;
      ph.queue.length = 0;
      ph.pos.copy(p.home.pos);
      ph.quat.copy(p.home.quat);
      ph.obj.visible = true;
      this._apply(ph);
      poseBox(ph.lbox, ph.pos, ph.quat, ph.wbox);
    }
    this.phase = 'play';
    this.t0 = performance.now();
    this.timing = true;
    this.shownSec = -1;
    this.lastPiece = null;
    this.flashPiece = null;
    this.ui.done.hidden = true;
    this._flyCamera(750);
    this._refresh();
  }

  _collect() {
    const { model, root, def } = this;
    root.updateMatrixWorld(true);
    this.chassisW = model.h;
    this.chassisD = model.w;
    this.topY = this.root.position.y + model.d * 0.45;

    const hw = this.chassisW / 2 + FOAM_PAD;
    const hd = this.chassisD / 2 + FOAM_PAD;
    const px = this.root.position.x;
    const pz = this.root.position.z;
    this.boardBox = new THREE.Box3(
      new THREE.Vector3(px - hw, 0, pz - hd),
      new THREE.Vector3(px + hw, model.d + 3.5, pz + hd),
    );

    const list = [];
    const baseOrder = def.dismantleOrder || DISMANTLE_ORDER;
    const seen = new Set();
    for (const id of baseOrder) {
      const part = model.parts[id];
      if (!part) continue;
      seen.add(id);
      part.objects.forEach((obj, i) => {
        if (obj) list.push({ id, i, obj });
      });
    }
    for (const [id, part] of Object.entries(model.parts)) {
      if (seen.has(id) || id === 'frame') continue;
      part.objects.forEach((obj, i) => {
        if (obj) list.push({ id, i, obj });
      });
    }

    this.phys = list.map(({ id, i, obj }) => {
      const pos = obj.getWorldPosition(new THREE.Vector3());
      const quat = obj.getWorldQuaternion(new THREE.Quaternion());
      return {
        id,
        i,
        obj,
        lbox: localBox([obj], obj),
        origPos: obj.position.clone(),
        origQuat: obj.quaternion.clone(),
        origScale: obj.scale.clone(),
        pos,
        quat,
        queue: [],
        wbox: new THREE.Box3(),
        tray: { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), x: 0, z: 0, w: 0, d: 0 },
      };
    });

    this.pieces = this.phys.map((ph, idx) => {
      const info = def.parts[ph.id] || {};
      const wbox = poseBox(ph.lbox, ph.pos, ph.quat, new THREE.Box3());
      const sz = wbox.getSize(new THREE.Vector3());
      const ctr = wbox.getCenter(new THREE.Vector3());
      poseBox(ph.lbox, ph.pos, ph.quat, ph.wbox);
      const home = {
        pos: ph.pos.clone(),
        quat: ph.quat.clone(),
        wbox: wbox.clone(),
        hx: Math.max(sz.x / 2, 4),
        hz: Math.max(sz.z / 2, 4),
        c: ctr.clone(),
        topY: wbox.max.y,
      };
      const fallbackPlan = {
        tools: ['y000', 'spudger'],
        steps: [
          { kind: 'unscrewRel', tool: 'y000', screwType: 'y000', rel: [[0.25, 0.3], [0.75, 0.7]], dur: 1.1, title: `Unscrew ${info.name || ph.id}`, detail: 'Back out retaining micro-fasteners cleanly.' },
          { kind: 'pryAndLift', tool: 'spudger', pts: [[0, 0]], dur: 0.9, title: `Disconnect & lift ${info.name || ph.id}`, detail: 'Pop connector and organize part onto ESD tray.' },
        ],
      };
      const piece = {
        id: ph.id,
        order: idx + 1,
        label: info.name || ph.id,
        text: firstSentence(info.text),
        plan: def.flatPlans?.[ph.id] || FLAT_PLANS[ph.id] || fallbackPlan,
        home,
        ph,
        state: 'seated',
        row: null,
        pin: null,
      };
      ph.piece = piece;
      return piece;
    });
  }

  _next() {
    return this.pieces.find((p) => p.state === 'seated') || null;
  }

  _buildFx() {
    const fx = (this.fx = new THREE.Group());
    fx.name = 'dismantle-fx';
    const own = (this.own = []);
    const keep = (x) => { own.push(x); return x; };

    this.trayG = new THREE.Group();
    fx.add(this.trayG);
    this.trayMat = keep(new THREE.MeshStandardMaterial({ color: 0x262932, roughness: 0.9 }));
    this.rimMat = keep(new THREE.MeshStandardMaterial({ color: 0x373c48, roughness: 0.75 }));

    const fg = new THREE.ExtrudeGeometry(rrShape(this.chassisW + 2 * FOAM_PAD, this.chassisD + 2 * FOAM_PAD, 13), {
      depth: 0.52,
      bevelEnabled: true,
      bevelSize: 0.2,
      bevelThickness: 0.2,
      bevelSegments: 2,
      curveSegments: 16,
    });
    fg.rotateX(-Math.PI / 2);
    this.foam = new THREE.Mesh(fg, keep(new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.95 })));
    this.foam.position.set(this.root.position.x, 0.22, this.root.position.z);
    this.foam.receiveShadow = true;
    fx.add(this.foam);

    this.foot = new Marker(0.24, 0.92);
    fx.add(this.foot.group);

    this.heatRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 6.4, 32),
      keep(new THREE.MeshBasicMaterial({
        color: 0xff7b22,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -6,
      })),
    );
    this.heatRing.rotation.x = -Math.PI / 2;
    this.heatRing.visible = false;
    fx.add(this.heatRing);

    this.viewer.scene.add(fx);
  }

  _measure() {
    const v = this.viewer;
    const compact = v.W < 820;
    const rightW = v.W < 1020 ? 275 : 325;
    const f = compact ? { top: 20, left: 10, right: 10, bottom: 220 } : { top: 18, left: 14, right: rightW + 12, bottom: 18 };
    Object.assign(v.frame, f);
    v._applyFrame();
    v.dirty = true;
    this.aspect = Math.max(80, v.W - f.left - f.right) / Math.max(80, v.H - f.top - f.bottom);
  }

  _resized() {
    if (!this._active) return;
    this._measure();
    if (!this.camTouched) this._flyCamera(450);
  }

  _layout() {
    const bb = this.boardBox;
    const bw = bb.max.x - bb.min.x;
    const cx = (bb.min.x + bb.max.x) / 2;

    for (const ph of this.phys) {
      const t = ph.tray;
      t.quat.copy(ph.quat);
      // Display flips face-up when placed in teardown tray so user sees screen & driver chip!
      if (ph.id === 'display') {
        t.quat.premultiply(new THREE.Quaternion().setFromAxisAngle(XAX, Math.PI));
      }
      poseBox(ph.lbox, _a.set(0, 0, 0), t.quat, _bx);
      t.w = _bx.max.x - _bx.min.x;
      t.d = _bx.max.z - _bx.min.z;
      t.h = _bx.max.y - _bx.min.y;
      t.ox = (_bx.max.x + _bx.min.x) / 2;
      t.oz = (_bx.max.z + _bx.min.z) / 2;
      t.oy = _bx.min.y;
      t.sw = Math.max(t.w + SLOT_PAD, SLOT_MIN);
      t.sd = Math.max(t.d + SLOT_PAD, SLOT_MIN);
    }

    const maxRowW = Math.max(bw * 1.98, 348);
    const sorted = this.phys.slice().sort((a, b) => (b.tray.w * b.tray.d) - (a.tray.w * a.tray.d));
    const rows = [];
    let curRow = null;
    for (const ph of sorted) {
      if (!curRow || curRow.w + ph.tray.sw > maxRowW) {
        curRow = { w: 0, d: 0, items: [] };
        rows.push(curRow);
      }
      curRow.items.push(ph);
      curRow.w += ph.tray.sw;
      curRow.d = Math.max(curRow.d, ph.tray.sd);
    }

    const trayW = Math.max(...rows.map((r) => r.w), bw);
    const z0 = bb.max.z + TRAY_GAP;
    let z = z0;
    let maxH = 0;
    for (const r of rows) {
      let x = cx - r.w / 2;
      for (const ph of r.items) {
        const t = ph.tray;
        t.x = x + t.sw / 2;
        t.z = z + r.d / 2;
        t.pos.set(t.x - t.ox, 1.3 - t.oy, t.z - t.oz);
        maxH = Math.max(maxH, t.h);
        x += t.sw;
      }
      z += r.d;
    }

    const pad = 6;
    this.trayBox = new THREE.Box3(
      new THREE.Vector3(cx - trayW / 2 - pad, 0, z0 - pad),
      new THREE.Vector3(cx + trayW / 2 + pad, maxH + 2.5, z + pad),
    );
    this.allBox = this.boardBox.clone().union(this.trayBox);
    this._buildTray();
    this.viewer.dirty = true;
  }

  _buildTray() {
    const g = this.trayG;
    const tb = this.trayBox;
    const w = tb.max.x - tb.min.x;
    const d = tb.max.z - tb.min.z;
    const tcx = (tb.min.x + tb.max.x) / 2;
    const tcz = (tb.min.z + tb.max.z) / 2;
    for (const o of g.children.slice()) {
      g.remove(o);
      o.geometry.dispose();
    }

    // Solid 3D ESD tray bed (top at y = 0.80, cleanly clear of mat at y = 0)
    const bedGeo = new THREE.ExtrudeGeometry(rrShape(w, d, 6), {
      depth: 0.66,
      bevelEnabled: true,
      bevelSize: 0.14,
      bevelThickness: 0.06,
      bevelSegments: 2,
      curveSegments: 12,
    });
    bedGeo.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(bedGeo, this.trayMat);
    top.position.set(tcx, 0.08, tcz);
    top.receiveShadow = true;
    g.add(top);

    // Hollow outer beveled lip frame (zero overlap beneath bed!)
    const lip = rrShape(w + 3.0, d + 3.0, 7.5);
    lip.holes.push(rrShape(w - 0.1, d - 0.1, 6));
    const lipGeo = new THREE.ExtrudeGeometry(lip, {
      depth: 1.0,
      bevelEnabled: true,
      bevelSize: 0.2,
      bevelThickness: 0.1,
      bevelSegments: 2,
      curveSegments: 12,
    });
    lipGeo.rotateX(-Math.PI / 2);
    const rim = new THREE.Mesh(lipGeo, this.rimMat);
    rim.position.set(tcx, 0.12, tcz);
    rim.castShadow = rim.receiveShadow = true;
    g.add(rim);

    // Raised hollow perimeter outlines for each compartment (zero coplanar solid overlap -> zero Z-fighting)
    for (const ph of this.phys) {
      const t = ph.tray;
      const sw = t.w + 2.4;
      const sd = t.d + 2.4;
      const r = Math.min(2.0, sw * 0.22, sd * 0.22);
      const outer = rrShape(sw, sd, r);
      const inner = rrShape(Math.max(2, sw - 1.5), Math.max(2, sd - 1.5), Math.max(0.5, r - 0.75));
      outer.holes.push(inner);
      const sg = new THREE.ExtrudeGeometry(outer, { depth: 0.26, bevelEnabled: false, curveSegments: 8 });
      sg.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(sg, this.rimMat);
      m.position.set(t.x, 0.80, t.z);
      m.receiveShadow = true;
      g.add(m);
    }
  }

  _pose(box, dir) {
    const v = this.viewer;
    const f = v.frame;
    const bx = box;
    const target = bx.getCenter(new THREE.Vector3());
    const fw = Math.max(80, v.W - f.left - f.right);
    const fh = Math.max(80, v.H - f.top - f.bottom);
    const vf = (v.camera.fov * Math.PI) / 180;
    const ly = Math.tan(vf / 2) * (fh / v.H) * 0.92;
    const lx = Math.tan(vf / 2) * (v.W / v.H) * (fw / v.W) * 0.92;
    const fwd = dir.clone().negate();
    const right = _b.crossVectors(fwd, UP).normalize();
    const up = _c.crossVectors(right, fwd);
    const fits = (dist) => {
      for (let i = 0; i < 8; i++) {
        _t.set(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z)
          .sub(target)
          .addScaledVector(dir, -dist);
        const zc = _t.dot(fwd);
        if (zc <= 1 || Math.abs(_t.dot(right)) > zc * lx || Math.abs(_t.dot(up)) > zc * ly) return false;
      }
      return true;
    };
    let lo = 60, hi = 4500;
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid;
      else lo = mid;
    }
    return { target, pos: target.clone().addScaledVector(dir, hi) };
  }

  _flyCamera(ms) {
    const v = this.viewer;
    const camBox = this.allBox.clone();
    // Ensure the docked Precision Repair Tool Caddy on the left of the ESD mat stays in frame
    camBox.expandByPoint(new THREE.Vector3(-272, 0, -96));
    camBox.expandByPoint(new THREE.Vector3(-140, 26, 62));
    const pose = this._pose(camBox, CAM_DIR);
    v.controls.maxDistance = Math.max(this.saved.maxDist, pose.pos.distanceTo(pose.target) * 1.8);
    v._goto(pose, ms);
  }

  _fitShadows() {
    const sc = this.viewer.key.shadow.camera;
    const bx = this.allBox;
    const raw = Math.max(Math.abs(bx.min.x), Math.abs(bx.max.x), Math.abs(bx.min.z), Math.abs(bx.max.z)) * 1.15;
    const e = this.viewer.env ? Math.max(sc.right || 0, raw) : raw;
    sc.left = sc.bottom = -e;
    sc.right = sc.top = e;
    sc.far = Math.max(sc.far, e * 5);
    sc.updateProjectionMatrix();
  }

  _apply(ph) {
    this.root.updateMatrixWorld(true);
    _m.copy(this.root.matrixWorld).invert();
    ph.obj.position.copy(ph.pos).applyMatrix4(_m);
    this.root.getWorldQuaternion(_q).invert();
    ph.obj.quaternion.copy(ph.quat).premultiply(_q);
    ph.obj.updateMatrixWorld(true);
  }

  _tween(ph, toPos, toQuat, { dur = 0.6, arc = 14, ease = easeIO, done } = {}) {
    ph.queue.push({ p0: null, q0: null, pos: toPos.clone(), quat: toQuat.clone(), dur, arc, ease, t: 0, done });
  }

  _stepTween(ph, dt) {
    const a = ph.queue[0];
    if (!a.p0) {
      a.p0 = ph.pos.clone();
      a.q0 = ph.quat.clone();
    }
    a.t += dt;
    const k = Math.min(1, a.t / a.dur);
    const e = a.ease(k);
    ph.pos.lerpVectors(a.p0, a.pos, e);
    ph.pos.y += a.arc * Math.sin(Math.PI * k);
    ph.quat.slerpQuaternions(a.q0, a.quat, clamp(e, 0, 1));
    this._apply(ph);
    if (k >= 1) {
      ph.queue.shift();
      poseBox(ph.lbox, ph.pos, ph.quat, ph.wbox);
      a.done?.();
    }
  }

  _setTool(kind) {
    if (this.activeToolKey === kind) return;
    this.activeToolKey = kind;
    if (kind) this._getTool(kind);
    for (const m of this.toolMeshes.values()) m.visible = false;
    this.viewer.env?.setActiveTool?.(kind || null);
    this.hasToolPose = false;
  }

  _getTool(kind) {
    if (!this.toolMeshes.has(kind)) {
      const m = createToolMesh(kind);
      m.visible = false;
      this.fx.add(m);
      this.toolMeshes.set(kind, m);
    }
    return this.toolMeshes.get(kind);
  }

  _poseTool(kind, pos, dirVec, spin = 0) {
    const m = this._getTool(kind);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dirVec.clone().normalize());
    if (!this.hasToolPose) {
      this.toolPos.copy(pos);
      this.toolQuat.copy(q);
      this.hasToolPose = true;
    } else {
      this.toolPos.lerp(pos, 0.3);
      this.toolQuat.slerp(q, 0.3);
    }
    m.position.copy(this.toolPos);
    m.quaternion.copy(this.toolQuat);
    if (spin) m.rotateY(spin);
    m.visible = true;
  }

  _clearAux() {
    for (const s of this.auxScrews) {
      this.fx.remove(s.mesh);
      s.mesh.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    }
    this.auxScrews = [];
    for (const t of this.auxTabs) {
      this.fx.remove(t.mesh);
      t.mesh.geometry.dispose();
      t.mesh.material.dispose();
    }
    this.auxTabs = [];
    this.heatRing.visible = false;
  }

  /** Begin interactive tool removal sequence on a clicked or selected component. */
  dismantlePiece(piece) {
    if (!this._active || this.phase !== 'play' || !piece || piece.state !== 'seated') return;
    if (this.working) return;

    // Cover protection: Outer rear cover protects internal cavity parts
    const coverId = this.def.coverId || 'back_glass';
    const backGlass = this.pieces.find((p) => p.id === coverId);
    const uncovered = new Set(this.def.uncoveredIds || ['pentalobe_screws', 'back_glass', 'camera_island', 'display', 'stylus_pen']);
    const rearCavity = !uncovered.has(piece.id);
    if (rearCavity && backGlass && backGlass.state === 'seated') {
      this.flashPiece = backGlass;
      this.flashUntil = performance.now() + 2400;
      this._toast(`Remove ${backGlass.label} (#${backGlass.order}) first before servicing internal modules!`, true);
      this.viewer.dirty = true;
      return;
    }

    piece.state = 'working';
    this.lastPiece = piece;
    this.hoverPiece = null;
    this.working = {
      piece,
      plan: piece.plan,
      stepIdx: 0,
      t: 0,
      moving: false,
      curLift: 0,
      curTilt: 0,
      stepStartLift: 0,
      stepStartTilt: 0,
    };
    this._setupWorkStep(0);
    this._refresh();
    this.viewer.dirty = true;
  }

  _setupWorkStep(idx) {
    this._clearAux();
    const w = this.working;
    if (!w) return;
    w.stepStartLift = w.curLift || 0;
    w.stepStartTilt = w.curTilt || 0;
    const step = w.plan.steps[idx];
    if (!step) {
      // Done with tool work -> keep working state active until module finishes flying onto the parts tray
      this._setTool(null);
      w.moving = true;
      const piece = w.piece;
      const ph = piece.ph;
      ph.obj.visible = true;
      this._tween(ph, ph.tray.pos, ph.tray.quat, {
        dur: 0.65,
        arc: 16,
        done: () => {
          this.working = null;
          piece.state = 'removed';
          this._refresh();
          this._progress();
          if (this.pieces.every((p) => p.state === 'removed')) {
            this._finish();
          } else if (this.autoAll && this._active) {
            const nxt = this._next();
            if (nxt) this.dismantlePiece(nxt);
          }
        },
      });
      this._refresh();
      return;
    }

    this._setTool(step.tool);
    const bx = w.piece.home.wbox;
    const sz = bx.getSize(new THREE.Vector3());
    const topY = bx.max.y;

    if (step.kind === 'unscrewEdge') {
      w.piece.ph.obj.visible = false;
      for (const szOff of [-7.6, 7.6]) {
        const sm = createMicroScrew('p2');
        const nVec = new THREE.Vector3(1, 0, 0);
        sm.quaternion.setFromUnitVectors(UP, nVec);
        const orig = new THREE.Vector3(this.root.position.x + this.model.h / 2, this.root.position.y, this.root.position.z + szOff);
        sm.position.copy(orig);
        this.fx.add(sm);
        this.auxScrews.push({ mesh: sm, origin: orig, nVec });
      }
    } else if (step.kind === 'unscrewRel') {
      for (const [rx, rz] of step.rel) {
        const sm = createMicroScrew(step.screwType || 'y000');
        const orig = new THREE.Vector3(bx.min.x + sz.x * rx, topY + 0.1, bx.min.z + sz.z * rz);
        sm.position.copy(orig);
        this.fx.add(sm);
        this.auxScrews.push({ mesh: sm, origin: orig, nVec: UP.clone() });
      }
    } else if (step.kind === 'pullTabs') {
      for (const dx of [-18, 12]) {
        const mat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.55, side: THREE.DoubleSide });
        const geo = new THREE.PlaneGeometry(5.5, 16);
        geo.rotateX(-Math.PI / 2);
        const mesh = new THREE.Mesh(geo, mat);
        const p = new THREE.Vector3(bx.min.x + sz.x * 0.5 + dx, topY + 0.3, bx.max.z - 2);
        mesh.position.copy(p);
        mesh.rotation.y = 0.25;
        this.fx.add(mesh);
        this.auxTabs.push({ mesh, origin: p.clone() });
      }
    } else if (step.kind === 'heatPerimeter') {
      this.heatRing.visible = true;
    }

    this._refresh();
  }

  _workTick(dt) {
    const w = this.working;
    if (!w || w.moving) return false;
    const step = w.plan.steps[w.stepIdx];
    if (!step) return false;

    w.t += dt;
    const u = clamp(w.t / step.dur, 0, 1);
    const bx = w.piece.home.wbox;
    const ctr = w.piece.home.c;
    const sz = bx.getSize(new THREE.Vector3());
    const topY = bx.max.y;

    if (step.kind === 'unscrewEdge' || step.kind === 'unscrewRel') {
      const n = this.auxScrews.length;
      const seg = 1 / Math.max(1, n);
      const idx = Math.min(n - 1, Math.floor(u / seg));
      const lu = clamp((u - idx * seg) / seg, 0, 1);

      for (let i = 0; i < n; i++) {
        const sc = this.auxScrews[i];
        const p = i < idx ? 1 : i === idx ? easeIO(lu) : 0;
        sc.mesh.position.copy(sc.origin).addScaledVector(sc.nVec, p * 8);
        sc.mesh.quaternion.setFromUnitVectors(UP, sc.nVec);
        sc.mesh.rotateY(-p * Math.PI * 6);
        sc.mesh.visible = i > idx ? true : p < 0.96;
      }
      const cur = this.auxScrews[idx];
      if (cur) {
        const aim = cur.nVec.clone();
        if (step.kind === 'unscrewEdge') aim.y = 0.24;
        this._poseTool(step.tool, cur.mesh.position.clone().addScaledVector(cur.nVec, 0.4), aim, -lu * Math.PI * 6);
      }
    } else if (step.kind === 'heatPerimeter') {
      const pad = 4;
      const x0 = bx.min.x + pad, x1 = bx.max.x - pad;
      const z0 = bx.min.z + pad, z1 = bx.max.z - pad;
      const t4 = u * 4;
      let px = ctr.x, pz = z1;
      if (t4 < 1) { px = x0 + (x1 - x0) * t4; pz = z1; }
      else if (t4 < 2) { px = x1; pz = z1 - (z1 - z0) * (t4 - 1); }
      else if (t4 < 3) { px = x1 - (x1 - x0) * (t4 - 2); pz = z0; }
      else { px = x0; pz = z0 + (z1 - z0) * (t4 - 3); }

      this._poseTool(step.tool, new THREE.Vector3(px, topY + 2.5, pz), new THREE.Vector3(0.22, 0.95, 0.25));
      this.heatRing.position.set(px, topY + 0.5, pz);
      this.heatRing.scale.setScalar(0.85 + 0.25 * Math.sin(u * Math.PI * 10));
      this.heatRing.material.opacity = 0.65 * Math.sin(u * Math.PI);
    } else if (step.kind === 'suctionPull') {
      const pull = u < 0.25 ? 0 : easeOut((u - 0.25) / 0.75);
      w.curLift = pull * 6.5;
      w.curTilt = -pull * 0.08;
      w.piece.ph.pos.copy(w.piece.home.pos);
      w.piece.ph.pos.y += w.curLift;
      w.piece.ph.quat.copy(w.piece.home.quat);
      w.piece.ph.quat.premultiply(new THREE.Quaternion().setFromAxisAngle(XAX, w.curTilt));
      this._apply(w.piece.ph);

      const cupPos = new THREE.Vector3(ctr.x + 12, topY + w.curLift + 0.4, ctr.z);
      this._poseTool(step.tool, cupPos, UP);
    } else if (step.kind === 'slicePerimeter') {
      // Maintain smooth ajar gap if panel was opened by suctionPull so pick visibly slices the seam
      if (w.stepStartLift > 0.1) {
        const settle = Math.min(1, u * 3);
        w.curLift = THREE.MathUtils.lerp(w.stepStartLift, 3.6, settle);
        w.curTilt = THREE.MathUtils.lerp(w.stepStartTilt, -0.045, settle);
        w.piece.ph.pos.copy(w.piece.home.pos);
        w.piece.ph.pos.y += w.curLift;
        w.piece.ph.quat.copy(w.piece.home.quat);
        w.piece.ph.quat.premultiply(new THREE.Quaternion().setFromAxisAngle(XAX, w.curTilt));
        this._apply(w.piece.ph);
      }
      const x0 = bx.min.x + 1.2, x1 = bx.max.x - 1.2;
      const z0 = bx.min.z + 1.2, z1 = bx.max.z - 1.2;
      const t4 = u * 4;
      let px = ctr.x, pz = z1;
      const aim = new THREE.Vector3();
      if (t4 < 1) { px = x0 + (x1 - x0) * t4; pz = z1; aim.set(0.2, 0.65, 0.72); }
      else if (t4 < 2) { px = x1; pz = z1 - (z1 - z0) * (t4 - 1); aim.set(0.72, 0.65, -0.2); }
      else if (t4 < 3) { px = x1 - (x1 - x0) * (t4 - 2); pz = z0; aim.set(-0.2, 0.65, -0.72); }
      else { px = x0; pz = z0 + (z1 - z0) * (t4 - 3); aim.set(-0.72, 0.65, 0.2); }

      this._poseTool(step.tool, new THREE.Vector3(px, topY + w.curLift * 0.45 + 0.5, pz), aim);
    } else if (step.kind === 'pullTabs') {
      const n = this.auxTabs.length;
      const seg = 1 / Math.max(1, n);
      const idx = Math.min(n - 1, Math.floor(u / seg));
      const lu = clamp((u - idx * seg) / seg, 0, 1);
      const pull = easeIO(lu);
      const tab = this.auxTabs[idx];
      if (tab) {
        tab.mesh.position.set(tab.origin.x, tab.origin.y + pull * 6, tab.origin.z + pull * 22);
        tab.mesh.scale.z = 1 + pull * 1.4;
        const tip = tab.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 5));
        this._poseTool(step.tool, tip, new THREE.Vector3(0.25, 0.72, 0.65));
      }
    } else if (step.kind === 'pryAndLift') {
      const pts = step.pts || [[0, 0]];
      const seg = 1 / pts.length;
      const idx = Math.min(pts.length - 1, Math.floor(u / seg));
      const lu = clamp((u - idx * seg) / seg, 0, 1);
      const [ox, oz] = pts[idx];
      const rock = Math.sin(lu * Math.PI) * 0.4;

      // Smooth continuity from any ajar lift/tilt into final removal clearance (zero snap)
      if (w.stepIdx === w.plan.steps.length - 1) {
        const l = easeOut(clamp((u - 0.35) / 0.65, 0, 1));
        w.curLift = THREE.MathUtils.lerp(w.stepStartLift, 6.8, l);
        w.curTilt = w.stepStartTilt * (1 - l);
        w.piece.ph.pos.copy(w.piece.home.pos);
        w.piece.ph.pos.y += w.curLift;
        w.piece.ph.quat.copy(w.piece.home.quat);
        if (w.curTilt) w.piece.ph.quat.premultiply(new THREE.Quaternion().setFromAxisAngle(XAX, w.curTilt));
        this._apply(w.piece.ph);
      }

      const p = new THREE.Vector3(ctr.x + ox, topY + w.curLift * 0.55 + 0.6, ctr.z + oz);
      this._poseTool(step.tool, p, new THREE.Vector3(0.32, 0.85, 0.32 + rock));
    }

    if (w.t >= step.dur) {
      w.stepIdx++;
      w.t = 0;
      this._setupWorkStep(w.stepIdx);
    }
    return true;
  }

  autoNext() {
    if (!this._active || this.phase !== 'play' || this.working) return;
    const next = this._next();
    if (next) this.dismantlePiece(next);
  }

  togglePlayAll() {
    if (!this._active || this.phase !== 'play') return;
    this.autoAll = !this.autoAll;
    this.ui.btnPlayAll.classList.toggle('active', this.autoAll);
    if (this.autoAll && !this.working) this.autoNext();
  }

  hint() {
    if (!this._active || this.phase !== 'play') return;
    const p = this._next();
    if (!p) return;
    this.flashPiece = p;
    this.flashUntil = performance.now() + 2600;
    this.lastPiece = p;
    this._refresh();
    this.viewer.dirty = true;
  }

  _hitPhone() {
    if (!this.ptrIn) return null;
    this.ray.setFromCamera(this.ndc, this.viewer.camera);
    const hits = this.ray.intersectObject(this.root, true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && o !== this.root) {
        const pid = o.userData.partId;
        if (pid) {
          const match = this.pieces.find((p) => p.id === pid && p.state === 'seated');
          if (match) return match;
        }
        o = o.parent;
      }
    }
    return null;
  }

  _setPtr(e) {
    const r = this.dom.getBoundingClientRect();
    this.ptrPx.x = e.clientX - r.left;
    this.ptrPx.y = e.clientY - r.top;
    this.ndc.set((this.ptrPx.x / r.width) * 2 - 1, -(this.ptrPx.y / r.height) * 2 + 1);
    this.ptrIn = true;
  }

  _down(e) {
    if (!this._active || this.phase !== 'play' || e.button !== 0) return;
    this._setPtr(e);
    this.downPos = { x: e.clientX, y: e.clientY };
    // Trigger dismantle cleanly on pointerup if not dragging camera, or listen via pointerup:
    const onUp = (ue) => {
      window.removeEventListener('pointerup', onUp);
      if (!this._active || !this.downPos) return;
      const d = Math.hypot(ue.clientX - this.downPos.x, ue.clientY - this.downPos.y);
      this.downPos = null;
      if (d > 6) return;
      this._setPtr(ue);
      const hit = this._hitPhone();
      if (hit) this.dismantlePiece(hit);
    };
    window.addEventListener('pointerup', onUp);
  }

  _move(e) {
    if (!this._active) return;
    this._setPtr(e);
    const hit = this.working ? null : this._hitPhone();
    if (hit !== this.hoverPiece) {
      this.hoverPiece = hit;
      const tip = this.ui.tip;
      if (hit) {
        const tools = hit.plan.tools.map((k) => TOOL_META[k]?.label || k).join(' + ');
        tip.textContent = `#${hit.order} ${hit.label} · Click to remove (${tools})`;
        tip.classList.add('is-on');
      } else {
        tip.classList.remove('is-on');
      }
      this._updatePins();
      this.viewer.dirty = true;
    }
    if (hit) {
      this.ui.tip.style.transform = `translate(${Math.round(this.ptrPx.x + 14)}px, ${Math.round(this.ptrPx.y + 16)}px)`;
    }
  }

  _leave() {
    this.ptrIn = false;
    this.hoverPiece = null;
    this.ui.tip?.classList.remove('is-on');
  }

  _camStart() {
    this.camTouched = true;
  }

  _tick({ dt, now }) {
    if (!this._active) return;
    let dirty = false;
    this.clock += dt;

    for (const ph of this.phys) {
      if (ph.queue.length) {
        this._stepTween(ph, dt);
        dirty = true;
      }
    }
    if (this._workTick(dt)) dirty = true;

    const pulse = 0.5 + 0.5 * Math.sin(now * 0.0068);
    const mark = this.hoverPiece || (now < this.flashUntil ? this.flashPiece : this._next());
    const showFoot = !!(this.phase === 'play' && !this.working && mark && mark.state === 'seated');
    if (this.foot.group.visible !== showFoot || showFoot) {
      this.foot.group.visible = showFoot;
      if (showFoot) {
        const h = mark.home;
        this.foot.size(h.hx * 2 + 2, h.hz * 2 + 2, 0.75);
        this.foot.group.position.set(h.c.x, h.topY + 0.45, h.c.z);
        this.foot.fade(0.45 + 0.55 * pulse);
      }
      dirty = true;
    }

    if (this.timing) {
      const s = Math.floor((performance.now() - this.t0) / 1000);
      if (s !== this.shownSec) {
        this.shownSec = s;
        this.ui.timer.textContent = mmss(s);
      }
    }

    const cur = this.working ? 'wait' : this.hoverPiece ? 'pointer' : 'grab';
    if (cur !== this.cursor) {
      this.cursor = cur;
      this.dom.style.cursor = cur;
    }

    if (dirty) {
      this.viewer.dirty = true;
      this._updatePins();
    }
  }

  _finish() {
    if (!this._active || this.phase === 'done') return;
    this.phase = 'done';
    this.autoAll = false;
    this.timing = false;
    const sec = Math.max(0, Math.round((performance.now() - this.t0) / 1000));
    this.ui.timer.textContent = mmss(sec);
    this.ui.btnPlayAll.classList.remove('active');
    this._refresh();

    const u = this.ui;
    u.doneTitle.textContent = `${this.def.name} Dismantled · ${mmss(sec)}`;
    u.doneText.textContent = `All ${this.pieces.length} internal, rear & display modules removed with repair tools and organized on the ESD tray.`;
    u.done.hidden = false;

    this.viewer._goto(this._pose(this.allBox, ISO_DIR), 1100);
    this.viewer.dirty = true;
    this._emit('done', { seconds: sec });
  }

  _progress() {
    const done = this.pieces.filter((p) => p.state === 'removed').length;
    this._emit('progress', { removed: done, total: this.pieces.length });
  }

  _toast(msg, warn = false) {
    clearTimeout(this.toastTimer);
    this.ui.toast.textContent = msg;
    this.ui.toast.classList.toggle('is-warn', warn);
    this.ui.toast.classList.add('is-on');
    this.toastTimer = setTimeout(() => this.ui.toast.classList.remove('is-on'), 2800);
  }

  _buildUi() {
    const root = document.createElement('div');
    root.className = 'asm-root';
    root.innerHTML = `
      <aside class="card asm-panel">
        <div class="asm-head">
          <div>
            <div class="eyebrow">TEARDOWN BENCH · LIVE TOOLS</div>
            <h2 class="asm-title">Dismantle ${this.def.name}</h2>
          </div>
          <span class="asm-timer">0:00</span>
        </div>
        <div class="asm-progress-row">
          <div class="asm-bar"><div class="asm-bar-fill"></div></div>
          <span class="asm-count">0 / 0</span>
        </div>
        <div class="asm-step-card">
          <div class="repair-tools-row dsm-tools-row"></div>
          <div class="asm-step-label">Click any part on the phone to remove it…</div>
          <div class="asm-step-desc"></div>
        </div>
        <div class="asm-actions">
          <button type="button" class="tool-btn asm-btn-hint">Hint</button>
          <button type="button" class="tool-btn asm-btn-auto">Dismantle next</button>
          <button type="button" class="tool-btn asm-btn-playall">Auto all</button>
          <button type="button" class="tool-btn asm-btn-pins" aria-pressed="false">All pins</button>
        </div>
        <ol class="asm-list"></ol>
        <div class="asm-footer">
          <button type="button" class="tool-btn asm-btn-restart">Restart</button>
          <button type="button" class="tool-btn active asm-btn-exit">Exit dismantle</button>
        </div>
      </aside>
      <div class="asm-done card" hidden>
        <h3 class="asm-done-title"></h3>
        <p class="asm-done-text"></p>
        <div class="asm-done-btns">
          <button type="button" class="tool-btn asm-btn-again">Dismantle again</button>
          <button type="button" class="tool-btn active asm-btn-close">Back to viewer</button>
        </div>
      </div>
      <div class="asm-pins"></div>
      <div class="asm-tip"></div>
      <div class="asm-toast"></div>
    `;

    const q = (s) => root.querySelector(s);
    this.ui = {
      root,
      panel: q('.asm-panel'),
      timer: q('.asm-timer'),
      barFill: q('.asm-bar-fill'),
      count: q('.asm-count'),
      toolsRow: q('.dsm-tools-row'),
      stepLabel: q('.asm-step-label'),
      stepDesc: q('.asm-step-desc'),
      btnPlayAll: q('.asm-btn-playall'),
      btnPins: q('.asm-btn-pins'),
      list: q('.asm-list'),
      pins: q('.asm-pins'),
      tip: q('.asm-tip'),
      toast: q('.asm-toast'),
      done: q('.asm-done'),
      doneTitle: q('.asm-done-title'),
      doneText: q('.asm-done-text'),
    };

    q('.asm-btn-hint').addEventListener('click', () => this.hint());
    q('.asm-btn-auto').addEventListener('click', () => this.autoNext());
    this.ui.btnPlayAll.addEventListener('click', () => this.togglePlayAll());
    this.ui.btnPins.addEventListener('click', () => {
      this.showAllPins = !this.showAllPins;
      this.ui.btnPins.classList.toggle('active', this.showAllPins);
      this.ui.btnPins.setAttribute('aria-pressed', String(this.showAllPins));
      this._updatePins();
    });
    q('.asm-btn-restart').addEventListener('click', () => this.restart());
    q('.asm-btn-exit').addEventListener('click', () => this.stop());
    q('.asm-btn-again').addEventListener('click', () => this.restart());
    q('.asm-btn-close').addEventListener('click', () => this.stop());

    this.pieces.forEach((p, idx) => {
      const li = document.createElement('li');
      li.className = 'asm-row';
      li.innerHTML = `<span class="asm-row-num">${idx + 1}</span><span class="asm-row-name">${p.label}</span><span class="asm-row-state">Seated</span>`;
      li.addEventListener('click', () => {
        if (p.state === 'seated') this.dismantlePiece(p);
      });
      this.ui.list.appendChild(li);
      p.row = li;

      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'asm-pin';
      pin.textContent = String(idx + 1);
      pin.title = `#${idx + 1}: Click to dismantle ${p.label}`;
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        if (p.state === 'seated') this.dismantlePiece(p);
      });
      this.ui.pins.appendChild(pin);
      p.pin = pin;
    });

    this.viewer.el.parentElement.appendChild(root);
  }

  _updatePins() {
    if (!this._active || !this.ui) return;
    const v = this.viewer;
    const next = this._next();
    const coverId = this.def.coverId || 'back_glass';
    const backClosed = this.pieces.some((q) => q.id === coverId && q.state === 'seated');
    const uncovered = new Set(this.def.uncoveredIds || ['pentalobe_screws', 'back_glass', 'camera_island', 'display', 'stylus_pen']);
    const flash = performance.now() < this.flashUntil ? this.flashPiece : null;
    const compact = v.W < 820;
    const rightW = v.W < 1020 ? 275 : 325;
    for (const p of this.pieces) {
      if (!p.pin) continue;
      if (this.phase === 'done' || p.state === 'removed') {
        p.pin.hidden = true;
        continue;
      }
      const isCovered = backClosed && !uncovered.has(p.id);
      const isFocused = p === next || p === this.hoverPiece || p.state === 'working' || p === flash;
      if (isCovered || (!this.showAllPins && !isFocused)) {
        p.pin.hidden = true;
        continue;
      }
      const bx = p.ph.wbox;
      const pinZ = p.state === 'working' ? (bx.min.z + bx.max.z) / 2 - 12 : (bx.min.z + bx.max.z) / 2;
      _a.set((bx.min.x + bx.max.x) / 2, bx.max.y + (p.state === 'working' ? 4.5 : 1.5), pinZ).project(v.camera);
      const px = (_a.x * 0.5 + 0.5) * v.W;
      const py = (-_a.y * 0.5 + 0.5) * v.H;
      const blockedByPanel = (!compact && px > v.W - rightW - 20) || (compact && py > v.H - 220);
      const vis = _a.z < 1 && Math.abs(_a.x) < 0.99 && Math.abs(_a.y) < 0.99 && !blockedByPanel;
      if (!vis) {
        p.pin.hidden = true;
        continue;
      }
      p.pin.hidden = false;
      p.pin.style.left = `${px}px`;
      p.pin.style.top = `${py}px`;
      p.pin.classList.toggle('is-next', p === next && !this.working);
      p.pin.classList.toggle('is-carried', p.state === 'working');
    }
  }

  _refresh() {
    if (!this._active) return;
    let done = 0;
    const next = this._next();
    for (const p of this.pieces) {
      if (p.state === 'removed') done++;
      const isNext = !this.working && p === next;
      const st = p.state === 'removed' ? 'Tray' : p.state === 'working' ? 'Tool…' : isNext ? 'Next' : 'Phone';
      p.row.querySelector('.asm-row-state').textContent = st;
      p.row.classList.toggle('is-done', p.state === 'removed');
      p.row.classList.toggle('is-carried', p.state === 'working');
      p.row.classList.toggle('is-next', isNext);
    }
    this.ui.count.textContent = `${done} / ${this.pieces.length}`;
    this.ui.barFill.style.width = `${Math.round((done / Math.max(1, this.pieces.length)) * 100)}%`;

    if (this.phase === 'done') {
      this.ui.toolsRow.innerHTML = '';
      this.ui.stepLabel.textContent = 'Teardown complete!';
      this.ui.stepDesc.textContent = 'All modules removed using repair tools onto the parts tray.';
    } else if (this.working) {
      const w = this.working;
      const step = w.plan.steps[w.stepIdx];
      this.ui.toolsRow.innerHTML = w.plan.tools
        .map((k) => `<span class="repair-tool-pill${step && step.tool === k ? ' is-active' : ''}">${TOOL_META[k]?.label || k}</span>`)
        .join('');
      if (step) {
        this.ui.stepLabel.textContent = `#${w.piece.order} · ${step.title}`;
        this.ui.stepDesc.textContent = step.detail;
      } else {
        this.ui.stepLabel.textContent = `Moving ${w.piece.label} to tray…`;
        this.ui.stepDesc.textContent = 'Organizing dismantled part onto its numbered ESD slot.';
      }
    } else if (next) {
      this.ui.toolsRow.innerHTML = next.plan.tools
        .map((k) => `<span class="repair-tool-pill">${TOOL_META[k]?.label || k}</span>`)
        .join('');
      this.ui.stepLabel.textContent = `Step #${next.order} of ${this.pieces.length} · Click ${next.label}`;
      this.ui.stepDesc.textContent = 'Click directly on any phone part (or list row) to run its removal tool.';
    }
    this._updatePins();
  }
}
