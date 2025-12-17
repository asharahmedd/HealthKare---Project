import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { suggestionRouter } from './routes';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', suggestionRouter);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});