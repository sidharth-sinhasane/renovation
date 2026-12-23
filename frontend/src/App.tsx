import { useEffect, useState } from "react";
import { detectHouse, type Estimate, estimateCost, type RateEdits } from "./api";
import { CostTable } from "./CostTable";
import type { House, Part } from "./house";
import { HouseView } from "./HouseView";
import { MaterialPanel } from "./MaterialPanel";
import type { Choice, Material } from "./materials";
import { PartEditor } from "./PartEditor";

export function App() {
  const [photo, setPhoto] = useState<string>();
  const [house, setHouse] = useState<House>();
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [rates, setRates] = useState<RateEdits>({});
  const [estimate, setEstimate] = useState<Estimate>();
  const [selectedId, setSelectedId] = useState<string>();
  const [error, setError] = useState<string>();
  const loading = photo && !house;
  const selected = house?.parts.find((part) => part.id === selectedId);
  const size = estimate?.parts.find((part) => part.id === selectedId);

  useEffect(() => {
    if (!house) return;
    let latest = true; // ignores a reply that arrives after a newer change
    const timer = setTimeout(() => {
      estimateCost(house, choices, rates)
        .then((estimate) => latest && (setEstimate(estimate), setError(undefined)))
        .catch((error) => latest && setError(error.message));
    }, 100); // waits for a pause while a corner is dragged
    return () => {
      latest = false;
      clearTimeout(timer);
    };
  }, [house, choices, rates]);

  async function upload(file: File) {
    setPhoto(URL.createObjectURL(file));
    setHouse(undefined);
    setChoices({});
    setEstimate(undefined);
    setSelectedId(undefined);
    setError(undefined);
    try {
      setHouse(await detectHouse(file));
    } catch (error) {
      setPhoto(undefined);
      setError((error as Error).message);
    }
  }

  function choose(choice?: Choice) {
    const { [selectedId!]: _, ...others } = choices;
    setChoices(choice ? { ...others, [selectedId!]: choice } : others);
  }

  function changePart(part: Part) {
    if (part.type !== selected!.type) choose(undefined); // the old material may not suit the new type
    setHouse({ ...house!, parts: house!.parts.map((p) => (p.id === part.id ? part : p)) });
  }

  function addPart() {
    const { width, height } = house!.image;
    const [left, right, top, bottom] = [width * 0.4, width * 0.6, height * 0.4, height * 0.6].map(Math.round);
    const part: Part = {
      id: crypto.randomUUID(),
      type: "wall",
      label: "New part",
      parent: null,
      points: [[left, top], [right, top], [right, bottom], [left, bottom]],
    };
    setHouse({ ...house!, parts: [...house!.parts, part] });
    setSelectedId(part.id);
  }

  function removePart(part: Part) {
    setHouse({ ...house!, parts: house!.parts.filter((p) => p !== part) });
    setSelectedId(undefined);
  }

  function sendToBack(part: Part) {
    setHouse({ ...house!, parts: [part, ...house!.parts.filter((p) => p !== part)] });
  }

  function changeRate(material: Material, rate: { material?: number; labour?: number }) {
    setRates({ ...rates, [material]: { ...rates[material], ...rate } });
  }

  return (
    <main>
      <header>
        <h1>House exterior planner</h1>
        {!loading && (
          <label className="upload">
            {photo ? "Change photo" : "Upload photo"}
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
        )}
      </header>

      {error && <p role="alert">{error}</p>}
      {!photo && (
        <p className="empty">Upload a photo of your house. Stand straight in front of it and fit the whole building in.</p>
      )}
      {loading && (
        <>
          <img className="house" src={photo} alt="Your house" />
          <p role="status">Finding walls, windows and doors. This takes about 30 seconds.</p>
        </>
      )}
      {photo && house && (
        <div className="design">
          <HouseView
            photo={photo}
            house={house}
            choices={choices}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onChange={changePart}
          />
          <aside>
            <MaterialPanel
              house={house}
              selectedId={selectedId}
              choice={selectedId ? choices[selectedId] : undefined}
              size={size}
              onSelect={setSelectedId}
              onChoose={choose}
            />
            {selected && (
              <PartEditor
                key={selected.id}
                house={house}
                part={selected}
                heightFt={size?.heightFt}
                onChange={changePart}
                onMeasure={(heightFt) => setHouse({ ...house, scale: { partId: selected.id, heightFt } })}
                onSendToBack={() => sendToBack(selected)}
                onDelete={() => removePart(selected)}
              />
            )}
            <button onClick={addPart}>Add a missing part</button>
          </aside>
        </div>
      )}
      {house && estimate && <CostTable house={house} estimate={estimate} onRateChange={changeRate} />}
    </main>
  );
}
