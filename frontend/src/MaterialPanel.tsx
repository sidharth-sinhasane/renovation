import type { PartEstimate } from "./api";
import type { House } from "./house";
import { type Choice, MATERIALS, OPTIONS } from "./materials";

type Props = {
  house: House;
  selectedId?: string;
  choice?: Choice;
  size?: PartEstimate;
  onSelect: (id: string) => void;
  onChoose: (choice?: Choice) => void;
};

/** Picks the material and colour of the selected part. */
export function MaterialPanel({ house, selectedId, choice, size, onSelect, onChoose }: Props) {
  const selected = house.parts.find((part) => part.id === selectedId);
  const options = selected ? OPTIONS[selected.type] : [];

  return (
    <>
      <label>
        Part
        <select value={selectedId ?? ""} onChange={(e) => onSelect(e.target.value)}>
          <option value="" disabled>Click the house or choose here</option>
          {house.parts.map((part) => (
            <option key={part.id} value={part.id}>{part.label}</option>
          ))}
        </select>
      </label>

      {size && (
        <p className="hint">Area: {size.netArea} sq ft{selected?.type === "wall" && ", without windows and doors"}</p>
      )}
      {selected && options.length === 0 && <p>This part keeps its original look.</p>}

      <div className="materials">
        {options.map((material) => (
          <button
            key={material}
            aria-pressed={choice?.material === material}
            onClick={() => onChoose({ material, color: Object.values(MATERIALS[material].colors)[0] })}
          >
            <svg viewBox="0 0 90 60">
              <rect width="90" height="60" fill={Object.values(MATERIALS[material].colors)[0]} />
              <rect width="90" height="60" fill={`url(#${material})`} />
            </svg>
            {MATERIALS[material].label}
          </button>
        ))}
      </div>

      {choice && (
        <>
          <p className="hint">{MATERIALS[choice.material].about}</p>
          <div className="colors">
            {Object.entries(MATERIALS[choice.material].colors).map(([name, color]) => (
              <button
                key={name}
                title={name}
                aria-label={name}
                aria-pressed={choice.color === color}
                style={{ background: color }}
                onClick={() => onChoose({ ...choice, color })}
              />
            ))}
          </div>
          <button onClick={() => onChoose(undefined)}>Remove material</button>
        </>
      )}
    </>
  );
}
