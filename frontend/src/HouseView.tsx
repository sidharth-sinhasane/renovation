import type { PointerEvent } from "react";
import type { PartEstimate } from "./api";
import type { House, Part } from "./house";
import type { Choice } from "./materials";
import { Patterns } from "./Patterns";

type Props = {
  photo: string;
  house: House;
  choices: Record<string, Choice>;
  selectedId?: string;
  size?: PartEstimate;
  onSelect: (id: string) => void;
  onChange: (part: Part) => void;
};

/** Shows the photo with the chosen materials on it. Parts can be clicked, and corners of the selected part dragged. */
export function HouseView({ photo, house, choices, selectedId, size, onSelect, onChange }: Props) {
  const { width, height } = house.image;
  const selected = house.parts.find((part) => part.id === selectedId);

  function dragCorner(event: PointerEvent<SVGPathElement>, part: Part, index: number) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const corner: Part["points"][number] = [
      toPixels(event.clientX - box.left, box.width, width),
      toPixels(event.clientY - box.top, box.height, height),
    ];
    onChange({ ...part, points: part.points.map((point, i) => (i === index ? corner : point)) });
  }

  return (
    <>
      <svg className="house" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMinYMin">
        <defs>
          <Patterns scale={width / 1000} />
        </defs>
        <image href={photo} width={width} height={height} />

        {/* Parts come back to front. Each one redraws its bit of the photo, so it covers the colour of parts behind it. */}
        {house.parts.map((part) => {
          const points = part.points.join(" ");
          const clipPath = `polygon(${part.points.map(([x, y]) => `${x}px ${y}px`)})`;
          const choice = choices[part.id];
          const isRailing = part.type === "railing";
          return (
            <g key={part.id} onClick={() => onSelect(part.id)}>
              {!isRailing && <image href={photo} width={width} height={height} style={{ clipPath }} className={choice && "base"} />}
              {choice && <polygon points={points} fill={choice.color} className={isRailing ? "railing" : "color"} />}
              {choice && <polygon points={points} fill={`url(#${choice.material})`} />}
              <polygon points={points} className="outline">
                <title>{part.label}</title>
              </polygon>
            </g>
          );
        })}
        {selected && <polygon points={selected.points.join(" ")} className="selected" />}
        {selected?.points.map(([x, y], index) => (
          <path
            key={index}
            d={`M${x} ${y}h0.01`}
            className="corner"
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => dragCorner(e, selected, index)}
          />
        ))}
      </svg>
      {selected && size && <Dimensions part={selected} size={size} image={house.image} />}
    </>
  );
}

/** The width and height of the selected part, written along its edges like on a building plan. */
function Dimensions({ part, size, image }: { part: Part; size: PartEstimate; image: House["image"] }) {
  const xs = part.points.map(([x]) => (x / image.width) * 100);
  const ys = part.points.map(([, y]) => (y / image.height) * 100);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  return (
    <>
      <span className="dimension" style={{ left: `${(left + Math.max(...xs)) / 2}%`, top: `${top}%` }}>{size.widthFt} ft</span>
      <span className="dimension" style={{ left: `${left}%`, top: `${(top + Math.max(...ys)) / 2}%` }}>{size.heightFt} ft</span>
    </>
  );
}

/** Turns a position on screen into photo pixels, kept inside the photo. */
const toPixels = (position: number, screenSize: number, photoSize: number) =>
  Math.round(Math.min(Math.max(position / screenSize, 0), 1) * photoSize);
