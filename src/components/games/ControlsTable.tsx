import { Fragment } from "react";
import type { Game } from "@/data/games";

/** Renders "[←] [→] or [A] [D]": bracketed keys become <kbd>. */
function InputCell({ input }: { input: string }) {
  const parts = input.split(/(\[[^\]]+\])/g).filter(Boolean);
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {parts.map((part, i) =>
        /^\[[^\]]+\]$/.test(part) ? (
          <kbd key={i} className="kbd">
            {part.slice(1, -1)}
          </kbd>
        ) : (
          <Fragment key={i}>{part.trim() && <span>{part.trim()}</span>}</Fragment>
        ),
      )}
    </span>
  );
}

export function ControlsTable({ controls }: { controls: NonNullable<Game["controls"]> }) {
  return (
    <table className="w-full border-collapse text-left text-[15px]">
      <thead>
        <tr className="border-b-2 border-text">
          <th scope="col" className="label-sm py-3 pr-4 text-muted">
            Input
          </th>
          <th scope="col" className="label-sm py-3 text-muted">
            Action
          </th>
        </tr>
      </thead>
      <tbody>
        {controls.map((c) => (
          <tr key={`${c.input}-${c.action}`} className="border-b border-line">
            <td className="py-3 pr-4 align-middle">
              <InputCell input={c.input} />
            </td>
            <td className="py-3 align-middle">{c.action}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
