# House renovation

- `app`: backend, in Python
- `frontend`: web app, in React and TypeScript

## Run the backend

Create a file named `.env` in this folder with your OpenAI key:

```
OPENAI_API_KEY=sk-...
```

Then:

```bash
uv run uvicorn app.main:app --reload --env-file .env
```

Open http://localhost:8000/docs to try the APIs.

## Run the frontend

Keep the backend running. In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## APIs

| API | Takes | Returns |
|---|---|---|
| `POST /detect` | `photo` file | The house as JSON |
| `POST /estimate` | The house, and a material for each part | Size, quantity and cost of each part |

Material and labour rates are in `app/rates.py`.

## Architecture

![Architecture diagram](docs/architecture.svg)

AI is used once, to find the parts of the house. Sizes and costs are plain maths. Dashed boxes are definitions that the other files share.

## What happens, step by step

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Server
    participant OpenAI
    User->>Browser: Upload a photo
    Browser->>Server: POST /detect with the photo
    Server->>OpenAI: Photo and prompt
    OpenAI-->>Server: Parts, corners and one known height
    Server-->>Browser: House JSON
    loop Every change
        User->>Browser: Pick a material, fix a part or edit a rate
        Browser->>Server: POST /estimate with the house, choices and rates
        Server-->>Browser: Sizes, quantities and costs
    end
    User->>Browser: Print or save as PDF
```

## How the cost is worked out

This example paints the ground floor wall of a test house.

```mermaid
flowchart TD
    A["<b>Scale</b><br/>The door is 7 ft tall and 165 pixels high<br/>7 / 165 = 0.0424 ft per pixel"]
    B["<b>Wall size</b><br/>638 x 347 pixels = 27.1 x 14.7 ft<br/>398.45 sq ft"]
    C["<b>Take out the window and door</b><br/>398.45 - 83.52 = 314.9 sq ft"]
    D["<b>Paint to buy, with 10% wastage</b><br/>314.9 x 1.10 = 346.4 sq ft"]
    E["<b>Material</b><br/>346.4 x ₹18 = ₹6,236"]
    F["<b>Labour, without wastage</b><br/>314.9 x ₹12 = ₹3,779"]
    G["<b>Total: ₹10,015</b>"]
    A --> B --> C --> D --> E --> G
    C --> F --> G
```

The app rounds only at the end, so working it out by hand can differ by a rupee. Railings are priced by length instead of area.
