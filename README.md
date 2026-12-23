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

![Architecture](docs/architecture.svg)

AI is used once, to find the parts of the house. Sizes and costs are plain maths.

## The JSON that travels

A small example: one wall, one door, and the wall gets painted. Some fields are left out to keep it short.

![JSON example](docs/json.svg)

The door is 140 pixels high and 7 ft tall, so 1 pixel is 0.05 ft. That makes the wall 20 x 10 ft, or 172 sq ft without the door.
