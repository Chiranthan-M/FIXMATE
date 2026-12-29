# Hardware Lab 3D

Self-contained procedural Three.js 3D hardware studio featuring **all requested smartphones, tablets, wearables, laptops, gaming consoles & handhelds, audio gear, cameras, drones, XR headsets, desktops, smart home, Dyson V15 Detect, and Bambu Lab X1 Carbon**.

## Running Standalone
```bash
npm start
# Opens at http://127.0.0.1:4174/
```

## Integrating Into Your Project
Copy this entire `hardware-lab-3d/` folder into your project and either:
- Open `index.html?device=asus-rog-phone-8-pro` (or any device ID from `js/registry.js`) in an iframe / route, OR
- Import `DEVICE_LIST`, `DEVICES_BY_ID`, `CATEGORIES`, `getDevice` from `./js/registry.js` or call `window.HardwareLab3D.loadDevice(id)`.

## Features per Device
- Micro-detailed procedural 3D hardware chassis, lenses, copper heatpipes/coils, foil batteries, & DataMatrix PCBs
- Interactive **Explode** slider, camera presets (`3/4`, `Back 3/4`, `Front`, `Back`, `Side`, `Bottom`), and **Labels**
- **Dismantle it** workbench with live 3D repair tools (P2, Y000, Heat Gun, Suction Cup, ESD Pick, Spudger, Tweezers)
- **Assemble it** interactive pick-and-place + automatic torque driver workbench
- **Fix & Assemble Components** per-module micro-assembly bench (`logic_board`, `battery`, `camera_modules`, `cooling`, etc.)
