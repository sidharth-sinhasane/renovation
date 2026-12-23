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
    <aside>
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
        <p>
          <strong>{size.widthFt} × {size.heightFt} ft</strong>, {size.netArea} sq ft
        </p>
      )}
      {selected && options.length === 0 && <p>This part keeps its original look.</p>}

      <div className="materials">
        {options.map((material) => (
          <button
            key={material}
            aria-pressed={choice?.material === material}
            onClick={() => onChoose({ material, color: Object.values(MATERIALS[material].colors)[0] })}
          >
            {MATERIALS[material].label}
          </button>
        ))}
      </div>

      {choice && (
        <>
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
    </aside>
  );
}
