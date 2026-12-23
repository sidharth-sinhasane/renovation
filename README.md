# House detection

`detectHouse(imagePath)` takes a photo of a house and returns it as JSON.

Copy `.env.example` to `.env`, add your OpenAI key, then:

```bash
npm install
node --env-file=.env -e 'import("./detectHouse.ts").then(async (m) => console.log(JSON.stringify(await m.detectHouse("house.jpg"), null, 2)))'
```
