"use client";

import { useState } from "react";
import Link from "next/link";
import { useTorqueSpecs } from "@/app/hooks/use-torque-specs";
import {
  createDateAddedValue,
  convertNmToFtLb,
  getSubsystemOptions,
  torqueFieldOptions,
  type TorqueSpec,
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

const fieldClassName =
  "rounded-md border border-slate-300 bg-white p-2 text-slate-900";

function getFirstSelectableOption(options: readonly string[]) {
  return options.find(option => option !== "Other") ?? options[0] ?? "";
}

function getSizeSystem(boltSize: string) {
  if (
    torqueFieldOptions.metricSizes.includes(
      boltSize as (typeof torqueFieldOptions.metricSizes)[number]
    )
  ) {
    return boltSize === "Other" ? "Other" : "Metric";
  }

  if (
    torqueFieldOptions.imperialSizes.includes(
      boltSize as (typeof torqueFieldOptions.imperialSizes)[number]
    )
  ) {
    return boltSize === "Other" ? "Other" : "Imperial";
  }

  return "Other";
}

function specToFormState(spec: TorqueSpec): TorqueFormState {
  return {
    system: spec.system,
    subsystem: spec.subsystem,
    component: spec.component,
    sizeSystem: getSizeSystem(spec.boltSize),
    boltSize: spec.boltSize,
    fastenerType: spec.fastenerType,
    loctite: spec.loctite,
    notes: spec.notes,
    torqueNm: String(spec.torqueNm),
  };
}

function formStateToSpec(
  form: TorqueFormState,
  dateAdded: string
): TorqueSpec | null {
  if (form.torqueNm.trim() === "") {
    return null;
  }

  if (form.component.trim() === "") {
    return null;
  }

  const torqueNm = Number(form.torqueNm);

  if (Number.isNaN(torqueNm)) {
    return null;
  }

  return {
    system: form.system,
    subsystem: form.subsystem,
    component: form.component.trim(),
    boltSize: form.boltSize,
    fastenerType: form.fastenerType,
    loctite: form.loctite,
    notes: form.notes.trim(),
    dateAdded,
    torqueNm,
    torqueFtLb: convertNmToFtLb(torqueNm),
  };
}

export default function ManagePage() {
  const { specs, updateSpec, deleteSpec, isLoaded } = useTorqueSpecs();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [form, setForm] = useState<TorqueFormState | null>(null);
  const [draftIndex, setDraftIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeIndex =
    specs.length === 0 ? 0 : Math.min(selectedIndex, specs.length - 1);
  const selectedSpec = specs[activeIndex];
  const activeForm =
    form && draftIndex === activeIndex
      ? form
      : selectedSpec
        ? specToFormState(selectedSpec)
        : null;
  const sizeOptions =
    activeForm?.sizeSystem === "Metric"
      ? torqueFieldOptions.metricSizes
      : activeForm?.sizeSystem === "Imperial"
        ? torqueFieldOptions.imperialSizes
        : ["Other"];
  const subsystemOptions = getSubsystemOptions(activeForm?.system ?? "");
  const calculatedTorqueFtLb =
    !activeForm || activeForm.torqueNm.trim() === "" || Number.isNaN(Number(activeForm.torqueNm))
      ? ""
      : String(convertNmToFtLb(Number(activeForm.torqueNm)));

  function chooseSpec(index: number) {
    setSelectedIndex(index);
    setForm(null);
    setDraftIndex(null);
    setFeedback(null);
  }

  function updateField<K extends keyof TorqueFormState>(
    field: K,
    value: TorqueFormState[K]
  ) {
    const currentForm = activeForm;

    if (!currentForm) {
      return;
    }

    setDraftIndex(activeIndex);
    setForm(() => {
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

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!activeForm) {
      return;
    }

    const nextSpec = formStateToSpec(
      activeForm,
      selectedSpec?.dateAdded ?? createDateAddedValue()
    );

    if (!nextSpec) {
      setFeedback("Enter a component name and valid numeric torque value before saving.");
      return;
    }

    updateSpec(activeIndex, nextSpec);
    setForm(nextSpec ? specToFormState(nextSpec) : null);
    setDraftIndex(activeIndex);
    setFeedback(`${nextSpec.component} was updated.`);
  }

  function handleDelete() {
    if (!selectedSpec) {
      return;
    }

    const confirmed = window.confirm(
      `Delete ${selectedSpec.component} from the saved data set?`
    );

    if (!confirmed) {
      return;
    }

    deleteSpec(activeIndex);
    setSelectedIndex(currentIndex => Math.max(0, Math.min(currentIndex, specs.length - 2)));
    setForm(null);
    setDraftIndex(null);
    setFeedback(`${selectedSpec.component} was deleted.`);
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
            Data Manager
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Edit Current Torque Specs
          </h1>
          <p className="max-w-3xl text-sm text-slate-600">
            Review the specs saved in this browser, update any field, and
            remove outdated entries without touching the import flow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
            {specs.length} specs saved
          </span>
          <Link
            href="/import"
            className="rounded-md border border-slate-300 px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Add new data
          </Link>
        </div>
      </div>

      {!isLoaded ? (
        <div className="rounded-2xl border border-slate-300 bg-white p-6 text-sm text-slate-600 shadow-sm">
          Loading saved specs...
        </div>
      ) : null}

      {isLoaded && specs.length === 0 ? (
        <div className="rounded-2xl border border-slate-300 bg-white p-6 text-sm text-slate-600 shadow-sm">
          No saved specs yet. Add one from the import page to start editing.
        </div>
      ) : null}

      {isLoaded && specs.length > 0 && activeForm ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(18rem,1fr)_minmax(0,2fr)]">
          <aside className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Saved specs</h2>
            <p className="mt-1 text-sm text-slate-600">
              Choose a spec to edit its current values.
            </p>

            <div className="mt-4 space-y-3">
              {specs.map((spec, index) => (
                <button
                  key={`${spec.component}-${spec.system}-${index}`}
                  type="button"
                  onClick={() => chooseSpec(index)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    index === selectedIndex
                      ? "border-slate-900 bg-slate-100"
                      : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                  }`}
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
                </button>
              ))}
            </div>
          </aside>

          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              Editing: {selectedSpec.component}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Date added: {selectedSpec.dateAdded}
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                System
                <select
                  className={fieldClassName}
                  value={activeForm.system}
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
                  value={activeForm.subsystem}
                  onChange={event =>
                    updateField("subsystem", event.target.value)
                  }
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
                  value={activeForm.component}
                  onChange={event =>
                    updateField("component", event.target.value)
                  }
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Size Standard
                <select
                  className={fieldClassName}
                  value={activeForm.sizeSystem}
                  onChange={event =>
                    updateField("sizeSystem", event.target.value)
                  }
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
                  value={activeForm.boltSize}
                  onChange={event =>
                    updateField("boltSize", event.target.value)
                  }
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
                  value={activeForm.fastenerType}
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
                  value={activeForm.loctite}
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
                  value={activeForm.torqueNm}
                  onChange={event =>
                    updateField("torqueNm", event.target.value)
                  }
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Torque (ft-lb)
                <input
                  type="text"
                  readOnly
                  className={`${fieldClassName} bg-slate-100 text-slate-600`}
                  value={calculatedTorqueFtLb}
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
                Notes
                <textarea
                  className={`${fieldClassName} min-h-24`}
                  value={activeForm.notes}
                  onChange={event => updateField("notes", event.target.value)}
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-700"
              >
                Save changes
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-md border border-red-300 px-4 py-2 font-medium text-red-700 transition hover:bg-red-50"
              >
                Delete spec
              </button>
              {feedback ? (
                <p className="text-sm text-slate-600">{feedback}</p>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
