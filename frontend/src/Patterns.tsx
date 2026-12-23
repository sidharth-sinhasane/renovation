/** Surface lines drawn over the colour. Each id is a material name. Materials without lines are left out. */
export function Patterns({ scale }: { scale: number }) {
  const shared = { patternUnits: "userSpaceOnUse", patternTransform: `scale(${scale})`, stroke: "#000", strokeOpacity: 0.3, fill: "none" } as const;
  return (
    <>
      <pattern id="tiles" width="32" height="32" {...shared}>
        <path d="M0 0H32M0 0V32" />
      </pattern>
      <pattern id="stone-cladding" width="60" height="32" {...shared}>
        <path d="M0 0H60M0 10H60M0 22H60M14 0V10M42 0V10M28 10V22M56 10V22M8 22V32M36 22V32" />
      </pattern>
      <pattern id="panels" width="14" height="14" {...shared}>
        <path d="M0 0V14" />
      </pattern>
      <pattern id="texture" width="9" height="9" {...shared} strokeOpacity={0.12}>
        <path d="M1 2l2 1M6 1l1 2M4 6l2 -1M8 7l-1 1" />
      </pattern>
      <pattern id="metal-railing" width="8" height="8" {...shared} strokeOpacity={0.6}>
        <path d="M4 0V8" />
      </pattern>
    </>
  );
}
