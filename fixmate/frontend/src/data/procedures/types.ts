import type { SubsystemGroup } from '@fixmate/model';

export interface ModelProcedureStep {
  title: string;
  detail: string;
  tool: string;
}

export interface ModelCalibration {
  name: string;
  policy: string;
  tool: string;
  solution: string[];
}

/**
 * One documented sub-part from a model's teardown hierarchy. `componentIds`
 * pin the record to the 3D profile; `subsystems` and `nameTokens` cover
 * procedural meshes and layer-level selections that have no profile entry.
 */
export interface ModelSubPart {
  id: string;
  category: number;
  categoryName: string;
  title: string;
  componentIds?: string[];
  subsystems?: SubsystemGroup[];
  nameTokens?: string[];
  tools: string[];
  fasteners?: string[];
  safety?: string[];
  steps: ModelProcedureStep[];
  minutes: number;
  difficulty: string;
  guideId?: string;
  calibration?: ModelCalibration;
}
