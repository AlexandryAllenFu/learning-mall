'use strict';

function createSpeechTranscriber(reportText) {
  const sampleRate = 16000;
  const maxSeconds = 240;
  let phase = 'idle', status = '', recorder, jobTimer, worker, clip, clipURL;
  let recordingInterrupted = false, clipTranscribed = false;
  const control = id => document.getElementById(id);

  function show() {
    const mic = control('scwMicBtn');
    if (!mic) return;
    mic.disabled = phase === 'permission' || phase === 'transcribing' || phase === 'stopping';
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
    let voiced = 0;
    for (const sample of samples) if (Math.abs(sample) > .002) voiced++;
    if (audio.duration < .4 || voiced < 1600) throw Error('录到的声音太少。请回听录音，检查麦克风或靠近后重试。');
    return samples;
  }

  function toText(samples) {
    return new Promise((resolve, reject) => {
      worker ||= new Worker(new URL('speech-worker.js?v=1', location.href), {type:'module'});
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
        finish(reject, Error('转写组件暂时无法加载或响应。录音已保留，可以重试。'));
        worker.terminate();
        worker = null;
      }
      worker.onerror = crash;
      worker.onmessage = ({data}) => {
        arm();
        if (data.phase === 'download') {
          const percent = Number.isFinite(data.progress) ? '（当前模型文件 ' + Math.floor(data.progress / 5) * 5 + '%）' : '';
          update('transcribing', '正在准备英语模型' + percent + '…');
        }
        if (data.phase === 'decode') update('transcribing', '正在本机转写录音…');
        if (data.phase === 'done') finish(resolve, String(data.text || '').trim());
        if (data.phase === 'error') {
          finish(reject, Error('模型加载或转写失败。请检查网络后重试，录音已保留。'));
          worker.terminate();
          worker = null;
        }
      };
      arm();
      try { worker.postMessage({samples}, [samples.buffer]); }
      catch { crash(); }
    });
  }

  async function transcribe() {
    if (phase !== 'idle' || !clip) return;
    update('transcribing', '正在读取录音…');
    try {
      let samples;
      try { samples = await samplesFor(clip); }
      catch (error) {
        if (error instanceof DOMException) throw Error('无法读取此录音格式。可以试试 WAV、MP3 或浏览器录音。');
        throw error;
      }
      const result = await toText(samples);
      if (!result) throw Error('没有识别到英文内容。请先回听录音。');
      reportText(result);
      clipTranscribed = true;
      update('idle', '已填入转写。你可以对照录音修改，再开始复盘。');
    } catch (error) {
      update('idle', error.message || '转写失败，录音已保留。');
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
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation:true, noiseSuppression:true, autoGainControl:true } });
      if (!control('scwMicBtn')) {
        stream.getTracks().forEach(track => track.stop());
        return update('idle', '');
      }
      const parts = [];
      let failure = false;
      recordingInterrupted = false;
      recorder = new MediaRecorder(stream);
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
