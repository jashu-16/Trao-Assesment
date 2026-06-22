// Local development server only — never used on Vercel
import 'dotenv/config';
import app from './src/app';

const PORT = process.env.PORT || 4321;

app.listen(PORT, () => {
  console.log(`🚀 Dev server running on http://localhost:${PORT}`);
});
