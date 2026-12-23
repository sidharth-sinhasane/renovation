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
