// Only for running on your own computer (npm run dev). Vercel does NOT use this file, it uses api/index.js
import app from './app.js';
import { connectDB } from './db.js';

connectDB()
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('A4 Internet API running on port ' + (process.env.PORT || 5000))))
  .catch((e) => { console.error('Startup failed:', e.message); process.exit(1); });
const cors = require("cors");

app.use(cors({
    origin: "https://aruninternet-57uk.vercel.app",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.options("*", cors());