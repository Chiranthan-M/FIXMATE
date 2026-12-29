/**
 * FixMate Shared Simulation Engine & Telemetry Architecture
 * Unifies 3D model transforms, live physics calculations, gauges, dual charts,
 * 2D diagram synchronization, and repair step tracking under a single shared state.
 */

export type SimulatorMode =
  | 'MODE_A_CINEMA'       // Cinematic Scroll / Scrubber Teardown Timeline
  | 'MODE_B_ORBIT'        // Interactive 3D Orbit & Component Inspection
  | 'MODE_C_SIMULATION'   // Engineering Simulation (Thermal, Fan, Battery, Stress)
  | 'MODE_D_REPAIR';      // Step-by-Step Synchronized Repair Mode

export type DeviceCategoryType =
  | 'smartphones'
  | 'tablets'
  | 'laptops'
  | 'desktops'
  | 'gaming'
  | 'wearables'
  | 'audio'
  | 'cameras'
  | 'electronics'
  | 'appliances';

export interface TelemetryReading {
  timestamp: number;
  label: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  minSafe: number;
  maxSafe: number;
}

export interface DeviceTelemetryState {
  category: DeviceCategoryType;
  primaryMetric: {
    label: string;
    value: string;
    subtext: string;
    unit: string;
    status: 'normal' | 'warning' | 'critical';
  };
  chart1: {
    title: string;
    yAxisLabel: string;
    currentValue: number;
    unit: string;
    history: number[];
  };
  chart2: {
    title: string;
    yAxisLabel: string;
    currentValue: number;
    unit: string;
    history: number[];
  };
  readings: Record<string, TelemetryReading>;
  isSimulated: boolean; // Strictly true unless connected to physical hardware
}

export interface SimulationParams {
  workloadPercent: number;     // 0 - 100%
  ambientTempC: number;        // e.g. 22°C
  batteryLevelPercent: number; // 0 - 100%
  chargingActive: boolean;     // True if plugged into charger
  coolingFanSpeedPercent?: number; // 0 - 100%
  mechanicalRpm?: number;      // For appliances/motors
}

/**
 * Calculates deterministic, physically-grounded telemetry based on device category,
 * teardown progress, and simulated operational workload.
 */
export function calculateDeviceTelemetry(
  deviceId: string,
  category: DeviceCategoryType,
  progress01: number,
  params: SimulationParams,
  timeSec: number = 0
): DeviceTelemetryState {
  const isExploded = progress01 > 0.15;
  const explosionCoolingFactor = Math.max(0.2, 1.0 - progress01 * 0.8);

  switch (category) {
    case 'laptops': {
      // Laptop: CPU & GPU Thermals, Dual Fan RPM, Power Wattage
      const baseTemp = params.ambientTempC + 18;
      const thermalRise = (params.workloadPercent / 100) * 52 * explosionCoolingFactor;
      const cpuTemp = Math.round(baseTemp + thermalRise + Math.sin(timeSec * 2) * 1.5);
      const gpuTemp = Math.round(baseTemp + thermalRise * 0.9 + Math.cos(timeSec * 1.8) * 1.2);
      const fanRpm = isExploded ? 0 : Math.round(1800 + (params.workloadPercent / 100) * 4400);
      const wattage = Math.round(15 + (params.workloadPercent / 100) * 85);

      const status = cpuTemp > 90 ? 'critical' : cpuTemp > 78 ? 'warning' : 'normal';

      return {
        category: 'laptops',
        isSimulated: true,
        primaryMetric: {
          label: 'Core Package Temperature',
          value: `${cpuTemp}`,
          unit: '°C',
          subtext: isExploded ? 'Thermal Dissipation (Chassis Separated)' : `${fanRpm.toLocaleString()} RPM Active Cooling`,
          status
        },
        chart1: {
          title: 'SoC / GPU Thermal Trajectory',
          yAxisLabel: 'Temperature (°C)',
          currentValue: cpuTemp,
          unit: '°C',
          history: Array.from({ length: 12 }, (_, i) => Math.round(baseTemp + (thermalRise * ((i + 1) / 12)) + Math.sin(i) * 2))
        },
        chart2: {
          title: 'Cooling Blower RPM & Airflow',
          yAxisLabel: 'RPM',
          currentValue: fanRpm,
          unit: 'RPM',
          history: Array.from({ length: 12 }, (_, i) => Math.round(fanRpm * (0.8 + 0.2 * Math.sin(i))))
        },
        readings: {
          cpuTemp: { timestamp: Date.now(), label: 'CPU Temp', value: cpuTemp, unit: '°C', status, minSafe: 20, maxSafe: 95 },
          gpuTemp: { timestamp: Date.now(), label: 'GPU Temp', value: gpuTemp, unit: '°C', status, minSafe: 20, maxSafe: 90 },
          fanRpm: { timestamp: Date.now(), label: 'Fan Speed', value: fanRpm, unit: 'RPM', status: fanRpm > 5500 ? 'warning' : 'normal', minSafe: 0, maxSafe: 6500 },
          power: { timestamp: Date.now(), label: 'System Draw', value: wattage, unit: 'W', status: 'normal', minSafe: 5, maxSafe: 130 }
        }
      };
    }

    case 'gaming': {
      // Gaming Handheld / Console: APU Temperature, Airflow CFM, Fan RPM, Total System Power
      const apuTemp = Math.round(params.ambientTempC + 15 + (params.workloadPercent / 100) * 48 * explosionCoolingFactor);
      const fanSpeed = isExploded ? 0 : Math.round(2200 + (params.workloadPercent / 100) * 4000);
      const airflowCfm = isExploded ? 0.0 : parseFloat((8.5 + (fanSpeed / 6000) * 14.5).toFixed(1));
      const powerW = Math.round(12 + (params.workloadPercent / 100) * 28);
      const status = apuTemp > 88 ? 'critical' : apuTemp > 75 ? 'warning' : 'normal';

      return {
        category: 'gaming',
        isSimulated: true,
        primaryMetric: {
          label: 'Custom APU Thermal Junction',
          value: `${apuTemp}`,
          unit: '°C',
          subtext: isExploded ? 'Vapor Chamber Exposed' : `${airflowCfm} CFM Static Airflow`,
          status
        },
        chart1: {
          title: 'APU Silicon Thermal Load',
          yAxisLabel: 'Temp (°C)',
          currentValue: apuTemp,
          unit: '°C',
          history: Array.from({ length: 12 }, (_, i) => Math.round(apuTemp - 15 + (i * 1.3)))
        },
        chart2: {
          title: 'Centrifugal Fan Velocity',
          yAxisLabel: 'RPM',
          currentValue: fanSpeed,
          unit: 'RPM',
          history: Array.from({ length: 12 }, (_, i) => Math.round(fanSpeed * (0.85 + 0.15 * Math.cos(i))))
        },
        readings: {
          apuTemp: { timestamp: Date.now(), label: 'APU Temp', value: apuTemp, unit: '°C', status, minSafe: 25, maxSafe: 90 },
          fanRpm: { timestamp: Date.now(), label: 'Blower RPM', value: fanSpeed, unit: 'RPM', status: 'normal', minSafe: 0, maxSafe: 6500 },
          airflow: { timestamp: Date.now(), label: 'Airflow Rate', value: airflowCfm, unit: 'CFM', status: 'normal', minSafe: 2.0, maxSafe: 25.0 }
        }
      };
    }

    case 'cameras': {
      // Camera: CMOS Sensor Temperature, Shutter Actuation Count, Battery Voltage, Write Buffer
      const sensorTemp = Math.round(params.ambientTempC + 8 + (params.workloadPercent / 100) * 22 * explosionCoolingFactor);
      const battVoltage = parseFloat((7.2 + (params.batteryLevelPercent / 100) * 1.2).toFixed(2));
      const writeSpeedMb = Math.round(80 + (params.workloadPercent / 100) * 220);
      const status = sensorTemp > 50 ? 'warning' : 'normal';

      return {
        category: 'cameras',
        isSimulated: true,
        primaryMetric: {
          label: 'CMOS Full-Frame Sensor Temp',
          value: `${sensorTemp}`,
          unit: '°C',
          subtext: '5-Axis Sensor-Shift IBIS Active',
          status
        },
        chart1: {
          title: 'Full-Frame Sensor Thermal Drift',
          yAxisLabel: 'Temp (°C)',
          currentValue: sensorTemp,
          unit: '°C',
          history: Array.from({ length: 12 }, (_, i) => Math.round(sensorTemp - 8 + i * 0.7))
        },
        chart2: {
          title: 'CFexpress / SD Bus Throughput',
          yAxisLabel: 'MB/s',
          currentValue: writeSpeedMb,
          unit: 'MB/s',
          history: Array.from({ length: 12 }, (_, i) => Math.round(writeSpeedMb + Math.sin(i) * 20))
        },
        readings: {
          sensorTemp: { timestamp: Date.now(), label: 'Sensor Temp', value: sensorTemp, unit: '°C', status, minSafe: 10, maxSafe: 55 },
          batteryVoltage: { timestamp: Date.now(), label: 'Pack Voltage', value: battVoltage, unit: 'V', status: battVoltage < 7.0 ? 'warning' : 'normal', minSafe: 6.8, maxSafe: 8.4 },
          busRate: { timestamp: Date.now(), label: 'Write Rate', value: writeSpeedMb, unit: 'MB/s', status: 'normal', minSafe: 0, maxSafe: 400 }
        }
      };
    }

    case 'appliances': {
      // Appliances: Motor RPM, Cyclone Airflow Suction (Air Watts), Battery Pack Thermal
      const motorRpm = isExploded ? 0 : Math.round(15000 + (params.workloadPercent / 100) * 110000);
      const suctionAw = isExploded ? 0 : Math.round(25 + (params.workloadPercent / 100) * 215);
      const battTemp = Math.round(params.ambientTempC + 10 + (params.workloadPercent / 100) * 26 * explosionCoolingFactor);
      const status = motorRpm > 120000 ? 'warning' : 'normal';

      return {
        category: 'appliances',
        isSimulated: true,
        primaryMetric: {
          label: 'Digital Motor RPM Velocity',
          value: isExploded ? '0' : motorRpm.toLocaleString(),
          unit: 'RPM',
          subtext: isExploded ? 'Motor Core Disassembled' : `${suctionAw} AW Centrifugal Suction`,
          status
        },
        chart1: {
          title: 'Root Cyclone Vortex RPM',
          yAxisLabel: 'RPM',
          currentValue: motorRpm,
          unit: 'RPM',
          history: Array.from({ length: 12 }, (_, i) => isExploded ? 0 : Math.round(motorRpm * (0.8 + 0.2 * Math.sin(i))))
        },
        chart2: {
          title: 'Effective Vacuum Suction (Air Watts)',
          yAxisLabel: 'AW',
          currentValue: suctionAw,
          unit: 'AW',
          history: Array.from({ length: 12 }, (_, i) => isExploded ? 0 : Math.round(suctionAw * (0.75 + 0.25 * Math.cos(i))))
        },
        readings: {
          motorSpeed: { timestamp: Date.now(), label: 'Motor RPM', value: motorRpm, unit: 'RPM', status, minSafe: 0, maxSafe: 125000 },
          suction: { timestamp: Date.now(), label: 'Suction', value: suctionAw, unit: 'AW', status: 'normal', minSafe: 0, maxSafe: 240 },
          battTemp: { timestamp: Date.now(), label: 'Pack Temp', value: battTemp, unit: '°C', status: battTemp > 50 ? 'warning' : 'normal', minSafe: 15, maxSafe: 60 }
        }
      };
    }

    default: {
      // Default / Smartphones / Tablets / Wearables / Audio
      // Battery Temp (°C), Voltage (V), Charging Current (mA), Battery SOC (%), CPU Load (%)
      const thermalRise = (params.workloadPercent / 100) * 18 * explosionCoolingFactor;
      const chargingRise = params.chargingActive ? 6.5 : 0;
      const batteryTemp = parseFloat((params.ambientTempC + 7.5 + thermalRise + chargingRise + Math.sin(timeSec) * 0.4).toFixed(1));

      // Nominal 3.7V - 4.4V Lithium curve
      const batteryVoltage = parseFloat((3.65 + (params.batteryLevelPercent / 100) * 0.72).toFixed(2));
      const chargeCurrentMa = params.chargingActive ? Math.round(2400 * Math.max(0.15, (100 - params.batteryLevelPercent) / 100)) : 0;
      const cpuUtilization = Math.round(params.workloadPercent * (0.85 + 0.15 * Math.sin(timeSec * 3)));

      const status = batteryTemp > 45 ? 'critical' : batteryTemp > 38 ? 'warning' : 'normal';

      return {
        category: category || 'smartphones',
        isSimulated: true,
        primaryMetric: {
          label: 'Battery Core Thermal State',
          value: `${batteryTemp}`,
          unit: '°C',
          subtext: params.chargingActive ? `Fast Charging @ ${chargeCurrentMa} mA` : `${params.batteryLevelPercent}% SOC (${batteryVoltage}V)`,
          status
        },
        chart1: {
          title: 'Cell Temperature & Thermal Limit',
          yAxisLabel: 'Temp (°C)',
          currentValue: batteryTemp,
          unit: '°C',
          history: Array.from({ length: 12 }, (_, i) => parseFloat((batteryTemp - 4 + i * 0.35 + Math.sin(i) * 0.5).toFixed(1)))
        },
        chart2: {
          title: 'Battery Cell Voltage Curve (Li-ion)',
          yAxisLabel: 'Voltage (V)',
          currentValue: batteryVoltage,
          unit: 'V',
          history: Array.from({ length: 12 }, (_, i) => parseFloat((3.7 + (i / 11) * 0.65).toFixed(2)))
        },
        readings: {
          battTemp: { timestamp: Date.now(), label: 'Battery Temp', value: batteryTemp, unit: '°C', status, minSafe: 15, maxSafe: 45 },
          voltage: { timestamp: Date.now(), label: 'Cell Voltage', value: batteryVoltage, unit: 'V', status: 'normal', minSafe: 3.4, maxSafe: 4.45 },
          current: { timestamp: Date.now(), label: 'Charge Current', value: chargeCurrentMa, unit: 'mA', status: 'normal', minSafe: 0, maxSafe: 5000 },
          cpuLoad: { timestamp: Date.now(), label: 'SoC Load', value: cpuUtilization, unit: '%', status: cpuUtilization > 85 ? 'warning' : 'normal', minSafe: 0, maxSafe: 100 }
        }
      };
    }
  }
}
