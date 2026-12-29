# House renovation

Upload a photo of a house, try new materials on it, and see the quantities and the cost.

1. Sign up and upload a photo. The walls, windows, doors and other parts are found for you.
2. Click a part and pick a material and a colour. Fix a part if it was found wrongly.
3. Compare with the original, change the rates, and save the report as a PDF.
4. Every change is saved. Reopen a project later, or copy it to try another design.

## Architecture

![Architecture](docs/architecture.svg)

One container on AWS Lambda serves the pages and the API. AI is used once per photo, to find the parts of the house. Sizes and costs are plain maths.

- `app`: backend, in Python
- `frontend`: web app, in React and TypeScript
- `tests`: backend tests

## Run it

You need [uv](https://docs.astral.sh/uv/), Node.js, an OpenAI key, and a [Neon](https://neon.com) project with object storage and a private bucket. Create a file named `.env` in this folder:

```
OPENAI_API_KEY=sk-...
DATABASE_URL=postgresql://...
STORAGE_ENDPOINT=https://...
STORAGE_REGION=ap-southeast-1
STORAGE_KEY_ID=...
STORAGE_SECRET_KEY=...
STORAGE_BUCKET=photos
PHOTO_ACCOUNTS=you@example.com,demo@example.com
```

Reading a photo uses paid AI, so only the accounts in `PHOTO_ACCOUNTS` can add photos. Sign up with those emails right after the first start, before anyone else can.

Start the backend. It creates its tables by itself, and http://localhost:8000/docs lists the APIs.

```bash
uv run uvicorn app.main:app --reload --env-file .env
```

In a second terminal, start the frontend and open http://localhost:5173.

```bash
cd frontend
npm install
npm run dev
```

## Test it

The tests need Docker, for a throwaway database. They do not touch your own.

```bash
docker run -d --rm --name test-db -p 5433:5432 -e POSTGRES_PASSWORD=test postgres:16-alpine
uv run pytest
docker stop test-db
```

## Deploy it

You need Docker and the AWS CLI, logged in. This builds the container and puts it on AWS Lambda with the settings from `.env`. Run it again after every change.

```bash
./deploy.sh
```

## APIs

| API | Does |
|---|---|
| `POST /api/signup`, `/api/login`, `/api/logout` | Accounts |
| `GET /api/me` | The logged-in user |
| `GET /api/projects` | Lists the user's projects |
| `POST /api/projects` | Takes a photo, finds the parts of the house and saves a new project |
| `GET /api/projects/{id}` | Opens a project |
| `PUT /api/projects/{id}` | Saves a project and returns its new sizes and costs |
| `POST /api/projects/{id}/copy` | Copies a project |
| `DELETE /api/projects/{id}` | Deletes a project and its photo |

## How the estimate works

1. One part has a known height, usually a door of 7 ft. If it is 140 pixels high in the photo, 1 pixel is 0.05 ft.
2. That turns every part from pixels into feet. If the user types the real size of a part, that is used instead.
3. The area of a wall leaves out its windows and doors.
4. Wastage is added, 10% for paint. Railings are counted in feet, everything else in square feet.
5. Material cost is the quantity with wastage times the material rate. Labour cost is the area without wastage times the labour rate.

The default rates are samples and are in `app/rates.py`. Users can change them in each project.

A small example: one wall, one door, and the wall gets painted. Some fields are left out to keep it short. The wall is 20 x 10 ft, or 172 sq ft without the door.

![JSON example](docs/json.svg)

## Limitations

- Sizes are approximate. They are best for a photo taken straight from the front. For walls at an angle and parts close to the camera, type the real size.
- Parts hidden behind trees or cars are guessed.
- Where two walls overlap in the photo, both are counted in full.
- Materials are drawn over the photo, so strong stains and shadows still show through.
- There is no password reset yet.
- Only invited accounts can add photos, up to 50 a day each, to keep the AI cost under control.
