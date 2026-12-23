import type { House } from "./house";
import type { Choice } from "./materials";
import { Patterns } from "./Patterns";

type Props = {
  photo: string;
  house: House;
  choices: Record<string, Choice>;
  selectedId?: string;
  onSelect: (id: string) => void;
};

/** Shows the photo with the chosen materials on it. Parts can be clicked. */
export function HouseView({ photo, house, choices, selectedId, onSelect }: Props) {
  const { width, height } = house.image;
  const selected = house.parts.find((part) => part.id === selectedId);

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
    </svg>
  );
}
