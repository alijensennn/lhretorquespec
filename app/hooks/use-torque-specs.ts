"use client";

import { useEffect, useState } from "react";
import {
  defaultTorqueSpecs,
  torqueStorageKey,
  type TorqueSpec,
} from "@/app/lib/torque-specs";

type LegacyTorqueSpec = {
  system: string;
  subsystem: string;
  component: string;
  boltType: string;
  torqueNm: number;
  torqueFtLb: number;
};

function isTorqueSpec(value: unknown): value is TorqueSpec {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.system === "string" &&
    typeof candidate.subsystem === "string" &&
    typeof candidate.component === "string" &&
    typeof candidate.boltSize === "string" &&
    typeof candidate.fastenerType === "string" &&
    typeof candidate.loctite === "string" &&
    typeof candidate.notes === "string" &&
    typeof candidate.dateAdded === "string" &&
    typeof candidate.torqueNm === "number" &&
    typeof candidate.torqueFtLb === "number"
  );
}

function isLegacyTorqueSpec(value: unknown): value is LegacyTorqueSpec {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.system === "string" &&
    typeof candidate.subsystem === "string" &&
    typeof candidate.component === "string" &&
    typeof candidate.boltType === "string" &&
    typeof candidate.torqueNm === "number" &&
    typeof candidate.torqueFtLb === "number"
  );
}

function normalizeTorqueSpec(value: unknown): TorqueSpec | null {
  if (isTorqueSpec(value)) {
    return value;
  }

  if (isLegacyTorqueSpec(value)) {
    return {
      system: value.system,
      subsystem: value.subsystem,
      component: value.component,
      boltSize: "Unspecified",
      fastenerType: value.boltType,
      loctite: "Unknown",
      notes: "",
      dateAdded: "Imported earlier",
      torqueNm: value.torqueNm,
      torqueFtLb: value.torqueFtLb,
    };
  }

  return null;
}

export function useTorqueSpecs() {
  const [specs, setSpecs] = useState<TorqueSpec[]>(defaultTorqueSpecs);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedSpecs = window.localStorage.getItem(torqueStorageKey);

      if (!savedSpecs) {
        return;
      }

      const parsedSpecs: unknown = JSON.parse(savedSpecs);

      if (Array.isArray(parsedSpecs)) {
        const normalizedSpecs = parsedSpecs
          .map(normalizeTorqueSpec)
          .filter((spec): spec is TorqueSpec => spec !== null);

        if (normalizedSpecs.length > 0) {
          setSpecs(normalizedSpecs);
        }
      }
    } catch {
      window.localStorage.removeItem(torqueStorageKey);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    window.localStorage.setItem(torqueStorageKey, JSON.stringify(specs));
  }, [isLoaded, specs]);

  function addSpec(spec: TorqueSpec) {
    setSpecs(currentSpecs => [...currentSpecs, spec]);
  }

  function updateSpec(index: number, spec: TorqueSpec) {
    setSpecs(currentSpecs =>
      currentSpecs.map((currentSpec, currentIndex) =>
        currentIndex === index ? spec : currentSpec
      )
    );
  }

  function deleteSpec(index: number) {
    setSpecs(currentSpecs =>
      currentSpecs.filter((_, currentIndex) => currentIndex !== index)
    );
  }

  return {
    specs,
    addSpec,
    updateSpec,
    deleteSpec,
    isLoaded,
  };
}
