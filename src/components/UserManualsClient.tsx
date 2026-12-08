'use client';

import React, { useState } from 'react';

export interface ManualModel {
  id: string;
  label: string;
  images: Array<{ src: string; alt: string }>;
}

export default function UserManualsClient({ manuals }: { manuals: ManualModel[] }) {
  const [selectedId, setSelectedId] = useState(manuals[0]?.id || '');
  const active = manuals.find((m) => m.id === selectedId);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
        <label htmlFor="manual-select" className="text-xs font-bold uppercase tracking-wider text-neutral-600">
          Select Watch Model
        </label>
        <select
          id="manual-select"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full max-w-xs rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 focus:border-neutral-900 focus:outline-none"
        >
          <option value="">-- Choose Model --</option>
          {manuals.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {active && (
        <div className="space-y-4">
          <h2 className="text-center text-lg font-bold text-neutral-900">{active.label}</h2>
          <div className="grid grid-cols-1 gap-4">
            {active.images.map((img, i) => (
              <img
                key={`${img.src}-${i}`}
                src={img.src}
                alt={img.alt || active.label}
                className="mx-auto w-full max-w-xl rounded-xl border border-neutral-200 shadow-sm"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
