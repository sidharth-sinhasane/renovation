import { useEffect, useState } from "react";
import { detectHouse, type Estimate, estimateCost, type RateEdits } from "./api";
import { CostTable } from "./CostTable";
import type { House } from "./house";
import { HouseView } from "./HouseView";
import { MaterialPanel } from "./MaterialPanel";
import type { Choice, Material } from "./materials";

export function App() {
  const [photo, setPhoto] = useState<string>();
  const [house, setHouse] = useState<House>();
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [rates, setRates] = useState<RateEdits>({});
  const [estimate, setEstimate] = useState<Estimate>();
  const [selectedId, setSelectedId] = useState<string>();
  const [error, setError] = useState<string>();
  const loading = photo && !house;

  useEffect(() => {
    if (!house) return;
    let latest = true; // ignores a reply that arrives after a newer change
    estimateCost(house, choices, rates)
      .then((estimate) => latest && (setEstimate(estimate), setError(undefined)))
      .catch((error) => latest && setError(error.message));
    return () => {
      latest = false;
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
          <HouseView photo={photo} house={house} choices={choices} selectedId={selectedId} onSelect={setSelectedId} />
          <MaterialPanel
            house={house}
            selectedId={selectedId}
            choice={selectedId ? choices[selectedId] : undefined}
            size={estimate?.parts.find((part) => part.id === selectedId)}
            onSelect={setSelectedId}
            onChoose={choose}
          />
        </div>
      )}
      {house && estimate && <CostTable house={house} estimate={estimate} onRateChange={changeRate} />}
    </main>
  );
}
