# House detection

`detectHouse(imagePath)` takes a photo of a house and returns it as JSON.

Needs Node 22.18 or newer. Create a file named `.env` with your OpenAI key:

```
OPENAI_API_KEY=sk-...
```

Then:

```bash
npm install
node --env-file=.env -e "import('./detectHouse.ts').then(m => m.detectHouse('house.jpg')).then(h => console.log(JSON.stringify(h, null, 2)))"
```
