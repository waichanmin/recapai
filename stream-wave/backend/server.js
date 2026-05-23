const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const Queue = require('bull');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';

const uploadDir = path.join(__dirname, 'tmp', 'uploads');
const outputDir = path.join(__dirname, 'tmp', 'outputs');
const metaDir = path.join(__dirname, 'tmp', 'jobs');
[uploadDir, outputDir, metaDir].forEach((d) => fs.mkdirSync(d, { recursive: true }));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

const videoQueue = new Queue('video-processing', REDIS_URL);

function readJobMeta(id) {
  const file = path.join(metaDir, `${id}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

app.post('/api/jobs', upload.single('video'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'video file is required' });

  const jobId = uuidv4();
  const jobMeta = {
    id: jobId,
    status: 'queued',
    currentStep: 0,
    totalSteps: 9,
    progress: 0,
    steps: [],
    inputPath: req.file.path,
    outputPath: null,
    error: null,
    createdAt: new Date().toISOString(),
  };

  fs.writeFileSync(path.join(metaDir, `${jobId}.json`), JSON.stringify(jobMeta, null, 2));

  await videoQueue.add(
    {
      jobId,
      inputPath: req.file.path,
      outputDir,
      metaDir,
    },
    { removeOnComplete: true, removeOnFail: true }
  );

  return res.status(202).json({ jobId });
});

app.get('/api/jobs/:id', async (req, res) => {
  const meta = readJobMeta(req.params.id);
  if (!meta) return res.status(404).json({ error: 'job not found' });
  return res.json(meta);
});

app.get('/api/jobs/:id/download', async (req, res) => {
  const meta = readJobMeta(req.params.id);
  if (!meta) return res.status(404).json({ error: 'job not found' });
  if (meta.status !== 'completed' || !meta.outputPath || !fs.existsSync(meta.outputPath)) {
    return res.status(409).json({ error: 'output not ready' });
  }
  return res.download(meta.outputPath);
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
