export type Part = {
  id: string;
  type: "wall" | "pillar" | "parapet" | "balcony" | "roof_edge" | "gate" | "window" | "door" | "railing";
  label: string;
  parent: string | null;
  points: [number, number][];
  /** The real size, if the user typed it in. */
  widthFt?: number | null;
  heightFt?: number | null;
};

/** The house as data, with points in photo pixels. Same format as app/house.py. */
export type House = {
  image: { width: number; height: number };
  scale: { partId: string; heightFt: number };
  parts: Part[];
};
