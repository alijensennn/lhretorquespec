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
  sizeSystems: ["Other", "Metric", "Imperial"],
  systems: [
    "Other",
    "Aerodynamics",
    "Body",
    "Dynamics",
    "Electronics",
    "Powertrain",
  ],
  subsystemsBySystem: {
    Other: ["Other"],
    Aerodynamics: ["Other", "Structures"],
    Body: ["Other", "Ergo", "Frame"],
    Dynamics: ["Other", "Brakes", "Suspension", "Steering", "Unsprung"],
    Electronics: ["Other", "General"],
    Powertrain: ["Other", "Drivetrain", "Battery"],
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
  metricSizes: [
    "Other",
    "M2",
    "M2.5",
    "M3",
    "M4",
    "M5",
    "M6",
    "M7",
    "M8",
    "M10",
    "M12",
    "M14",
    "M16",
    "M18",
    "M20",
    "M22",
    "M24",
  ],
  imperialSizes: [
    "Other",
    "#4-40",
    "#6-32",
    "#8-32",
    "#10-24",
    "#10-32",
    "1/4-20",
    "1/4-28",
    "5/16-18",
    "5/16-24",
    "3/8-16",
    "3/8-24",
    "7/16-14",
    "7/16-20",
    "1/2-13",
    "1/2-20",
    "9/16-12",
    "9/16-18",
    "5/8-11",
    "5/8-18",
    "3/4-10",
    "3/4-16",
  ],
  fastenerTypes: [
    "Other",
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
    ] ?? ["Other"]
  );
}
