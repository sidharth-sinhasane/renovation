# House renovation

- `app`: backend, in Python
- `frontend`: web app, in TypeScript (not started)

## Run the backend

Create a file named `.env` in this folder with your OpenAI key:

```
OPENAI_API_KEY=sk-...
```

Then:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r app/requirements.txt
uvicorn app.main:app --reload --env-file .env
```

Open http://localhost:8000/docs to try the APIs.

## APIs

| API | Takes | Returns |
|---|---|---|
| `POST /detect` | `photo` file | The house as JSON |
