"use client";

import { useEffect, useRef, useState } from "react";
import { Circle, Image as KonvaImage, Layer, Line, Stage } from "react-konva";
import { PART_COLORS } from "@/lib/colors";
import type { House, Part } from "@/lib/house";
import type { Photo } from "@/lib/photo";

type Props = {
  photo: Photo;
  house: House;
  showPhoto: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (part: Part) => void;
};

/** Draws the house from its JSON. Corners of the selected part can be dragged. */
export default function HouseCanvas({ photo, house, showPhoto, selectedId, onSelect, onChange }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  const image = useImage(photo.image);
  const selected = house.parts.find((part) => part.id === selectedId);
  const zoom = boxWidth / photo.width;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  function moveCorner(part: Part, index: number, x: number, y: number) {
    const corner = [clamp(x, photo.width), clamp(y, photo.height)];
    onChange({ ...part, points: part.points.map((point, i) => (i === index ? corner : point)) });
  }

  return (
    <div ref={box} className="canvas" style={{ aspectRatio: photo.width / photo.height }}>
      <Stage width={boxWidth} height={photo.height * zoom} scaleX={zoom} scaleY={zoom}>
        <Layer>
          <KonvaImage image={image} width={photo.width} height={photo.height} opacity={showPhoto ? 1 : 0} onClick={() => onSelect(null)} />
          {house.parts.map((part) => (
            <Line
              key={part.id}
              points={part.points.flat()}
              closed
              fill={PART_COLORS[part.type] + opacityOf(part, showPhoto)}
              stroke={part.id === selectedId ? "#d9480f" : showPhoto ? "#ffffff" : "#40352b"}
              strokeWidth={(part.id === selectedId ? 3 : 1.5) / zoom}
              onClick={() => onSelect(part.id)}
              onTap={() => onSelect(part.id)}
            />
          ))}
          {selected?.points.map(([x, y], index) => (
            <Circle
              key={index}
              x={x}
              y={y}
              radius={7 / zoom}
              fill="#ffffff"
              stroke="#d9480f"
              strokeWidth={2.5 / zoom}
              hitStrokeWidth={16 / zoom}
              draggable
              onDragMove={(event) => moveCorner(selected, index, event.target.x(), event.target.y())}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}

/** Two hex digits of opacity. Railings stay see-through so the wall behind them is visible. */
function opacityOf(part: Part, showPhoto: boolean) {
  if (showPhoto) return "66";
  return part.type === "railing" ? "80" : "ff";
}

const clamp = (value: number, max: number) => Math.round(Math.min(Math.max(value, 0), max));

function useImage(src: string) {
  const [image, setImage] = useState<HTMLImageElement>();
  useEffect(() => {
    const element = new Image();
    element.onload = () => setImage(element);
    element.src = src;
  }, [src]);
  return image;
}
