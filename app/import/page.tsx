"use client";

import Link from "next/link";
import { useState } from "react";
import { useTorqueSpecs } from "@/app/hooks/use-torque-specs";
import {
  createDateAddedValue,
  convertNmToFtLb,
  getSubsystemOptions,
  torqueFieldOptions,
} from "@/app/lib/torque-specs";

type TorqueFormState = {
  system: string;
  subsystem: string;
  component: string;
  sizeSystem: string;
  boltSize: string;
  fastenerType: string;
  loctite: string;
  notes: string;
  torqueNm: string;
};

function getFirstSelectableOption(options: readonly string[]) {
  return options.find(option => option !== "Other") ?? options[0] ?? "";
}

function createInitialFormState(): TorqueFormState {
  const initialSystem = getFirstSelectableOption(torqueFieldOptions.systems);
  const initialSubsystem = getFirstSelectableOption(
    getSubsystemOptions(initialSystem)
  );
  const initialSizeSystem = getFirstSelectableOption(torqueFieldOptions.sizeSystems);
  const initialBoltSize =
    initialSizeSystem === "Imperial"
      ? getFirstSelectableOption(torqueFieldOptions.imperialSizes)
      : getFirstSelectableOption(torqueFieldOptions.metricSizes);

  return {
    system: initialSystem,
    subsystem: initialSubsystem,
    component: "",
    sizeSystem: initialSizeSystem,
    boltSize: initialBoltSize,
    fastenerType: getFirstSelectableOption(torqueFieldOptions.fastenerTypes),
    loctite: torqueFieldOptions.loctiteOptions[0],
    notes: "",
    torqueNm: "",
  };
}

const fieldClassName =
  "rounded-md border border-slate-300 bg-white p-2 text-slate-900";

export default function ImportPage() {
  const { addSpec, specs } = useTorqueSpecs();
  const [form, setForm] = useState<TorqueFormState>(createInitialFormState);
  const [feedback, setFeedback] = useState<string | null>(null);

  const sizeOptions =
    form.sizeSystem === "Metric"
      ? torqueFieldOptions.metricSizes
      : form.sizeSystem === "Imperial"
        ? torqueFieldOptions.imperialSizes
        : ["Other"];
  const subsystemOptions = getSubsystemOptions(form.system);
  const calculatedTorqueFtLb =
    form.torqueNm.trim() === "" || Number.isNaN(Number(form.torqueNm))
      ? ""
      : String(convertNmToFtLb(Number(form.torqueNm)));

  function updateField<K extends keyof TorqueFormState>(
    field: K,
    value: TorqueFormState[K]
  ) {
    setForm(currentForm => {
      if (field === "sizeSystem") {
        const nextSizeOptions =
          value === "Metric"
            ? torqueFieldOptions.metricSizes
            : value === "Imperial"
              ? torqueFieldOptions.imperialSizes
              : ["Other"];

        return {
          ...currentForm,
          sizeSystem: value,
          boltSize: getFirstSelectableOption(nextSizeOptions),
        };
      }

      if (field === "system") {
        const nextSubsystemOptions = getSubsystemOptions(value);

        return {
          ...currentForm,
          system: value,
          subsystem: getFirstSelectableOption(nextSubsystemOptions),
        };
      }

      return {
        ...currentForm,
        [field]: value,
      };
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (form.component.trim() === "") {
      setFeedback("Enter a component name before saving the spec.");
      return;
    }

    if (form.torqueNm.trim() === "") {
      setFeedback("Enter the torque in Nm before saving the spec.");
      return;
    }

    const torqueNm = Number(form.torqueNm);

    if (Number.isNaN(torqueNm)) {
      setFeedback("Enter a valid number for the torque value.");
      return;
    }

    addSpec({
      system: form.system,
      subsystem: form.subsystem,
      component: form.component.trim(),
      boltSize: form.boltSize,
      fastenerType: form.fastenerType,
      loctite: form.loctite,
      notes: form.notes.trim(),
      dateAdded: createDateAddedValue(),
      torqueNm,
      torqueFtLb: convertNmToFtLb(torqueNm),
    });

    setFeedback(`${form.component} was added to the database.`);
    setForm(createInitialFormState());
  }

  const recentSpecs = specs.slice(-5).reverse();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
            Data Import
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Add Torque Specs from the Website
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Use the dropdowns to choose the spec details, then enter the torque
            values. New entries are saved in this browser and appear on the main
            database page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
            {specs.length} specs saved
          </span>
          <Link
            href="/"
            className="rounded-md border border-slate-300 px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100"
          >
            View database
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              System
              <select
                className={fieldClassName}
                value={form.system}
                onChange={event => updateField("system", event.target.value)}
              >
                {torqueFieldOptions.systems.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Subsystem
              <select
                className={fieldClassName}
                value={form.subsystem}
                onChange={event => updateField("subsystem", event.target.value)}
              >
                {subsystemOptions.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Component
              <input
                type="text"
                className={fieldClassName}
                value={form.component}
                onChange={event => updateField("component", event.target.value)}
                placeholder="Enter component name"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Size Standard
              <select
                className={fieldClassName}
                value={form.sizeSystem}
                onChange={event => updateField("sizeSystem", event.target.value)}
              >
                {torqueFieldOptions.sizeSystems.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Bolt Size
              <select
                className={fieldClassName}
                value={form.boltSize}
                onChange={event => updateField("boltSize", event.target.value)}
              >
                {sizeOptions.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Fastener Type
              <select
                className={fieldClassName}
                value={form.fastenerType}
                onChange={event =>
                  updateField("fastenerType", event.target.value)
                }
              >
                {torqueFieldOptions.fastenerTypes.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Loctite
              <select
                className={fieldClassName}
                value={form.loctite}
                onChange={event => updateField("loctite", event.target.value)}
              >
                {torqueFieldOptions.loctiteOptions.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Torque (Nm)
              <input
                type="number"
                step="0.1"
                min="0"
                required
                className={fieldClassName}
                value={form.torqueNm}
                onChange={event => updateField("torqueNm", event.target.value)}
                placeholder="55"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Torque (ft-lb)
              <input
                type="text"
                readOnly
                className={`${fieldClassName} bg-slate-100 text-slate-600`}
                value={calculatedTorqueFtLb}
                placeholder="Auto-calculated"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
              Notes
              <textarea
                className={`${fieldClassName} min-h-24`}
                value={form.notes}
                onChange={event => updateField("notes", event.target.value)}
                placeholder="Add any prep steps, cautions, or follow-up notes."
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-700"
            >
              Add torque spec
            </button>
            {feedback ? (
              <p className="text-sm text-slate-600">{feedback}</p>
            ) : null}
          </div>
        </form>

        <aside className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Recent entries</h2>
          <p className="mt-1 text-sm text-slate-600">
            The latest five specs saved in this browser.
          </p>

          <div className="mt-4 space-y-3">
            {recentSpecs.map((spec, index) => (
              <div
                key={`${spec.component}-${spec.system}-${index}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="font-semibold text-slate-900">{spec.component}</p>
                <p className="text-sm text-slate-600">
                  {spec.system} / {spec.subsystem}
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {spec.boltSize} {spec.fastenerType} · {spec.loctite} ·{" "}
                  {spec.torqueNm} Nm · {spec.torqueFtLb} ft-lb
                </p>
                {spec.notes ? (
                  <p className="mt-1 text-xs text-slate-500">{spec.notes}</p>
                ) : null}
                <p className="mt-1 text-xs text-slate-500">
                  Added {spec.dateAdded}
                </p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
