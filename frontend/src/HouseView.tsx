import type { PointerEvent } from "react";
import type { House, Part } from "./house";
import type { Choice } from "./materials";
import { Patterns } from "./Patterns";

type Props = {
  photo: string;
  house: House;
  choices: Record<string, Choice>;
  selectedId?: string;
  onSelect: (id: string) => void;
  onChange: (part: Part) => void;
};

/** Shows the photo with the chosen materials on it. Parts can be clicked, and corners of the selected part dragged. */
export function HouseView({ photo, house, choices, selectedId, onSelect, onChange }: Props) {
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
    <svg className="house" viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <pattern id="photo" patternUnits="userSpaceOnUse" width={width} height={height}>
          <image href={photo} width={width} height={height} />
        </pattern>
        <Patterns scale={width / 1000} />
      </defs>
      <image href={photo} width={width} height={height} />

      {/* Parts come back to front. Each one redraws its bit of the photo, so it covers the colour of parts behind it. */}
      {house.parts.map((part) => {
        const points = part.points.join(" ");
        const choice = choices[part.id];
        const isRailing = part.type === "railing";
        return (
          <g key={part.id} onClick={() => onSelect(part.id)}>
            {!isRailing && <polygon points={points} fill="url(#photo)" className={choice && "base"} />}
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
  );
}

/** Turns a position on screen into photo pixels, kept inside the photo. */
const toPixels = (position: number, screenSize: number, photoSize: number) =>
  Math.round(Math.min(Math.max(position / screenSize, 0), 1) * photoSize);
