import { useState } from "react";
import { detectHouse } from "./api";
import type { House } from "./house";
import { HouseView } from "./HouseView";

export function App() {
  const [photo, setPhoto] = useState<string>();
  const [house, setHouse] = useState<House>();
  const [error, setError] = useState<string>();
  const loading = photo && !house;

  async function upload(file: File) {
    setPhoto(URL.createObjectURL(file));
    setHouse(undefined);
    setError(undefined);
    try {
      setHouse(await detectHouse(file));
    } catch (error) {
      setPhoto(undefined);
      setError((error as Error).message);
    }
  }

  return (
    <main>
      <header>
        <h1>House exterior planner</h1>
        {!loading && (
          <label className="button">
            {photo ? "Change photo" : "Upload photo"}
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
        )}
      </header>

      {error && <p role="alert">{error}</p>}
      {photo ? (
        <HouseView photo={photo} house={house} />
      ) : (
        <p className="empty">Upload a photo of your house. Stand straight in front of it and fit the whole building in.</p>
      )}
      {loading && <p role="status">Finding walls, windows and doors. This takes about 30 seconds.</p>}
      {house && <p role="status">Found {house.parts.length} parts. Hover over one to see its name.</p>}
    </main>
  );
}
