"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { PartPanel } from "@/components/PartPanel";
import { PART_COLORS } from "@/lib/colors";
import type { House, Part } from "@/lib/house";
import { type Photo, readPhoto } from "@/lib/photo";

const HouseCanvas = dynamic(() => import("@/components/HouseCanvas"), { ssr: false });

export default function Home() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [house, setHouse] = useState<House | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showPhoto, setShowPhoto] = useState(true);
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function upload(file: File) {
    setLoading(true);
    setProblem(null);
    setHouse(null);
    setSelectedId(null);
    try {
      const photo = await readPhoto(file);
      setPhoto(photo);
      const response = await fetch("/api/detect", { method: "POST", body: await (await fetch(photo.image)).blob() });
      const result = await response.json();
      if (response.ok) setHouse(result.house);
      else setProblem(result.problem);
    } catch {
      setProblem("That photo could not be read. Try a JPG or PNG.");
    } finally {
      setLoading(false);
    }
  }

  function changePart(changed: Part) {
    setHouse((house) => house && { ...house, parts: house.parts.map((p) => (p.id === changed.id ? changed : p)) });
  }

  function addPart() {
    if (!house || !photo) return;
    const [x, y] = [Math.round(photo.width / 2), Math.round(photo.height / 2)];
    const points = [[x - 80, y - 80], [x + 80, y - 80], [x + 80, y + 80], [x - 80, y + 80]];
    const part: Part = { id: crypto.randomUUID(), type: "window", label: "New part", parent: null, points };
    setHouse({ ...house, parts: [...house.parts, part] });
    setSelectedId(part.id);
  }

  function deletePart(id: string) {
    if (!house) return;
    const parts = house.parts.filter((p) => p.id !== id).map((p) => (p.parent === id ? { ...p, parent: null } : p));
    setHouse({ ...house, parts });
    setSelectedId(null);
  }

  const selected = house?.parts.find((part) => part.id === selectedId);

  return (
    <main>
      <header>
        <h1>House exterior planner</h1>
        <label className="upload">
          {photo ? "Change photo" : "Upload photo"}
          <input
            type="file"
            accept="image/*"
            disabled={loading}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </label>
      </header>

      {problem && <p role="alert">{problem}</p>}
      {!photo && <p className="empty">Upload a front photo of the house. Stand straight in front of it and fit the whole building in.</p>}
      {photo && !house && (
        <figure>
          <img src={photo.image} alt="Uploaded house" />
          {loading && <figcaption>Finding walls, windows and doors. This takes about 30 seconds.</figcaption>}
        </figure>
      )}

      {photo && house && (
        <div className="editor">
          <div>
            <HouseCanvas
              photo={photo}
              house={house}
              showPhoto={showPhoto}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChange={changePart}
            />
            <div className="toolbar">
              <button onClick={() => setShowPhoto(!showPhoto)}>{showPhoto ? "Show drawing" : "Show photo"}</button>
              <button onClick={addPart}>Add part</button>
            </div>
            <details>
              <summary>House JSON</summary>
              <pre>{JSON.stringify(house, null, 2)}</pre>
            </details>
          </div>
          <aside>
            {selected ? (
              <PartPanel
                house={house}
                part={selected}
                onChange={changePart}
                onDelete={() => deletePart(selected.id)}
                onSetHeight={(heightFt) => setHouse({ ...house, scale: { partId: selected.id, heightFt } })}
              />
            ) : (
              <p className="hint">Select a part to rename, resize or measure it.</p>
            )}
            <ul>
              {house.parts.map((part) => (
                <li key={part.id}>
                  <button aria-pressed={part.id === selectedId} onClick={() => setSelectedId(part.id)}>
                    <i style={{ background: PART_COLORS[part.type] }} />
                    {part.label}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </main>
  );
}
