'use strict';

const speakingAssets = new URL('./', document.currentScript.src);

function createSpeechTranscriber(reportText) {
  const rate = 16000, maxSeconds = 240;
  const assets = speakingAssets;
  const $ = id => document.getElementById(id);
  let model, loading, capture, activePart;
  const parts = ['part1', 'part2'];
  const clips = {};
  let phase = 'idle', note = '', modelNote = '尚未检查此浏览器的英语模型。';

  function show() {
    const busy = phase !== 'idle';
    document.querySelectorAll('[data-scw-lock]').forEach(control => { control.disabled = busy; });
    for (const part of parts) {
      const mic = $('scwMicBtn-' + part);
      if (!mic) continue;
      const node = id => $(id + '-' + part);
      const current = activePart === part;
      const recording = current && phase === 'recording';
      const clip = clips[part];
      mic.disabled = busy && !recording;
      mic.querySelector('span').textContent = recording ? '停止实时转写' : '开始实时转写';
      mic.setAttribute('aria-pressed', String(recording));
      node('scwAudioFile').disabled = busy;
      node('scwRetryAudio').hidden = !clip || clip.transcribed;
      node('scwRetryAudio').disabled = busy;
      node('scwEvaluateBtn').disabled = busy;
      node('scwClearTranscriptBtn').disabled = busy;
      node('scwTranscriptInput').readOnly = busy && current;
      const player = node('scwAudioPlayback');
      player.hidden = !clip;
      if (clip && player.src !== clip.url) player.src = clip.url;
      else if (!clip && player.hasAttribute('src')) { player.removeAttribute('src'); player.load(); }
      const status = node('scwSpeechStatus');
      const message = current ? note : '';
      if (status.textContent !== message) status.textContent = message;
      const live = node('scwLiveText');
      const preview = current ? capture?.preview || '' : '';
      if (live.textContent !== preview) live.textContent = preview;
      live.hidden = !preview;
    }
    const modelButton = $('scwPrepareModel');
    if (modelButton) {
      modelButton.disabled = busy;
      $('scwModelProgress').hidden = !loading;
      const modelStatus = $('scwModelStatus');
      if (modelStatus.textContent !== modelNote) modelStatus.textContent = modelNote;
    }
  }

  function display(next, message = '') {
    phase = next;
    note = message;
    show();
  }

  async function load() {
    if (model) return model;
    if (loading) return loading;
    modelNote = '正在读取或下载实时英语模型…';
    loading = (async () => {
      if (!globalThis.Vosk) {
        await new Promise((resolve,reject) => {
          const script = document.createElement('script');
          script.src = new URL('voice-runtime/vosk-browser-0.0.8.js', assets);
          script.onload = resolve;
          script.onerror = () => { script.remove(); reject(Error('无法读取语音引擎，请检查网络。')); };
          document.head.append(script);
        });
      }
      model = await Vosk.createModel(new URL('voice-runtime/vosk-en-us-0.15.tar.gz',assets).href, -1);
      modelNote = '实时英语模型已就绪。';
      return model;
    })().catch(() => {
      modelNote = '未能准备模型，请检查网络后重试。';
      throw Error(modelNote);
    }).finally(() => {
      loading = null;
      show();
    });
    show();
    return loading;
  }

  // Raise quiet speech only. Silence and normal-volume audio stay at their original level.
  function gainFor(samples) {
    let peak = 0, energy = 0;
    for (const sample of samples) {
      peak = Math.max(peak,Math.abs(sample));
      energy += sample * sample;
    }
    const rms = Math.sqrt(energy / samples.length);
    if (rms < .000003 || rms >= .025) return 1;
    return Math.max(1,Math.min(512,.045 / rms,.94 / peak));
  }

  function quietSamples(samples) {
    const gain = gainFor(samples);
    return gain === 1 ? samples : samples.map(value => value * gain);
  }

  function session(engine, sampleRate, update) {
    const recognizer = new engine.KaldiRecognizer(sampleRate);
    const confirmed = [];
    let pending = 0, ending = false, flushing = false, timeout, settle, fail;
    const result = new Promise((resolve,reject) => { settle = resolve; fail = reject; });
    let closed = false;
    function close(error) {
      if (closed) return;
      closed = true;
      clearTimeout(timeout);
      recognizer.remove();
      if (error) fail(Error(error));
      else settle(confirmed.join(' '));
    }
    function armTimeout() {
      clearTimeout(timeout);
      timeout = setTimeout(() => close('实时引擎暂时没有响应，请重试。'), 20000);
    }
    function flush() {
      if (!ending || pending || flushing || closed) return;
      flushing = true;
      recognizer.retrieveFinalResult();
    }
    function resultReceived(payload, final) {
      if (closed) return;
      const text = (payload.text || payload.partial || '').trim();
      if (final && text) {
        confirmed.push(text.charAt(0).toUpperCase() + text.slice(1) + '.');
      }
      update([confirmed.join(' '),!final && text].filter(Boolean).join(' '));
      if (flushing) return close();
      pending = Math.max(0,pending-1);
      if (ending) { armTimeout(); flush(); }
    }
    recognizer.on('result', message => resultReceived(message.result,true));
    recognizer.on('partialresult', message => resultReceived(message.result,false));
    recognizer.on('error', () => close('实时转写遇到问题，请重试。'));
    return {
      push(samples) {
        if (closed || ending) return;
        pending++;
        try { recognizer.acceptWaveformFloat(quietSamples(samples),sampleRate); }
        catch { close('实时引擎未能读取这段声音，可以回听录音后重试。'); }
      },
      finish() {
        if (!closed && !ending) {
          ending = true;
          armTimeout();
          flush();
        }
        return result;
      },
      result
    };
  }

  function clear(part) {
    const previous = clips[part];
    if (previous) URL.revokeObjectURL(previous.url);
    delete clips[part];
    if (activePart === part && phase === 'idle') note = '';
    show();
  }

  function setClip(part, blob) {
    clear(part);
    clips[part] = {blob, url: URL.createObjectURL(blob), transcribed: false};
    show();
  }

  function publish(part, text) {
    if (!text) return display('idle','没有识别到英文。可以回听录音，检查麦克风和输入音量。');
    reportText(part, text);
    if (clips[part]) clips[part].transcribed = true;
    display('idle','转写已填入本部分作答。可以回听校对。');
  }

  async function prepare() {
    if (phase !== 'idle') return;
    activePart = undefined;
    display('preparing');
    try { await load(); display('idle'); }
    catch (error) { display('idle',error.message); }
  }

  async function fromFile(part, file) {
    if (!file || phase !== 'idle') return;
    activePart = part;
    if (file.size > 30 * 1024 * 1024) return display('idle','请选择 30 MB 以内的录音。');
    setClip(part, file);
    display('working','正在读取录音并转写…');
    try {
      const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const audio = await new Offline(1,1,rate).decodeAudioData(await file.arrayBuffer());
      if (audio.duration > maxSeconds + 1) throw Error('每次最多转写 4 分钟。');
      const model = await load(), speech = session(model,rate,()=>{});
      for (let offset=0; offset<audio.length; offset+=rate) {
        const samples = new Float32Array(Math.min(rate,audio.length-offset));
        for (let channel=0; channel<audio.numberOfChannels; channel++) {
          const values = audio.getChannelData(channel);
          for (let i=0; i<samples.length; i++) samples[i] += values[offset+i] / audio.numberOfChannels;
        }
        speech.push(samples);
      }
      publish(part, await speech.finish());
    } catch (error) {
      display('idle',error instanceof DOMException ? '无法读取这段录音。可以试试 WAV 或 MP3。' : error.message);
    }
  }

  async function stop() {
    if (phase !== 'recording') return;
    const active = capture;
    clearTimeout(active.timer);
    display('working','正在收尾…');
    try {
      await active.flush();
      if (active.recorder.state !== 'inactive') active.recorder.stop();
      active.stream.getTracks().forEach(track=>track.stop());
      await active.context.close();
      const [text] = await Promise.all([active.speech.finish(), active.saved]);
      capture = null;
      publish(active.part, text);
    } catch (error) {
      active.stream.getTracks().forEach(track=>track.stop());
      if (active.context.state !== 'closed') void active.context.close().catch(()=>{});
      capture = null;
      display('idle',error.message);
    }
  }

  async function microphone(part) {
    if (phase === 'recording' && activePart === part) return stop();
    if (phase !== 'idle') return;
    activePart = part;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!navigator.mediaDevices?.getUserMedia || !Context || !window.MediaRecorder) {
      return display('idle','此浏览器无法录音。可以选择录音文件转写。');
    }
    display('preparing','准备好后会提示你开始说话。');
    let context, stream;
    try {
      try { context = new Context({sampleRate:rate}); }
      catch { context = new Context(); }
      await context.resume();
      const engine = await load();
      if (!$('scwMicBtn-' + part)) { await context.close(); return display('idle'); }
      stream = await navigator.mediaDevices.getUserMedia({
        audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:true,channelCount:1}
      });
      if (!$('scwMicBtn-' + part)) {
        stream.getTracks().forEach(track=>track.stop());
        await context.close();
        return display('idle');
      }
      const active = {part,context,stream,preview:''};
      const speech = session(engine,context.sampleRate,text=>{active.preview=text;show();});
      speech.result.catch(()=>{if (capture === active && phase === 'recording') void stop();});
      active.speech = speech;
      const source = context.createMediaStreamSource(stream);
      const muted = context.createGain();
      muted.gain.value = 0;
      muted.connect(context.destination);
      let processor;
      if (context.audioWorklet && window.AudioWorkletNode) {
        await context.audioWorklet.addModule(new URL('speech-capture.js?v=1', assets));
        processor = new AudioWorkletNode(context,'speaking-capture');
        let flushed;
        processor.port.onmessage = ({data})=>{
          if (data.samples) speech.push(data.samples);
          if (data.flushed) flushed?.();
        };
        active.flush = () => new Promise(resolve=>{
          const timer = setTimeout(resolve,400);
          flushed = () => {clearTimeout(timer);resolve();};
          processor.port.postMessage('flush');
        });
      } else {
        processor = context.createScriptProcessor(2048,1,1);
        processor.onaudioprocess = event => speech.push(event.inputBuffer.getChannelData(0));
        active.flush = async () => processor.disconnect();
      }
      const recorder = new MediaRecorder(stream, {audioBitsPerSecond:128000});
      const pieces = [];
      active.saved = new Promise(resolve=>{
        recorder.ondataavailable = event=>{ if (event.data.size) pieces.push(event.data); };
        recorder.onstop = ()=>{
          if (pieces.length) setClip(part, new Blob(pieces,{type:recorder.mimeType}));
          resolve();
        };
      });
      active.recorder = recorder;
      recorder.start();
      source.connect(processor).connect(muted);
      capture = active;
      display('recording','正在实时转写，可以开口。');
      active.timer = setTimeout(stop,maxSeconds*1000);
    } catch (error) {
      stream?.getTracks().forEach(track=>track.stop());
      if (context && context.state !== 'closed') await context.close();
      display('idle',error.name === 'NotAllowedError' ? '麦克风权限未授予。可以选择录音文件转写。' : error.message);
    }
  }

  function bind() {
    if (!$('scwMicBtn-' + activePart) && phase === 'recording') void stop();
    for (const part of parts) {
      $('scwMicBtn-' + part)?.addEventListener('click', () => microphone(part));
      $('scwAudioFile-' + part)?.addEventListener('change', event => {
        const file = event.target.files[0];
        event.target.value = '';
        void fromFile(part, file);
      });
      $('scwRetryAudio-' + part)?.addEventListener('click', () => fromFile(part, clips[part]?.blob));
    }
    $('scwPrepareModel')?.addEventListener('click', prepare);
    show();
  }

  return {bind, clear};
}
