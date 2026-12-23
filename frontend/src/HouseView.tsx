import type { House } from "./house";

/** Shows the photo, with the detected parts drawn over it. */
export function HouseView({ photo, house }: { photo: string; house?: House }) {
  return (
    <div className="house">
      <img src={photo} alt="Your house" />
      {house && (
        <svg viewBox={`0 0 ${house.image.width} ${house.image.height}`}>
          {house.parts.map((part) => (
            <polygon key={part.id} points={part.points.join(" ")}>
              <title>{part.label}</title>
            </polygon>
          ))}
        </svg>
      )}
    </div>
  );
}
