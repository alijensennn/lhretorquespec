"use client";

import Link from "next/link";
import { useState } from "react";
import { useTorqueSpecs } from "@/app/hooks/use-torque-specs";

export default function Page() {
  const { specs } = useTorqueSpecs();
  const [query, setQuery] = useState("");
  const [systemFilter, setSystemFilter] = useState("All");

  const systems = ["All", ...new Set(specs.map(spec => spec.system))];
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = specs.filter(item => {
    const matchesQuery =
      normalizedQuery === "" ||
      Object.values(item).some(value =>
        String(value).toLowerCase().includes(normalizedQuery)
      );
    const matchesSystem = systemFilter === "All" || item.system === systemFilter;
    return matchesQuery && matchesSystem;
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
            Torque Database
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            LHR Torque Spec Database
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Search across every column or narrow the results by system. New
            entries added on the import page will appear here automatically in
            this browser.
          </p>
        </div>

        <Link
          href="/import"
          className="inline-flex rounded-md bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-700"
        >
          Import more data
        </Link>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:flex-row">
        <input
          type="text"
          placeholder="Search all columns..."
          className="w-full rounded-md border border-slate-300 bg-white p-2 text-slate-900 placeholder:text-slate-500"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />

        <select
          className="rounded-md border border-slate-300 bg-white p-2 text-slate-900"
          value={systemFilter}
          onChange={e => setSystemFilter(e.target.value)}
        >
          {systems.map(sys => (
            <option key={sys} value={sys}>{sys}</option>
          ))}
        </select>
      </div>

      <p className="text-sm text-slate-600">
        Showing {filtered.length} of {specs.length} specs
      </p>

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white shadow-sm">
        <table className="w-full text-left text-slate-900">
          <thead>
            <tr className="bg-slate-200 text-slate-900">
              <th className="border border-slate-300 p-2 font-semibold">Date Added</th>
              <th className="border border-slate-300 p-2 font-semibold">System</th>
              <th className="border border-slate-300 p-2 font-semibold">Subsystem</th>
              <th className="border border-slate-300 p-2 font-semibold">Component</th>
              <th className="border border-slate-300 p-2 font-semibold">Nm</th>
              <th className="border border-slate-300 p-2 font-semibold">ft-lb</th>
              <th className="border border-slate-300 p-2 font-semibold">Bolt Size</th>
              <th className="border border-slate-300 p-2 font-semibold">Fastener Type</th>
              <th className="border border-slate-300 p-2 font-semibold">Loctite</th>
              <th className="border border-slate-300 p-2 font-semibold">Notes</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map((item, idx) => (
                <tr key={idx} className="odd:bg-white even:bg-slate-50">
                  <td className="border border-slate-200 p-2">{item.dateAdded}</td>
                  <td className="border border-slate-200 p-2">{item.system}</td>
                  <td className="border border-slate-200 p-2">{item.subsystem}</td>
                  <td className="border border-slate-200 p-2">{item.component}</td>
                  <td className="border border-slate-200 p-2">{item.torqueNm}</td>
                  <td className="border border-slate-200 p-2">{item.torqueFtLb}</td>
                  <td className="border border-slate-200 p-2">{item.boltSize}</td>
                  <td className="border border-slate-200 p-2">{item.fastenerType}</td>
                  <td className="border border-slate-200 p-2">{item.loctite}</td>
                  <td className="border border-slate-200 p-2">{item.notes || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={10}
                  className="border border-slate-200 p-6 text-center text-slate-500"
                >
                  No torque specs matched that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
