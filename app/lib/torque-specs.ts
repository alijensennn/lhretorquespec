export type TorqueSpec = {
  system: string;
  subsystem: string;
  component: string;
  boltSize: string;
  fastenerType: string;
  loctite: string;
  notes: string;
  dateAdded: string;
  torqueNm: number;
  torqueFtLb: number;
};

export const torqueStorageKey = "lhr-torque-specs";

export const defaultTorqueSpecs: TorqueSpec[] = [
  {
    system: "Dynamics",
    subsystem: "Suspension",
    component: "Upper Control Arm Bolt",
    boltSize: "M10",
    fastenerType: "Hex Flange",
    loctite: "Blue 242",
    notes: "Recheck after initial suspension cycle.",
    dateAdded: "2026-04-10",
    torqueNm: 55,
    torqueFtLb: 40,
  },
  {
    system: "Dynamics",
    subsystem: "Brakes",
    component: "Caliper Mount Bolt",
    boltSize: "M12",
    fastenerType: "Hex Head",
    loctite: "Red 271",
    notes: "Clean threads before final assembly.",
    dateAdded: "2026-04-11",
    torqueNm: 90,
    torqueFtLb: 66,
  },
  {
    system: "Powertrain",
    subsystem: "Battery",
    component: "Battery Tray Bolt",
    boltSize: "M8",
    fastenerType: "Hex Head",
    loctite: "None",
    notes: "Use anti-seize only if corrosion is present.",
    dateAdded: "2026-04-12",
    torqueNm: 24,
    torqueFtLb: 18,
  },
];

export function createDateAddedValue() {
  return new Date().toISOString().slice(0, 10);
}

export function convertNmToFtLb(torqueNm: number) {
  return Number((torqueNm * 0.7375621493).toFixed(1));
}

export const torqueFieldOptions = {
  sizeSystems: ["Metric", "Imperial"],
  systems: [
    "Aerodynamics",
    "Body",
    "Dynamics",
    "Electronics",
    "Powertrain",
  ],
  subsystemsBySystem: {
    Aerodynamics: ["Structures"],
    Body: ["Ergo", "Frame"],
    Dynamics: ["Brakes", "Suspension", "Steering", "Unsprung"],
    Electronics: ["General"],
    Powertrain: ["Drivetrain", "Battery"],
  },
  components: [
    "Upper Control Arm Bolt",
    "Lower Control Arm Bolt",
    "Caliper Mount Bolt",
    "Battery Tray Bolt",
    "Crossmember Bolt",
    "Splitter Support Bolt",
    "Seat Mount Bolt",
    "Strut Tower Bolt",
    "Tie Rod End Nut",
    "Wheel Stud",
  ],
  metricSizes: ["M4", "M5", "M6", "M8", "M10", "M12", "M14", "M16"],
  imperialSizes: [
    "#10-24",
    "1/4-20",
    "5/16-18",
    "3/8-16",
    "7/16-14",
    "1/2-13",
    "9/16-12",
    "5/8-11",
  ],
  fastenerTypes: [
    "Hex Flange",
    "Hex Head",
    "Torx",
    "Allen",
    "Stud and Nut",
    "Shoulder Bolt",
  ],
  loctiteOptions: [
    "None",
    "Blue 242",
    "Blue 243",
    "Purple 222",
    "Red 271",
    "Green 290",
  ],
} as const;

export function getSubsystemOptions(system: string) {
  return (
    torqueFieldOptions.subsystemsBySystem[
      system as keyof typeof torqueFieldOptions.subsystemsBySystem
    ] ?? []
  );
}
