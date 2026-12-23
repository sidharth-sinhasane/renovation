import type { Estimate } from "./api";
import type { House } from "./house";
import { type Material, MATERIALS } from "./materials";

type Props = {
  house: House;
  estimate: Estimate;
  onRateChange: (material: Material, rate: { material?: number; labour?: number }) => void;
};

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** Costs of the chosen materials, grouped by material. Rates can be edited. */
export function CostTable({ house, estimate, onRateChange }: Props) {
  const costed = estimate.parts.filter((part) => part.material);
  const materials = [...new Set(costed.map((part) => part.material!))];
  const label = (id: string) => house.parts.find((part) => part.id === id)?.label;

  if (materials.length === 0) return <p className="hint">Pick a material to see its cost.</p>;

  return (
    <section className="cost">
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
          {materials.map((material) => {
            const parts = costed.filter((part) => part.material === material);
            const rate = parts[0].rate!;
            const rateInput = (kind: "material" | "labour") => (
              <input
                type="number"
                min="0"
                step="any"
                aria-label={`${MATERIALS[material].label} ${kind} rate`}
                defaultValue={rate[kind]}
                onChange={(e) => e.target.value && e.target.validity.valid && onRateChange(material, { [kind]: Number(e.target.value) })}
              />
            );
            return (
              <tbody key={material}>
                <tr className="material">
                  <th colSpan={3}>
                    {MATERIALS[material].label} <small>rates in ₹ per {rate.unit}</small>
                  </th>
                  <td>{rateInput("material")}</td>
                  <td>{rateInput("labour")}</td>
                  <td>{rupees(parts.reduce((sum, part) => sum + part.total, 0))}</td>
                </tr>
                {parts.map((part) => (
                  <tr key={part.id}>
                    <td>{label(part.id)}</td>
                    <td>{part.widthFt} × {part.heightFt} ft</td>
                    <td>{part.quantity} {rate.unit}</td>
                    <td>{rupees(part.materialCost)}</td>
                    <td>{rupees(part.labourCost)}</td>
                    <td>{rupees(part.total)}</td>
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
      <p className="total">
        <span>Grand total</span> {rupees(estimate.grandTotal)}
      </p>
      <p className="hint">
        This is a rough estimate. Quantities leave out windows and doors and include wastage. Sizes assume the{" "}
        {label(house.scale.partId)?.toLowerCase()} is {house.scale.heightFt} ft tall.
      </p>
    </section>
  );
}
