let model;
const revision = '95bf40a508535962c6483ead40270b2e32267508';

self.onmessage = async ({ data: { samples } }) => {
  try {
    if (!model) {
      self.postMessage({ phase: 'download' });
      const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js');
      env.allowLocalModels = false;
      env.backends.onnx.wasm.numThreads = 1;
      model = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base.en', {
        revision, device: 'wasm', dtype: 'q8',
        progress_callback: progress => {
          if (progress.status === 'progress' && progress.total > 1000000) {
            self.postMessage({ phase: 'download', progress: Math.floor(progress.progress) });
          }
        }
      });
    }
    self.postMessage({ phase: 'decode' });
    const result = await model(samples, { chunk_length_s: 25, stride_length_s: 4, return_timestamps: false });
    self.postMessage({ phase: 'done', text: result.text });
  } catch {
    model = null;
    self.postMessage({ phase: 'error' });
  }
};
