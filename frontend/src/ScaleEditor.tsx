import type { Estimate } from "./api";
import type { House } from "./house";
import { NumberInput } from "./NumberInput";

type Props = { house: House; estimate: Estimate; onChange: (scale: House["scale"]) => void };

/** The one real height that all other sizes come from. */
export function ScaleEditor({ house, estimate, onChange }: Props) {
  const { partId, heightFt } = house.scale;
  const currentHeight = (id: string) => estimate.parts.find((part) => part.id === id)?.heightFt || heightFt;

  return (
    <p className="scale">
      All sizes assume that the{" "}
      <select
        aria-label="Part with a known height"
        value={partId}
        onChange={(e) => onChange({ partId: e.target.value, heightFt: currentHeight(e.target.value) })}
      >
        {house.parts.map((part) => (
          <option key={part.id} value={part.id}>{part.label}</option>
        ))}
      </select>{" "}
      is{" "}
      <NumberInput
        key={partId}
        aria-label="Its height in ft"
        min="0.1"
        max="1000"
        defaultValue={heightFt}
        onNumber={(heightFt) => heightFt && onChange({ partId, heightFt })}
      />{" "}
      ft tall.
    </p>
  );
}
