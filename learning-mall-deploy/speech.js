'use strict';

function createSpeechTranscriber(reportText) {
  const sampleRate = 16000;
  const maxSeconds = 240;
  let phase = 'idle', status = '', recorder, jobTimer, worker, clip, clipURL;
  let recordingInterrupted = false, clipTranscribed = false;
  let modelStatus = '尚未检查此浏览器的英语模型。', modelProgress = null;
  const control = id => document.getElementById(id);

  function show() {
    const mic = control('scwMicBtn');
    if (!mic) return;
    mic.disabled = phase !== 'idle' && phase !== 'recording';
    mic.querySelector('span').textContent = phase === 'recording' ? '停止并转写' : '开始录音转写';
    mic.setAttribute('aria-pressed', String(phase === 'recording'));
    const file = control('scwAudioFile');
    file.disabled = phase !== 'idle';
    const retry = control('scwRetryAudio');
    retry.hidden = !clip || clipTranscribed;
    retry.disabled = phase !== 'idle';
    const player = control('scwAudioPlayback');
    player.hidden = !clipURL;
    if (clipURL && player.src !== clipURL) player.src = clipURL;
    control('scwSpeechStatus').textContent = status;
    control('scwPrepareModel').disabled = phase !== 'idle';
    const progress = control('scwModelProgress');
    progress.hidden = !modelProgress;
    if (modelProgress) {
      progress.max = modelProgress.total;
      progress.value = modelProgress.loaded;
    }
    const summary = control('scwModelStatus');
    if (summary.textContent !== modelStatus) summary.textContent = modelStatus;
  }

  function update(next, message) {
    if (phase === next && status === message) return;
    phase = next;
    status = message;
    show();
  }

  function setClip(blob) {
    if (clipURL) URL.revokeObjectURL(clipURL);
    clip = blob;
    clipURL = URL.createObjectURL(blob);
    clipTranscribed = false;
  }

  function normalizeQuiet(samples) {
    // Measure short frames after removing DC and low-frequency rumble.
    const filtered = new Float32Array(samples.length);
    const frameSize = sampleRate / 50;
    const levels = [];
    let baseline = 0, peak = 0, energy = 0;
    for (let i = 0; i < samples.length; i++) {
      baseline += .026 * (samples[i] - baseline);
      const value = samples[i] - baseline;
      filtered[i] = value;
      energy += value * value;
      peak = Math.max(peak, Math.abs(value));
      if ((i+1) % frameSize === 0) {
        levels.push(Math.sqrt(energy / frameSize));
        energy = 0;
      }
    }
    const active = levels.filter(level => level >= .000003).sort((a,b) => a-b);
    if (active.length < 6) throw Error('这一段几乎没有录到声音。请回听录音，检查麦克风或靠近后重试。');
    const reference = active[Math.floor((active.length-1) * .9)];
    if (reference >= .025) return {samples, boost:0};
    const gain = Math.max(1, Math.min(1024, .055/reference, .95/peak));
    for (let i = 0; i < filtered.length; i++) filtered[i] *= gain;
    return {samples:filtered, boost:Math.round(20 * Math.log10(gain))};
  }

  async function samplesFor(blob) {
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineContext) throw Error('此浏览器无法解码录音。');
    const audio = await new OfflineContext(1, 1, sampleRate).decodeAudioData(await blob.arrayBuffer());
    if (audio.duration > maxSeconds + 1) throw Error('一次最多转写 4 分钟。请先截取需要的片段。');
    const samples = new Float32Array(audio.length);
    for (let c = 0; c < audio.numberOfChannels; c++) {
      const input = audio.getChannelData(c);
      for (let i = 0; i < input.length; i++) samples[i] += input[i] / audio.numberOfChannels;
    }
    if (audio.duration < .4) throw Error('录音太短，请再说一句完整的话后重试。');
    return normalizeQuiet(samples);
  }

  function runModel(samples) {
    return new Promise((resolve, reject) => {
      worker ||= new Worker(new URL('speech-worker.js?v=2', location.href), {type:'module'});
      let timeout;
      function arm() {
        clearTimeout(timeout);
        timeout = setTimeout(crash, 180000);
      }
      function finish(done, value) {
        clearTimeout(timeout);
        worker.onmessage = null;
        worker.onerror = null;
        done(value);
      }
      function crash() {
        finish(reject, Error('语音组件暂时无法加载或响应，请重试。'));
        modelProgress = null;
        modelStatus = '模型检查失败。';
        worker.terminate();
        worker = null;
      }
      worker.onerror = crash;
      worker.onmessage = ({data}) => {
        arm();
        if (data.phase === 'download') {
          modelProgress = {loaded: data.loaded, total: data.total};
          modelStatus = data.loaded === data.total ? '模型文件已读取，正在初始化…' :
            '已读取 ' + (data.loaded / 1e6).toFixed(1) + ' / ' + (data.total / 1e6).toFixed(1) + ' MB';
          show();
        }
        if (data.phase === 'ready') {
          modelProgress = null;
          modelStatus = 'Whisper 英语模型已就绪。';
          show();
          if (!samples) finish(resolve);
        }
        if (data.phase === 'decode') update('transcribing', '正在本机转写录音…');
        if (data.phase === 'done') finish(resolve, String(data.text || '').trim());
        if (data.phase === 'error') {
          modelProgress = null;
          modelStatus = '模型运行失败。';
          finish(reject, Error('模型加载或转写失败。请检查网络后重试。'));
          worker.terminate();
          worker = null;
        }
      };
      arm();
      try { worker.postMessage({samples}, samples ? [samples.buffer] : []); }
      catch { crash(); }
    });
  }

  async function prepareModel() {
    if (phase !== 'idle') return;
    modelStatus = '正在检查模型或浏览器缓存…';
    update('preparing', '');
    try {
      await runModel();
      update('idle', '');
    } catch (error) {
      modelStatus = '未能准备模型。';
      update('idle', error.message);
    }
  }

  async function transcribe() {
    if (phase !== 'idle' || !clip) return;
    update('transcribing', '正在读取录音…');
    try {
      let audio;
      try { audio = await samplesFor(clip); }
      catch (error) {
        if (error instanceof DOMException) throw Error('无法读取此录音格式。可以试试 WAV、MP3 或浏览器录音。');
        throw error;
      }
      const result = await runModel(audio.samples);
      if (!result) throw Error('没有识别到英文内容。请先回听录音。');
      reportText(result);
      clipTranscribed = true;
      const gainNote = audio.boost >= 6 ? '本次已自动增强低音量录音（+' + audio.boost + ' dB）。' : '';
      update('idle', '已填入转写。' + gainNote + '你可以对照录音修改，再开始复盘。');
    } catch (error) {
      update('idle', (error.message || '转写失败。') + ' 录音保留在当前页面。');
    }
  }

  function stop() {
    if (phase !== 'recording') return;
    clearTimeout(jobTimer);
    update('stopping', '正在保存录音…');
    if (recorder.state !== 'inactive') recorder.stop();
  }

  async function microphone() {
    if (phase === 'recording') return stop();
    if (phase !== 'idle') return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder !== 'function') {
      update('idle', '此浏览器无法录音。可以选择录音文件转写。');
      return;
    }
    update('permission', '请允许浏览器使用麦克风。');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation:true, noiseSuppression:false, autoGainControl:true, channelCount:1 }
      });
      if (!control('scwMicBtn')) {
        stream.getTracks().forEach(track => track.stop());
        return update('idle', '');
      }
      const parts = [];
      let failure = false;
      recordingInterrupted = false;
      recorder = new MediaRecorder(stream, {audioBitsPerSecond:128000});
      recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data); };
      recorder.onerror = () => { failure = true; };
      recorder.onstop = () => {
        clearTimeout(jobTimer);
        stream.getTracks().forEach(track => track.stop());
        const blob = new Blob(parts, {type:recorder.mimeType});
        recorder = null;
        if (!blob.size) return update('idle', '没有录到内容。请检查麦克风。');
        setClip(blob);
        update('idle', '');
        if (failure || recordingInterrupted) update('idle', '录音提前结束。可以回听这段录音，再决定是否转写。');
        else void transcribe();
      };
      recorder.start(1000);
      update('recording', '正在录音。说完后点「停止并转写」，每次最多 4 分钟。');
      jobTimer = setTimeout(stop, maxSeconds * 1000);
    } catch (error) {
      stream?.getTracks().forEach(track => track.stop());
      recorder = null;
      update('idle', error.name === 'NotAllowedError' ? '麦克风权限未授予。可以选择录音文件转写。' : '没有可用的麦克风。请检查设备，或选择录音文件。');
    }
  }

  function fromFile(file) {
    if (!file || phase !== 'idle') return;
    if (file.size > 30 * 1024 * 1024) return update('idle', '请选 30 MB 以内的录音。');
    setClip(file);
    void transcribe();
  }

  function bind() {
    if (!control('scwMicBtn') && phase === 'recording') {
      recordingInterrupted = true;
      stop();
      return;
    }
    control('scwMicBtn')?.addEventListener('click', microphone);
    control('scwPrepareModel')?.addEventListener('click', prepareModel);
    control('scwAudioFile')?.addEventListener('change', event => {
      const file = event.target.files[0];
      event.target.value = '';
      fromFile(file);
    });
    control('scwRetryAudio')?.addEventListener('click', transcribe);
    show();
  }

  return {bind};
}
