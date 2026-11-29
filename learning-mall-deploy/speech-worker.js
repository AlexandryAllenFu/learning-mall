let model;
const revision = '95bf40a508535962c6483ead40270b2e32267508';
const weights = new Map([
  ['encoder_model_quantized.onnx', 23200856],
  ['decoder_model_merged_quantized.onnx', 53707027]
]);
const total = Array.from(weights.values()).reduce((sum, size) => sum + size, 0);

async function loadModel() {
  if (model) return;
  self.postMessage({ phase: 'download', loaded: 0, total });
  const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js');
  env.allowLocalModels = false;
  env.backends.onnx.wasm.numThreads = 1;
  const loadedFiles = new Map();
  model = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base.en', {
    revision, device: 'wasm', dtype: 'q8',
    progress_callback: event => {
      const name = event.file?.split('/').at(-1);
      if (!weights.has(name) || !['progress','done'].includes(event.status)) return;
      const size = weights.get(name);
      if (event.status === 'progress' && !Number.isFinite(event.loaded)) return;
      const loaded = event.status === 'done' ? size : Math.min(size, event.loaded);
      loadedFiles.set(name, Math.max(loaded, loadedFiles.get(name) || 0));
      self.postMessage({ phase: 'download', loaded: Array.from(loadedFiles.values()).reduce((sum, bytes) => sum + bytes, 0), total });
    }
  });
}

self.onmessage = async ({ data: { samples } }) => {
  try {
    await loadModel();
    self.postMessage({ phase: 'ready' });
    if (!samples) return;
    self.postMessage({ phase: 'decode' });
    const result = await model(samples, { chunk_length_s: 25, stride_length_s: 4, return_timestamps: false });
    self.postMessage({ phase: 'done', text: result.text });
  } catch {
    model = null;
    self.postMessage({ phase: 'error' });
  }
};
