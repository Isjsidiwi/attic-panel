'use strict';

// Local entry point. Vercel uses api/index.js directly (see vercel.json);
// this file only exists so `npm run dev` can listen on a port.

const app = require('./api/index');

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`panel jalan di http://localhost:${port}/admin`));
