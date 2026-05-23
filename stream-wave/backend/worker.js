const Queue = require('bull');
const fs = require('fs');
const path = require('path');
const { pipeline } = require('./processors');

const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const videoQueue = new Queue('video-processing', REDIS_URL);

function writeMeta(metaDir, jobId, updater) {
  const file = path.join(metaDir, `${jobId}.json`);
  const current = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const next = updater(current);
  fs.writeFileSync(file, JSON.stringify(next, null, 2));
}

videoQueue.process(async (job) => {
  const { jobId, inputPath, outputDir, metaDir } = job.data;

  try {
    writeMeta(metaDir, jobId, (meta) => ({ ...meta, status: 'processing' }));

    const ctx = { jobId, inputPath, outputDir, metaDir, workingDir: path.join(outputDir, jobId) };
    fs.mkdirSync(ctx.workingDir, { recursive: true });

    for (let i = 0; i < pipeline.length; i += 1) {
      const step = pipeline[i];
      writeMeta(metaDir, jobId, (meta) => ({
        ...meta,
        currentStep: i + 1,
        progress: Math.round(((i + 1) / pipeline.length) * 100),
        steps: [...meta.steps, { name: step.name, status: 'running', at: new Date().toISOString() }],
      }));
      await step.run(ctx);
      writeMeta(metaDir, jobId, (meta) => {
        const steps = [...meta.steps];
        steps[steps.length - 1] = { ...steps[steps.length - 1], status: 'done' };
        return { ...meta, steps };
      });
    }

    writeMeta(metaDir, jobId, (meta) => ({
      ...meta,
      status: 'completed',
      outputPath: path.join(ctx.workingDir, 'final.mp4'),
      progress: 100,
    }));

    setTimeout(() => {
      if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
    }, 60_000);
  } catch (error) {
    writeMeta(metaDir, jobId, (meta) => ({ ...meta, status: 'failed', error: error.message }));
    throw error;
  }
});

console.log('Worker started');
