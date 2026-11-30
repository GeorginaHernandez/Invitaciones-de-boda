/**
 * Audio Engine for Animated Wedding Invitation
 * Provides Web Audio API synthesizers (Pachelbel Canon, Romantic Piano Waltz)
 * plus support for user uploaded audio files (.mp3, .wav, .m4a) with full
 * MediaStream audio routing for HD video recording and synchronized fade-out.
 */

class WeddingAudioEngine {
  constructor() {
    this.audioCtx = null;
    this.isPlaying = false;
    this.currentTrack = 'canon'; // 'canon', 'piano', 'custom'
    this.userAudioElement = null;
    this.userAudioSourceNode = null;
    this.userAudioUrl = null;
    this.volume = 0.6;
    this.timer = null;
    this.isMuted = false;
    this.onStateChange = null;
    this.destinationNode = null;
    this.activeOscillators = [];
  }

  initContext() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
      this.destinationNode = this.audioCtx.createGain();
      this.destinationNode.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
      this.destinationNode.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    this.connectUserAudioNode();
  }

  connectUserAudioNode() {
    if (!this.userAudioElement || !this.audioCtx || !this.destinationNode) return;
    if (!this.userAudioSourceNode) {
      try {
        this.userAudioSourceNode = this.audioCtx.createMediaElementSource(this.userAudioElement);
        this.userAudioSourceNode.connect(this.destinationNode);
      } catch (e) {
        // May already be connected or restricted by CORS
        console.warn('MediaElementSource notice:', e.message || e);
      }
    }
  }

  setTrack(trackId) {
    const wasPlaying = this.isPlaying;
    this.stop();
    this.currentTrack = trackId;
    if (trackId === 'none') {
      return;
    }
    if (wasPlaying) {
      this.play();
    }
  }

  setCustomAudio(fileOrUrl) {
    if (this.userAudioUrl && this.userAudioUrl.startsWith('blob:')) {
      try { URL.revokeObjectURL(this.userAudioUrl); } catch (e) {}
    }

    if (fileOrUrl instanceof File) {
      this.userAudioUrl = URL.createObjectURL(fileOrUrl);
    } else {
      this.userAudioUrl = fileOrUrl;
    }

    this.initContext();

    if (!this.userAudioElement) {
      // Using a video element allows universal playback of both audio (.mp3/.wav) and video (.mp4/.webm) audio tracks
      this.userAudioElement = document.createElement('video');
      this.userAudioElement.playsInline = true;
      this.userAudioElement.loop = true;
      this.userAudioElement.crossOrigin = 'anonymous';
      this.userAudioElement.preload = 'auto';
    }
    this.userAudioElement.src = this.userAudioUrl;
    this.userAudioElement.volume = 1.0; // Controlled uniformly via destinationNode.gain
    this.connectUserAudioNode();
    this.currentTrack = 'custom';
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.destinationNode && this.audioCtx) {
      this.destinationNode.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  play(track = null, volume = null, customUrl = null) {
    this.initContext();

    if (volume !== null && volume !== undefined && typeof volume === 'number') {
      this.setVolume(volume);
    }

    if (track) {
      if (track === 'custom') {
        if (customUrl) {
          this.setCustomAudio(customUrl);
        } else if (this.userAudioUrl) {
          this.currentTrack = 'custom';
        }
      } else {
        this.currentTrack = track;
      }
    } else if (customUrl) {
      this.setCustomAudio(customUrl);
    }

    if (this.currentTrack === 'none') {
      this.isPlaying = false;
      this.stopActiveOscillators();
      if (this.userAudioElement) this.userAudioElement.pause();
      if (this.onStateChange) this.onStateChange(false);
      return;
    }

    this.isPlaying = true;

    // Reset gain to normal volume
    if (this.destinationNode && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.destinationNode.gain.cancelScheduledValues(now);
      this.destinationNode.gain.setValueAtTime(this.volume, now);
    }

    if (this.onStateChange) this.onStateChange(true);

    if (this.currentTrack === 'custom') {
      if (!this.userAudioElement && (customUrl || this.userAudioUrl)) {
        this.setCustomAudio(customUrl || this.userAudioUrl);
      }
      if (this.userAudioElement) {
        this.connectUserAudioNode();
        this.userAudioElement.play().catch(e => console.log('Autoplay prevented:', e));
        return;
      }
    }

    if (this.currentTrack === 'piano') {
      this.playPianoWaltzMelody();
    } else {
      this.playCanonMelody();
    }
  }

  pause() {
    this.isPlaying = false;
    if (this.userAudioElement) {
      this.userAudioElement.pause();
    }
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.stopActiveOscillators();
    if (this.onStateChange) this.onStateChange(false);
  }

  stop() {
    this.pause();
    if (this.userAudioElement) {
      try {
        this.userAudioElement.pause();
        this.userAudioElement.currentTime = 0;
      } catch (e) {}
    }
    if (this.destinationNode && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.destinationNode.gain.cancelScheduledValues(now);
      this.destinationNode.gain.setValueAtTime(0, now);
      // Restore volume setting for future play invocations
      setTimeout(() => {
        if (!this.isPlaying && this.destinationNode && this.audioCtx) {
          this.destinationNode.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
        }
      }, 300);
    }
  }

  stopActiveOscillators() {
    if (this.activeOscillators && this.activeOscillators.length > 0) {
      this.activeOscillators.forEach(osc => {
        try {
          osc.stop();
          osc.disconnect();
        } catch (e) {}
      });
      this.activeOscillators = [];
    }
  }

  /**
   * Smoothly fades out the music to absolute silence (e.g. at the end of video)
   * @param {number} fadeDuration - duration in seconds for fade out
   */
  fadeOut(fadeDuration = 1.8) {
    if (!this.audioCtx || !this.destinationNode) return;
    const now = this.audioCtx.currentTime;
    const currentGain = Math.max(0.001, this.destinationNode.gain.value);
    this.destinationNode.gain.cancelScheduledValues(now);
    this.destinationNode.gain.setValueAtTime(currentGain, now);
    this.destinationNode.gain.exponentialRampToValueAtTime(0.0001, now + fadeDuration);
  }

  /**
   * Generates a warm, romantic piano-like sound note
   */
  playNote(frequency, startTime, duration, velocity = 0.6, waveType = 'sine') {
    if (!this.audioCtx || !this.destinationNode || !this.isPlaying) return;
    if (!Number.isFinite(frequency) || frequency <= 0) return;

    const now = Number.isFinite(startTime) ? startTime : this.audioCtx.currentTime;
    const dur = Number.isFinite(duration) && duration > 0 ? duration : 1.0;
    
    // Fundamental tone
    const osc1 = this.audioCtx.createOscillator();
    osc1.type = waveType;
    osc1.frequency.setValueAtTime(frequency, now);

    // Warm overtone
    const osc2 = this.audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(frequency * 2, now);

    // Envelope
    const gainNode = this.audioCtx.createGain();
    const peak = velocity * this.volume * 0.45;
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(peak, now + 0.035);
    gainNode.gain.exponentialRampToValueAtTime(peak * 0.45, now + 0.28);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.destinationNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.08);
    osc2.stop(now + dur + 0.08);

    this.activeOscillators.push(osc1, osc2);
  }

  /**
   * Track 1: Pachelbel's Canon in D major wedding melody sequence
   */
  playCanonMelody() {
    if (!this.isPlaying) return;

    const N = {
      D3: 146.83, A2: 110.00, B2: 123.47, Fs2: 92.50, G2: 98.00,
      D4: 293.66, A3: 220.00, B3: 246.94, Fs3: 185.00, G3: 196.00,
      E4: 329.63, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
      Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99
    };

    const chords = [
      { bass: N.D3, notes: [N.Fs4, N.A4, N.D5], duration: 2.1 },
      { bass: N.A2, notes: [N.E4, N.A4, N.Cs5], duration: 2.1 },
      { bass: N.B2, notes: [N.D4, N.Fs4, N.B4], duration: 2.1 },
      { bass: N.Fs2, notes: [N.Cs4, N.Fs4, N.A4], duration: 2.1 },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4], duration: 2.1 },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4], duration: 2.1 },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4], duration: 2.1 },
      { bass: N.A2, notes: [N.Cs4, N.E4, N.A4], duration: 2.1 },
    ];

    let t = this.audioCtx.currentTime + 0.08;

    chords.forEach((chord) => {
      this.playNote(chord.bass, t, chord.duration * 1.4, 0.7, 'sine');
      chord.notes.forEach((note, idx) => {
        const offset = 0.18 * (idx + 1);
        this.playNote(note, t + offset, chord.duration * 0.9, 0.5, 'triangle');
      });
      this.playNote(chord.notes[chord.notes.length - 1] * 1.05, t + 1.1, 0.8, 0.38, 'sine');
      t += chord.duration;
    });

    const totalDuration = (t - this.audioCtx.currentTime) * 1000;
    this.timer = setTimeout(() => {
      if (this.isPlaying && this.currentTrack === 'canon') {
        this.playCanonMelody();
      }
    }, Math.max(100, totalDuration - 200));
  }

  /**
   * Track 2: Romantic Piano Waltz (Vals Romántico Nupcial in 3/4 time)
   */
  playPianoWaltzMelody() {
    if (!this.isPlaying) return;

    const N = {
      A2: 110.00, E3: 164.81, Fs3: 185.00, D3: 146.83,
      Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, Gs4: 415.30, A4: 440.00,
      B4: 493.88, Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, Gs5: 830.61
    };

    const waltzBars = [
      { bass: N.A2, chord: [N.Cs4, N.E4, N.A4], lead: N.E5, duration: 2.0 },
      { bass: N.Fs3, chord: [N.Cs4, N.Fs4, N.A4], lead: N.Cs5, duration: 2.0 },
      { bass: N.D3, chord: [N.D4, N.Fs4, N.A4], lead: N.Fs5, duration: 2.0 },
      { bass: N.E3, chord: [N.D4, N.E4, N.Gs4], lead: N.E5, duration: 2.0 },
      { bass: N.A2, chord: [N.Cs4, N.E4, N.A4], lead: N.Cs5, duration: 2.0 },
      { bass: N.D3, chord: [N.D4, N.Fs4, N.A4], lead: N.B4, duration: 2.0 },
      { bass: N.E3, chord: [N.D4, N.E4, N.Gs4], lead: N.Gs4, duration: 2.0 },
      { bass: N.A2, chord: [N.Cs4, N.E4, N.A4], lead: N.A4, duration: 2.2 }
    ];

    let t = this.audioCtx.currentTime + 0.08;

    waltzBars.forEach((bar) => {
      // Beat 1: Bass note
      this.playNote(bar.bass, t, 1.8, 0.72, 'sine');
      // Beat 1: Lead lyrical note
      this.playNote(bar.lead, t + 0.05, 1.4, 0.65, 'sine');
      
      // Beat 2: Harmonic chord
      bar.chord.forEach((note) => {
        this.playNote(note, t + 0.6, 0.7, 0.38, 'triangle');
      });

      // Beat 3: Harmonic chord
      bar.chord.forEach((note) => {
        this.playNote(note, t + 1.2, 0.7, 0.35, 'triangle');
      });

      t += bar.duration;
    });

    const totalDuration = (t - this.audioCtx.currentTime) * 1000;
    this.timer = setTimeout(() => {
      if (this.isPlaying && this.currentTrack === 'piano') {
        this.playPianoWaltzMelody();
      }
    }, Math.max(100, totalDuration - 200));
  }

  /**
   * Helper to capture pristine audio stream for video recorder
   */
  getAudioStream() {
    this.initContext();
    const dest = this.audioCtx.createMediaStreamDestination();
    this.destinationNode.connect(dest);

    // If custom audio element is active and couldn't be connected via createMediaElementSource,
    // fallback to captureStream if supported by browser
    if (this.currentTrack === 'custom' && this.userAudioElement && !this.userAudioSourceNode) {
      try {
        if (typeof this.userAudioElement.captureStream === 'function') {
          return this.userAudioElement.captureStream();
        } else if (typeof this.userAudioElement.mozCaptureStream === 'function') {
          return this.userAudioElement.mozCaptureStream();
        }
      } catch (e) {
        console.warn('Fallback captureStream note:', e);
      }
    }

    return dest.stream;
  }
}

export const weddingAudio = new WeddingAudioEngine();
