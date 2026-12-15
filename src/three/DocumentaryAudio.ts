// Procedural Web Audio API emotional orchestral documentary soundtrack + environmental SFX + Mongolian TTS player

export class DocumentaryAudioController {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private celloOsc: OscillatorNode | null = null;
  private padOsc1: OscillatorNode | null = null;
  private padOsc2: OscillatorNode | null = null;
  private padOsc3: OscillatorNode | null = null;
  private padFilter: BiquadFilterNode | null = null;

  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private windLfo: OscillatorNode | null = null;

  private chimeTimer: number | null = null;
  private musicEnabled = true;
  private narrationEnabled = true;
  private isPlaying = false;
  private currentCleanliness = 0;

  private currentVoiceAudio: HTMLAudioElement | null = null;
  private currentVoiceKey = '';
  private narrationCache = new Map<string, string>();
  private inflightRequests = new Map<string, Promise<string | null>>();
  private playbackGen = 0;

  private initAudioContext() {
    if (this.audioCtx) return;
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    this.audioCtx = new AudioContextClass();
    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.value = 0.0;
    this.masterGain.connect(this.audioCtx.destination);

    this.padFilter = this.audioCtx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 460;
    this.padFilter.Q.value = 0.7;
    this.padFilter.connect(this.masterGain);

    // Orchestral cello bass + warm string triad
    this.celloOsc = this.audioCtx.createOscillator();
    this.celloOsc.type = 'sawtooth';
    this.celloOsc.frequency.value = 73.42; // D2 warm orchestral cello root

    this.padOsc1 = this.audioCtx.createOscillator();
    this.padOsc1.type = 'sine';
    this.padOsc1.frequency.value = 146.83; // D3

    this.padOsc2 = this.audioCtx.createOscillator();
    this.padOsc2.type = 'triangle';
    this.padOsc2.frequency.value = 220.0; // A3

    this.padOsc3 = this.audioCtx.createOscillator();
    this.padOsc3.type = 'sine';
    this.padOsc3.frequency.value = 261.63; // C4 / F#4

    const gCello = this.audioCtx.createGain();
    gCello.gain.value = 0.09;
    const g1 = this.audioCtx.createGain();
    g1.gain.value = 0.28;
    const g2 = this.audioCtx.createGain();
    g2.gain.value = 0.14;
    const g3 = this.audioCtx.createGain();
    g3.gain.value = 0.16;

    this.celloOsc.connect(gCello).connect(this.padFilter);
    this.padOsc1.connect(g1).connect(this.padFilter);
    this.padOsc2.connect(g2).connect(this.padFilter);
    this.padOsc3.connect(g3).connect(this.padFilter);

    this.celloOsc.start();
    this.padOsc1.start();
    this.padOsc2.start();
    this.padOsc3.start();

    // Environmental atmospheric breeze & rain texture
    const sampleRate = this.audioCtx.sampleRate;
    const bufferLen = sampleRate * 3;
    const noiseBuffer = this.audioCtx.createBuffer(1, bufferLen, sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      channelData[i] = lastOut * 2.1;
    }

    this.windSource = this.audioCtx.createBufferSource();
    this.windSource.buffer = noiseBuffer;
    this.windSource.loop = true;

    this.windFilter = this.audioCtx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 340;
    this.windFilter.Q.value = 1.3;

    this.windGain = this.audioCtx.createGain();
    this.windGain.gain.value = 0.14;

    this.windLfo = this.audioCtx.createOscillator();
    this.windLfo.type = 'sine';
    this.windLfo.frequency.value = 0.16;
    const lfoDepth = this.audioCtx.createGain();
    lfoDepth.gain.value = 110;
    this.windLfo.connect(lfoDepth).connect(this.windFilter.frequency);

    this.windSource.connect(this.windFilter).connect(this.windGain).connect(this.masterGain);
    this.windSource.start();
    this.windLfo.start();
  }

  public startMusic() {
    this.initAudioContext();
    if (!this.audioCtx || !this.masterGain) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    this.isPlaying = true;
    const now = this.audioCtx.currentTime;
    const targetGain = this.musicEnabled ? 0.15 : 0.0;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.12);

    if (this.chimeTimer === null) {
      this.chimeTimer = window.setInterval(() => {
        if (this.isPlaying && this.musicEnabled) {
          this.triggerAmbientNote();
        }
      }, 3200);
    }
  }

  public pauseMusic() {
    this.isPlaying = false;
    this.playbackGen += 1;
    if (this.audioCtx && this.masterGain) {
      const now = this.audioCtx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0, now);
      if (this.audioCtx.state === 'running') {
        this.audioCtx.suspend().catch(() => {});
      }
    }
    this.pauseNarration();
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.audioCtx && this.masterGain) {
      const now = this.audioCtx.currentTime;
      const targetGain = enabled && this.isPlaying ? 0.15 : 0.0;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(targetGain, now);
    }
  }

  public setNarrationEnabled(enabled: boolean) {
    this.narrationEnabled = enabled;
    if (!enabled) {
      this.stopNarration();
    }
  }

  public setMood(cleanliness: number, isRainy = false) {
    this.currentCleanliness = cleanliness;
    if (!this.audioCtx || !this.padOsc3 || !this.padFilter || !this.celloOsc) return;
    const now = this.audioCtx.currentTime;
    const thirdFreq = cleanliness > 0.5 ? 293.66 : 261.63;
    const celloFreq = cleanliness > 0.5 ? 98.0 : 73.42; // G2 uplifting vs D2 somber
    const cutoff = 400 + cleanliness * 520;
    this.padOsc3.frequency.setTargetAtTime(thirdFreq, now, 1.1);
    this.celloOsc.frequency.setTargetAtTime(celloFreq, now, 1.1);
    this.padFilter.frequency.setTargetAtTime(cutoff, now, 1.1);

    if (this.windFilter && this.windGain) {
      this.windFilter.frequency.setTargetAtTime(isRainy ? 1150 : cleanliness > 0.5 ? 520 : 320, now, 0.8);
      this.windGain.gain.setTargetAtTime(isRainy ? 0.22 : cleanliness > 0.5 ? 0.08 : 0.15, now, 0.8);
    }
  }

  private triggerAmbientNote() {
    if (!this.audioCtx || !this.masterGain) return;
    const notesDark = [293.66, 349.23, 440.0, 523.25];
    const notesClean = [293.66, 369.99, 440.0, 587.33];
    const scale = this.currentCleanliness > 0.5 ? notesClean : notesDark;
    const freq = scale[Math.floor(Math.random() * scale.length)];

    const osc = this.audioCtx.createOscillator();
    const noteGain = this.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const now = this.audioCtx.currentTime;
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.09, now + 0.6);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    osc.connect(noteGain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 3.3);
  }

  public async prefetchNarration(sceneId: string, text: string): Promise<string | null> {
    const cacheKey = `${sceneId}:${text}`;
    if (this.narrationCache.has(cacheKey)) {
      return this.narrationCache.get(cacheKey) || null;
    }
    const existing = this.inflightRequests.get(cacheKey);
    if (existing) return existing;

    const req = (async () => {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sceneId, text }),
        });
        if (!res.ok) return null;
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (!data.audioBase64) return null;
        const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        this.narrationCache.set(cacheKey, dataUrl);
        return dataUrl;
      } catch {
        return null;
      } finally {
        this.inflightRequests.delete(cacheKey);
      }
    })();

    this.inflightRequests.set(cacheKey, req);
    return req;
  }

  public async playSceneNarration(sceneId: string, text: string): Promise<'gemini' | 'speech' | 'muted'> {
    const reqKey = `${sceneId}:${text}`;
    this.playbackGen += 1;
    const myGen = this.playbackGen;

    if (!this.narrationEnabled || !this.isPlaying) {
      this.stopNarration();
      return 'muted';
    }

    // Resume paused narration instantaneously if returning to the same scene mid-way
    if (
      this.currentVoiceAudio &&
      this.currentVoiceKey === reqKey &&
      this.currentVoiceAudio.paused &&
      !this.currentVoiceAudio.ended
    ) {
      try {
        await this.currentVoiceAudio.play();
        return 'gemini';
      } catch {
        // Fall through to reload if needed
      }
    }

    this.stopNarration();
    this.playbackGen = myGen;

    const audioUrl = await this.prefetchNarration(sceneId, text);
    if (this.playbackGen !== myGen || !this.isPlaying || !this.narrationEnabled) {
      return 'muted';
    }

    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        audio.volume = 0.96;
        this.currentVoiceAudio = audio;
        this.currentVoiceKey = reqKey;
        await audio.play();
        if (this.playbackGen !== myGen || !this.isPlaying) {
          audio.pause();
          return 'muted';
        }
        return 'gemini';
      } catch {
        // Fallback
      }
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const mnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('mn'));
        if (mnVoice && this.playbackGen === myGen && this.isPlaying) {
          utter.voice = mnVoice;
          utter.lang = mnVoice.lang;
          utter.rate = 0.95;
          window.speechSynthesis.speak(utter);
          return 'speech';
        }
      } catch {
        // Ignore
      }
    }

    return 'muted';
  }

  public pauseNarration() {
    this.playbackGen += 1;
    if (this.currentVoiceAudio) {
      this.currentVoiceAudio.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public stopNarration() {
    this.playbackGen += 1;
    this.currentVoiceKey = '';
    if (this.currentVoiceAudio) {
      this.currentVoiceAudio.pause();
      this.currentVoiceAudio.src = '';
      this.currentVoiceAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public dispose() {
    this.stopNarration();
    if (this.chimeTimer !== null) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    try {
      this.windSource?.stop();
      this.windLfo?.stop();
    } catch {
      // Ignore
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}
