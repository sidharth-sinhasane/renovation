# House exterior planner

Upload a photo of a house and get back an editable drawing with real sizes.

## Run it

1. Copy `.env.example` to `.env.local` and add your OpenAI key.
2. Run `npm install`, then `npm run dev`.
3. Open http://localhost:3000.

`npm test` checks the size calculations.

To get the JSON for a photo without the app:

```bash
npm run --silent detect -- path/to/house.jpg > house.json
```

In code, it is one function:

```ts
const house = await detectHouse(await readFile("house.jpg"));
```

It throws a `PhotoError` with a friendly message when the photo cannot be used.

## How it works

The house is one JSON object, defined in `src/lib/house.ts`:

```json
{
  "image": { "width": 1600, "height": 1200 },
  "scale": { "partId": "door-1", "heightFt": 7 },
  "parts": [
    { "id": "wall-1", "type": "wall", "label": "Front wall", "parent": null,
      "points": [[200, 660], [1400, 660], [1400, 1100], [200, 1100]] },
    { "id": "door-1", "type": "door", "label": "Front door", "parent": "wall-1",
      "points": [[700, 820], [820, 820], [820, 1100], [700, 1100]] }
  ]
}
```

| File | Job |
|---|---|
| `src/lib/house.ts` | The JSON format |
| `src/lib/detect.ts` | Photo to JSON, using a vision model |
| `src/lib/measure.ts` | Pixels to feet and square feet |
| `src/components/HouseCanvas.tsx` | JSON to drawing, with draggable corners |
| `src/components/PartPanel.tsx` | Edits one part |

The model only marks corners. Sizes come from plain code: one part has a known height (a door is assumed
to be 7 ft), which gives feet per pixel. Entering a measured height for any part replaces that assumption.
A wall's net area leaves out the windows and doors set into it.

## Limitations

- Sizes assume a straight-on photo. On an angled photo the drawing still follows the house, but sizes are off.
- Parts nearer the camera than the reference part, such as a compound wall, measure too large.
- A wall hidden behind something may be traced only where it is visible.
- Projects are not saved yet.
