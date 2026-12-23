import { type House, type Part, PART_TYPES, type PartType } from "@/lib/house";
import { measure } from "@/lib/measure";

type Props = {
  house: House;
  part: Part;
  onChange: (part: Part) => void;
  onDelete: () => void;
  onSetHeight: (heightFt: number) => void;
};

/** Shows and edits the selected part. */
export function PartPanel({ house, part, onChange, onDelete, onSetHeight }: Props) {
  const size = measure(house, part);
  const isReference = house.scale.partId === part.id;

  return (
    <section className="panel">
      <label>
        Name
        <input value={part.label} onChange={(e) => onChange({ ...part, label: e.target.value })} />
      </label>
      <label>
        Type
        <select value={part.type} onChange={(e) => onChange({ ...part, type: e.target.value as PartType })}>
          {PART_TYPES.map((type) => (
            <option key={type} value={type}>{type.replace("_", " ")}</option>
          ))}
        </select>
      </label>
      <label>
        Set into
        <select value={part.parent ?? ""} onChange={(e) => onChange({ ...part, parent: e.target.value || null })}>
          <option value="">Nothing</option>
          {house.parts.filter((p) => p.id !== part.id).map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </label>
      {size && (
        <p className="size">
          {size.widthFt.toFixed(1)} × {size.heightFt.toFixed(1)} ft
          <span>{size.netAreaSqFt.toFixed(0)} sq ft net</span>
        </p>
      )}
      <form
        key={`${part.id}-${size?.heightFt}`}
        onSubmit={(e) => {
          e.preventDefault();
          onSetHeight(Number(new FormData(e.currentTarget).get("height")));
        }}
      >
        <label>
          Measured height (ft)
          <input name="height" type="number" min="0.5" step="any" required defaultValue={size?.heightFt.toFixed(1)} />
        </label>
        <button>Set scale</button>
      </form>
      {isReference ? (
        <p className="hint">All sizes are worked out from this part&apos;s height.</p>
      ) : (
        <button className="danger" onClick={onDelete}>Delete part</button>
      )}
    </section>
  );
}
