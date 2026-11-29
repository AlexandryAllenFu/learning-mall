class SpeakingCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = new Float32Array(2048);
    this.length = 0;
    this.active = true;
    this.port.onmessage = ({data}) => {
      if (data !== 'flush') return;
      this.active = false;
      if (this.length) this.send(this.samples.slice(0, this.length));
      this.port.postMessage({flushed:true});
    };
  }
  send(samples) { this.port.postMessage({samples}, [samples.buffer]); }
  process(inputs) {
    if (!this.active) return false;
    const channel = inputs[0]?.[0];
    if (channel) for (const sample of channel) {
      this.samples[this.length++] = sample;
      if (this.length === this.samples.length) {
        this.send(this.samples);
        this.samples = new Float32Array(2048);
        this.length = 0;
      }
    }
    return true;
  }
}
registerProcessor('speaking-capture', SpeakingCapture);
