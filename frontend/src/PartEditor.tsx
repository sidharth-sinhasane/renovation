import type { PartEstimate } from "./api";
import type { House, Part } from "./house";
import { OPTIONS } from "./materials";
import { NumberInput } from "./NumberInput";

type Props = {
  house: House;
  part: Part;
  size?: PartEstimate;
  onChange: (part: Part) => void;
  onSendToBack: () => void;
  onDelete: () => void;
};

/** Corrects a part that was detected wrongly. */
export function PartEditor({ house, part, size, onChange, onSendToBack, onDelete }: Props) {
  const isOpening = part.type === "window" || part.type === "door";
  const setsScale = house.scale.partId === part.id;

  return (
    <details>
      <summary>Fix this part</summary>
      <p className="hint">Drag the dots on the photo to fix its shape.</p>
      <label>
        Name
        <input value={part.label} onChange={(e) => onChange({ ...part, label: e.target.value })} />
      </label>
      <label>
        Type
        <select value={part.type} onChange={(e) => onChange({ ...part, type: e.target.value as Part["type"], parent: null })}>
          {Object.keys(OPTIONS).map((type) => (
            <option key={type} value={type}>{type.replace("_", " ")}</option>
          ))}
        </select>
      </label>
      {isOpening && (
        <label>
          Wall it is in
          <select value={part.parent ?? ""} onChange={(e) => onChange({ ...part, parent: e.target.value || null })}>
            <option value="">None</option>
            {house.parts.filter((p) => p.type === "wall").map((wall) => (
              <option key={wall.id} value={wall.id}>{wall.label}</option>
            ))}
          </select>
        </label>
      )}
      <p className="hint">If you measured it, type the real size. This helps for walls seen at an angle and parts close to the camera.</p>
      <div className="pair">
        {(["widthFt", "heightFt"] as const).map((side) => (
          <label key={side}>
            {side === "widthFt" ? "Width in ft" : "Height in ft"}
            <NumberInput
              min="0.1"
              max="1000"
              placeholder={size?.[side].toString()}
              defaultValue={part[side] ?? undefined}
              onNumber={(value) => onChange({ ...part, [side]: value ?? null })}
            />
          </label>
        ))}
      </div>
      <button onClick={onSendToBack}>Move behind other parts</button>
      <button onClick={onDelete} disabled={setsScale}>Delete part</button>
      {setsScale && <p className="hint">All sizes are based on this part. To delete it, choose another part under the photo first.</p>}
    </details>
  );
}
