export type { PhonePartSpec, PhonePartBuild } from './types';
export { buildPhonePart, roundedSlabGeometry } from './builders';
export {
  addPhoneExteriorKit,
  type ExteriorButtonSpec,
  type ExteriorSimTraySpec,
  type PhoneExteriorKitOptions
} from './details';
export {
  labMetal,
  labCopper,
  labPcb,
  labPlastic,
  labGlass,
  labFlex,
  labGold,
  labDark,
  labSilicon
} from './materials';
