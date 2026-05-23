const upload = require('./upload');
const transcribe = require('./transcribe');
const translate = require('./translate');
const voice = require('./voice');
const mix = require('./mix');
const subtitles = require('./subtitles');
const burn = require('./burn');

const wait = (name) => ({
  name,
  run: async () => new Promise((resolve) => setTimeout(resolve, 500)),
});

const pipeline = [
  upload,
  transcribe,
  translate,
  voice,
  mix,
  subtitles,
  wait('quality-check'),
  wait('packaging'),
  burn,
];

module.exports = { pipeline };
