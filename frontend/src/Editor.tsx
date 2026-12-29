import { useState } from "react";
import type { Design, Draft, Project } from "./api";
import { CostTable } from "./CostTable";
import type { Part } from "./house";
import { HouseView } from "./HouseView";
import { MaterialPanel } from "./MaterialPanel";
import type { Choice, Material } from "./materials";
import { PartEditor } from "./PartEditor";
import { ScaleEditor } from "./ScaleEditor";
import { useAutosave } from "./useAutosave";

export function Editor({ project }: { project: Project }) {
  const [draft, setDraft] = useState<Draft>({ name: project.name, design: project.design });
  const { estimate, error, isSaved } = useAutosave(project, draft);
  const [selectedId, setSelectedId] = useState<string>();
  const [original, setOriginal] = useState(0); // percent of the original photo shown over the design

  const { house, choices, rates } = draft.design;
  const selected = house.parts.find((part) => part.id === selectedId);
  const size = estimate.parts.find((part) => part.id === selectedId);

  const change = (changes: Partial<Design>) => setDraft({ ...draft, design: { ...draft.design, ...changes } });
  const changeParts = (parts: Part[], changes?: Partial<Design>) => change({ house: { ...house, parts }, ...changes });

  function withChoice(id: string, choice?: Choice) {
    const { [id]: _, ...others } = choices;
    return choice ? { ...others, [id]: choice } : others;
  }

  function changePart(part: Part) {
    const typeChanged = part.type !== selected!.type; // the old material may not suit the new type
    changeParts(
      house.parts.map((p) => (p.id === part.id ? part : p)),
      typeChanged ? { choices: withChoice(part.id) } : {},
    );
  }

  function addPart() {
    const { width, height } = house.image;
    const [left, right, top, bottom] = [width * 0.4, width * 0.6, height * 0.4, height * 0.6].map(Math.round);
    const part: Part = {
      id: crypto.randomUUID(),
      type: "wall",
      label: "New part",
      parent: null,
      points: [[left, top], [right, top], [right, bottom], [left, bottom]],
    };
    changeParts([...house.parts, part]);
    setSelectedId(part.id);
  }

  function removePart(part: Part) {
    changeParts(house.parts.filter((p) => p !== part), { choices: withChoice(part.id) });
    setSelectedId(undefined);
  }

  function changeRate(material: Material, rate: { material?: number; labour?: number }) {
    change({ rates: { ...rates, [material]: { ...rates[material], ...rate } } });
  }

  return (
    <main>
      <header className="screen-only">
        <a href="#">← My projects</a>
        <input
          className="name"
          aria-label="Project name"
          placeholder="Untitled"
          maxLength={100}
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
        <span className="hint" role="status">{isSaved ? "Saved" : "Saving…"}</span>
      </header>
      <h1 className="print-only">{draft.name || "Untitled"}</h1>
      <p className="print-only">Renovation estimate, {new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}</p>

      {error && <p role="alert">{error}</p>}

      <div className="design">
        <div className="photos">
          <figure className="print-only">
            <figcaption>Before</figcaption>
            <img className="house" src={project.photo} alt="" />
          </figure>
          <figure>
            <figcaption className="print-only">After</figcaption>
            <HouseView
              photo={project.photo}
              house={house}
              choices={choices}
              selectedId={selectedId}
              size={size}
              onSelect={setSelectedId}
              onChange={changePart}
            />
            <img
              className="original screen-only"
              src={project.photo}
              alt="Your house now"
              style={{ clipPath: `inset(0 ${100 - original}% 0 0)` }}
            />
          </figure>
          <label className="compare screen-only">
            Slide to see the original
            <input type="range" value={original} onChange={(e) => setOriginal(Number(e.target.value))} />
          </label>
          <ScaleEditor house={house} estimate={estimate} onChange={(scale) => change({ house: { ...house, scale } })} />
        </div>

        <aside className="screen-only">
          <MaterialPanel
            house={house}
            selectedId={selectedId}
            choice={selectedId ? choices[selectedId] : undefined}
            size={size}
            onSelect={setSelectedId}
            onChoose={(choice) => change({ choices: withChoice(selectedId!, choice) })}
          />
          {selected && (
            <PartEditor
              key={selected.id}
              house={house}
              part={selected}
              size={size}
              onChange={changePart}
              onSendToBack={() => changeParts([selected, ...house.parts.filter((p) => p !== selected)])}
              onDelete={() => removePart(selected)}
            />
          )}
          <button onClick={addPart}>Add a missing part</button>
        </aside>
      </div>

      <CostTable house={house} choices={choices} estimate={estimate} onRateChange={changeRate} />
    </main>
  );
}
