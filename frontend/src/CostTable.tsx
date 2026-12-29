import type { Estimate, MaterialEstimate } from "./api";
import type { House } from "./house";
import { type Choice, colorName, type Material, MATERIALS } from "./materials";
import { NumberInput } from "./NumberInput";
import { rupees } from "./rupees";

type Props = {
  house: House;
  choices: Record<string, Choice>;
  estimate: Estimate;
  onRateChange: (material: Material, rate: { material?: number; labour?: number }) => void;
};

/** Costs of the chosen materials, grouped by material. Rates can be edited. */
export function CostTable({ house, choices, estimate, onRateChange }: Props) {
  const label = (id: string) => house.parts.find((part) => part.id === id)?.label;

  const rateInput = ({ material, rate }: MaterialEstimate, kind: "material" | "labour") => (
    <NumberInput
      min="0"
      max="100000"
      aria-label={`${MATERIALS[material].label} ${kind} rate`}
      placeholder={rate[kind].toString()}
      defaultValue={rate[kind]}
      onNumber={(value) => onRateChange(material, { [kind]: value })}
    />
  );

  if (estimate.materials.length === 0) return <p className="hint">Click a part of the house and pick a material to see its cost.</p>;

  return (
    <section className="cost">
      <h2>Cost</h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Part</th>
              <th>Size</th>
              <th>Quantity</th>
              <th>Material</th>
              <th>Labour</th>
              <th>Total</th>
            </tr>
          </thead>
          {estimate.materials.map((group) => (
            <tbody key={group.material}>
              <tr className="material">
                <th colSpan={2}>
                  {MATERIALS[group.material].label} <small>rates in ₹ per {group.rate.unit}</small>
                </th>
                <td>
                  {group.quantity} {group.rate.unit}
                  {group.packs && <small>{group.packs} {group.rate.pack}</small>}
                </td>
                <td>{rateInput(group, "material")}</td>
                <td>{rateInput(group, "labour")}</td>
                <td>{rupees(group.total)}</td>
              </tr>
              {estimate.parts.filter((part) => part.material === group.material).map((part) => (
                <tr key={part.id}>
                  <td>
                    <i className="swatch" style={{ background: choices[part.id]?.color }} />
                    {label(part.id)} <small>{choices[part.id] && colorName(choices[part.id])}</small>
                  </td>
                  <td>{part.widthFt} × {part.heightFt} ft</td>
                  <td>{part.quantity} {group.rate.unit}</td>
                  <td>{rupees(part.materialCost)}</td>
                  <td>{rupees(part.labourCost)}</td>
                  <td>{rupees(part.total)}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="total">
        <span>Grand total</span> {rupees(estimate.grandTotal)}
      </p>
      <p className="hint">This is a rough estimate. Quantities leave out windows and doors and include wastage.</p>
      <button className="primary screen-only" onClick={() => window.print()}>Print or save as PDF</button>
    </section>
  );
}
