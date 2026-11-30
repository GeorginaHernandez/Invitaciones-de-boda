/**
 * Video Exporter for Animated Wedding Invitations
 * Renders a complete luxury cinematic wedding video (720x1280)
 * Includes:
 * 1. Intro Monogram & Calligraphy Names Scene
 * 2. Romantic Couple Photo & Quote Scene (Ken Burns)
 * 3. Personalized Video Scene (Custom video created/uploaded by the user or photo moments)
 * 4. Venue & Date Scene (Church & Reception)
 * 5. RSVP & Celebration Scene (WhatsApp confirmation & signatures)
 * 
 * Synchronized with the user's chosen music track (Canon, Piano Waltz, or Custom song)
 * and guaranteed smooth fade-out ending exactly when the video ends.
 */

import { weddingAudio } from './audio.js';
import QRCode from 'qrcode';
import { getLocalizedValue } from './translations.js';

export class WeddingVideoExporter {
  constructor(data) {
    this.data = data || {};
    this.width = 720;
    this.height = 1280;
    this.fps = 30;
    this.duration = parseFloat(this.data.videoDurationSec) || 150.0; // default 150s (2m 30s)
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.ctx = this.canvas.getContext('2d');
    this.coupleImage = null;
    this.floralBg = null;
    this.customVideo = null;
    this.hasCustomVideo = false;
    this.customVideoDuration = 0;
    this.videoStarted = false;
    this.slideshowPhotos = [];
    this.qrImg = null;
  }

  async loadMedia() {
    const loadImage = (src) => {
      return new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    };

    const loadVideo = (src) => {
      return new Promise((resolve) => {
        if (!src) return resolve(null);
        const vid = document.createElement('video');
        vid.crossOrigin = 'anonymous';
        vid.muted = false; // preserve audio track for recording
        vid.playsInline = true;
        vid.preload = 'auto';

        let resolved = false;
        const done = (result) => {
          if (!resolved) {
            resolved = true;
            resolve(result);
          }
        };

        vid.onloadeddata = () => done(vid);
        vid.oncanplay = () => done(vid);
        vid.onerror = (e) => {
          console.warn('Custom video load notice:', e);
          done(null);
        };

        vid.src = src;
        if (vid.readyState >= 2) {
          done(vid);
        } else {
          setTimeout(() => done(vid.readyState >= 1 ? vid : null), 4500);
        }
      });
    };

    const coupleSrc = this.data.couplePhotoUrl || '/assets/couple.jpg';
    const floralSrc = '/assets/floral_bg.jpg';

    this.coupleImage = await loadImage(coupleSrc);
    this.floralBg = await loadImage(floralSrc);

    // 1. Generate dynamic QR Code for Public Website
    const publicUrl = this.data.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
    try {
      const qrDataUrl = await QRCode.toDataURL(publicUrl, {
        width: 360,
        margin: 1,
        color: {
          dark: '#1a140a',
          light: '#ffffff'
        }
      });
      this.qrImg = await loadImage(qrDataUrl);
    } catch (err) {
      console.warn('QR code generation notice for video export:', err);
    }

    // 2. Check if user provided a video URL (from upload or slideshow creation)
    if (this.data.videoUrl) {
      this.customVideo = await loadVideo(this.data.videoUrl);
      if (this.customVideo) {
        this.hasCustomVideo = true;
      }
    }

    // 3. Slideshow photos
    if (!this.hasCustomVideo && this.data.slideshowPhotos && this.data.slideshowPhotos.length > 0) {
      this.hasCustomVideo = true;
      this.slideshowPhotos = this.data.slideshowPhotos;
    }
  }

  getTimeline() {
    const total = this.duration || 150.0;
    // Balanced distribution across ~150s (2m 30s):
    // Scene 1: Monogram & Calligraphy Names (~12s)
    // Scene 2: Romantic Couple Photo & Quote (~15s)
    // Scene 4: Dates & Venues (~22s)
    // Scene 5: RSVP & QR Code to Public Website (~24s)
    // Scene 3: Custom Moments Video / Photos Slideshow (~77s)
    const s1 = Math.max(8.0, total * 0.08);
    const s2 = Math.max(10.0, total * 0.10);
    const s4 = Math.max(16.0, total * 0.15);
    const s5 = Math.max(16.0, total * 0.16);
    const vDur = Math.max(5.0, total - (s1 + s2 + s4 + s5));

    return {
      scene1End: s1,
      scene2End: s1 + s2,
      videoStart: s1 + s2,
      videoEnd: s1 + s2 + vDur,
      sceneVenuesEnd: s1 + s2 + vDur + s4,
      totalDuration: total
    };
  }

  /**
   * Main recording entry point
   * @param {function} onProgress - callback(percent, message)
   */
  async exportVideo(onProgress) {
    if (onProgress) onProgress(5, 'Preparando imágenes, video y música...');
    await this.loadMedia();

    // 1. Prepare chosen audio track
    // User request: "haz que la musica que contiene el video animado sea tambien la que se imprime en el video de la invitacion"
    const videoHasAudio = Boolean(this.data.videoUrl && this.data.videoHasAudio !== false);
    if (videoHasAudio) {
      weddingAudio.setCustomAudio(this.data.videoUrl);
    } else {
      const chosenTrack = this.data.musicTrack || 'canon';
      if (chosenTrack === 'custom' && this.data.customAudioUrl) {
        weddingAudio.setCustomAudio(this.data.customAudioUrl);
      } else {
        weddingAudio.setTrack(chosenTrack);
      }
    }
    weddingAudio.setVolume(this.data.volume !== undefined ? this.data.volume : 0.75);

    let audioStream = null;
    try {
      audioStream = weddingAudio.getAudioStream();
      weddingAudio.play();
    } catch (e) {
      console.warn('Could not acquire audio stream for video:', e);
    }

    const videoStream = this.canvas.captureStream(this.fps);
    const combinedTracks = [...videoStream.getVideoTracks()];

    if (audioStream && audioStream.getAudioTracks().length > 0) {
      combinedTracks.push(audioStream.getAudioTracks()[0]);
    } else if (this.customVideo && typeof this.customVideo.captureStream === 'function') {
      try {
        const directStream = this.customVideo.captureStream();
        if (directStream && directStream.getAudioTracks().length > 0) {
          combinedTracks.push(directStream.getAudioTracks()[0]);
        }
      } catch (e) {
        console.warn('Direct customVideo captureStream notice:', e);
      }
    }

    const combinedStream = new MediaStream(combinedTracks);

    // Pick best MIME type supported
    const mimeTypes = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm'
    ];
    let selectedMime = 'video/webm';
    for (const mime of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mime)) {
        selectedMime = mime;
        break;
      }
    }

    const chunks = [];
    const recorder = new MediaRecorder(combinedStream, {
      mimeType: selectedMime,
      videoBitsPerSecond: 3500000 // 3.5 Mbps for crisp HD
    });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    const recordPromise = new Promise((resolve, reject) => {
      recorder.onstop = () => {
        const isMp4 = selectedMime.includes('mp4');
        const blob = new Blob(chunks, { type: selectedMime });
        const ext = isMp4 ? 'mp4' : 'mp4'; // saved as mp4 for universal mobile compatibility
        resolve({ blob, ext });
      };
      recorder.onerror = reject;
    });

    recorder.start(200);

    const totalFrames = Math.floor(this.fps * this.duration);
    const frameInterval = 1000 / this.fps;

    let frame = 0;
    let fadingOut = false;

    const renderLoop = async () => {
      return new Promise((resolve) => {
        const intervalId = setInterval(() => {
          if (frame >= totalFrames) {
            clearInterval(intervalId);
            resolve();
            return;
          }

          const currentTime = frame / this.fps;

          // Smoothly fade out music 1.8 seconds before the video ends!
          if (currentTime >= this.duration - 1.8 && !fadingOut) {
            fadingOut = true;
            weddingAudio.fadeOut(1.8);
          }

          this.renderSceneAtTime(currentTime);

          frame++;
          const percent = Math.min(98, Math.round((frame / totalFrames) * 90) + 5);
          if (onProgress && frame % 15 === 0) {
            const tl = this.getTimeline();
            let sceneText = 'Introducción elegante';
            if (currentTime >= tl.scene1End && currentTime < tl.scene2End) {
              sceneText = 'Nuestra historia de amor';
            } else if (this.hasCustomVideo && currentTime >= tl.videoStart && currentTime < tl.videoEnd) {
              sceneText = 'Reproduciendo tu video personalizado';
            } else if (currentTime >= (this.hasCustomVideo ? tl.videoEnd : tl.scene2End) && currentTime < tl.sceneVenuesEnd) {
              sceneText = 'Fecha y lugares de la boda';
            } else if (currentTime >= tl.sceneVenuesEnd) {
              sceneText = 'Confirmación de asistencia';
            }

            onProgress(percent, `Generando video animado: ${sceneText} (${Math.round(currentTime)}s / ${Math.round(this.duration)}s)...`);
          }
        }, frameInterval);
      });
    };

    await renderLoop();

    if (onProgress) onProgress(98, 'Empaquetando video en alta definición...');
    recorder.stop();
    weddingAudio.stop();

    if (this.customVideo) {
      try { this.customVideo.pause(); } catch (e) {}
    }

    if (combinedStream) {
      combinedStream.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
    }

    if (audioStream) {
      audioStream.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
    }

    const result = await recordPromise;
    if (onProgress) onProgress(100, '¡Video generado exitosamente!');

    const filename = `Invitacion_Boda_${this.sanitize(this.data.brideName)}_y_${this.sanitize(this.data.groomName)}.mp4`;
    this.downloadFile(result.blob, filename);
    result.filename = filename;
    return result;
  }

  renderSceneAtTime(t) {
    const tl = this.getTimeline();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Luxury background
    ctx.fillStyle = '#faf7f2';
    ctx.fillRect(0, 0, w, h);

    // Golden ambient gradient
    const grad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, h * 0.7);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.7, 'rgba(247, 241, 230, 0.9)');
    grad.addColorStop(1, 'rgba(235, 222, 202, 0.9)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle Gold Border
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    ctx.strokeStyle = '#c5a059';
    ctx.lineWidth = 1;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // Corner Ornaments
    this.drawCornerOrnaments(ctx, 40, 40, w - 80, h - 80);

    // Render Scenes based on timeline
    if (t < tl.scene1End) {
      this.renderScene1(t);
    } else if (t < tl.scene2End) {
      this.renderScene2(t - tl.scene1End);
    } else if (this.hasCustomVideo && t < tl.videoEnd) {
      this.renderSceneCustomVideo(t - tl.videoStart, this.customVideoDuration);
    } else if (t < tl.sceneVenuesEnd) {
      const venuesStart = this.hasCustomVideo ? tl.videoEnd : tl.scene2End;
      this.renderScene3(t - venuesStart);
    } else {
      this.renderScene4(t - tl.sceneVenuesEnd);
    }

    // Sparkles overlay
    this.drawSparkles(t);
  }

  drawCornerOrnaments(ctx, x, y, width, height) {
    ctx.save();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    const s = 30;

    // Top-left
    ctx.beginPath();
    ctx.moveTo(x, y + s);
    ctx.lineTo(x, y);
    ctx.lineTo(x + s, y);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.moveTo(x + width - s, y);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + width, y + s);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(x, y + height - s);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x + s, y + height);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(x + width - s, y + height);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x + width, y + height - s);
    ctx.stroke();

    ctx.restore();
  }

  drawSparkles(t) {
    const ctx = this.ctx;
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const px = (Math.sin(i * 123 + t * 1.5) * 0.5 + 0.5) * (this.width - 120) + 60;
      const py = (Math.cos(i * 87 + t * 1.2) * 0.5 + 0.5) * (this.height - 140) + 70;
      const alpha = Math.abs(Math.sin(t * 3 + i));

      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 55, ${alpha * 0.7})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#f5d77f';
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Fits a single line of text by dynamically reducing font size if it exceeds maxWidth.
   * Guarantees that names, dates and titles never overflow the screen.
   */
  drawFittedText(text, x, y, maxWidth, maxFontSize, fontFamily, fontStyle = '') {
    if (!text) return 0;
    const ctx = this.ctx;
    ctx.save();
    let fontSize = maxFontSize;
    const minFontSize = Math.max(12, Math.round(maxFontSize * 0.4));
    
    ctx.font = `${fontStyle ? fontStyle + ' ' : ''}${fontSize}px ${fontFamily}`;
    while (fontSize > minFontSize && ctx.measureText(text).width > maxWidth) {
      fontSize -= 1;
      ctx.font = `${fontStyle ? fontStyle + ' ' : ''}${fontSize}px ${fontFamily}`;
    }
    
    ctx.fillText(text, x, y);
    ctx.restore();
    return fontSize;
  }

  /**
   * Wraps multi-line text cleanly within maxWidth and centers it.
   * If any line is still too wide, automatically adjusts width so text fits screen.
   */
  drawWrappedText(text, x, startY, maxWidth, lineHeight, fontSize, color, fontString, maxLines = 4) {
    if (!text) return 0;
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = fontString;
    ctx.textAlign = 'center';

    const words = String(text).split(' ');
    const lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine ? currentLine + ' ' + words[i] : words[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }

    const renderLines = lines.slice(0, maxLines);
    if (lines.length > maxLines) {
      renderLines[maxLines - 1] += '...';
    }

    let y = startY;
    for (let j = 0; j < renderLines.length; j++) {
      const lineW = ctx.measureText(renderLines[j]).width;
      if (lineW > maxWidth) {
        ctx.save();
        const scale = maxWidth / lineW;
        ctx.translate(x, y);
        ctx.scale(scale, 1);
        ctx.fillText(renderLines[j], 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(renderLines[j], x, y);
      }
      y += lineHeight;
    }
    ctx.restore();
    return renderLines.length * lineHeight;
  }

  // Scene 1: Opening & Couple Names
  renderScene1(t) {
    const ctx = this.ctx;
    const w = this.width;
    const alpha = Math.min(1, t * 1.5);
    const lang = this.data.lang || 'es';
    const isEn = (lang === 'en');

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';

    // Small pre-header
    ctx.font = '600 20px "Montserrat", sans-serif';
    ctx.fillStyle = '#8c7653';
    ctx.letterSpacing = '6px';
    ctx.fillText(isEn ? 'OUR WEDDING' : 'NUESTRA BODA', w / 2, 280);

    // Monogram circle
    ctx.beginPath();
    ctx.arc(w / 2, 380, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#d4af37';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.stroke();

    ctx.font = 'italic 34px "Playfair Display", Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.letterSpacing = '0px';
    ctx.fillText(this.data.initials || 'G & O', w / 2, 392);

    // "Nos Casamos" / Blessing - safely wrapped so it never spills
    const greeting = getLocalizedValue('parentGreeting', this.data.parentGreeting, lang) || (isEn ? 'With the blessing of God and our families' : 'Con la bendición de Dios y de nuestras familias');
    this.drawWrappedText(greeting, w / 2, 475, 600, 26, 20, '#6e5e48', '300 20px "Montserrat", sans-serif', 2);

    // Calligraphy Names - fitted to screen
    ctx.fillStyle = '#2d251e';
    this.drawFittedText(this.data.brideName || 'Gina', w / 2, 595, 620, 68, '"Playfair Display", Georgia, serif', 'italic 700');

    ctx.font = 'italic 38px "Playfair Display", Georgia, serif';
    ctx.fillStyle = '#c5a059';
    ctx.fillText('&', w / 2, 665);

    ctx.fillStyle = '#2d251e';
    this.drawFittedText(this.data.groomName || 'One', w / 2, 750, 620, 68, '"Playfair Display", Georgia, serif', 'italic 700');

    // Date
    ctx.fillStyle = '#a17a3b';
    const weddingDate = getLocalizedValue('weddingDateText', this.data.weddingDateText, lang) || (isEn ? 'Friday, December 18, 2026' : 'Viernes 18 de Diciembre 2026');
    this.drawFittedText(weddingDate, w / 2, 855, 620, 22, '"Montserrat", sans-serif', '600');

    ctx.restore();
  }

  // Scene 2: Couple Photo & Romantic Quote
  renderScene2(t) {
    const ctx = this.ctx;
    const w = this.width;
    const alpha = Math.min(1, t * 1.5);
    const lang = this.data.lang || 'es';
    const isEn = (lang === 'en');

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';

    // Romantic Quote - cleanly wrapped in 2-3 lines so it fits the screen perfectly
    const quoteVal = getLocalizedValue('quote', this.data.quote, lang) || (isEn ? 'Love is not seen with the eyes, but with the soul.' : 'El amor no se mira con los ojos, sino con el alma.');
    const quoteText = `“${quoteVal}”`;
    this.drawWrappedText(quoteText, w / 2, 175, 620, 26, 19, '#8c7653', 'italic 19px "Playfair Display", Georgia, serif', 3);

    // Photo Box with Ken Burns zoom
    const boxW = 460;
    const boxH = 550;
    const boxX = (w - boxW) / 2;
    const boxY = 275;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.clip();

    if (this.coupleImage) {
      const zoom = 1 + (t * 0.02);
      const imgW = boxW * zoom;
      const imgH = boxH * zoom;
      const natW = this.coupleImage.naturalWidth || this.coupleImage.width || 1;
      const natH = this.coupleImage.naturalHeight || this.coupleImage.height || 1;
      const imgRatio = natW / natH;
      const boxRatio = boxW / boxH;

      let sx = 0, sy = 0, sw = natW, sh = natH;
      if (imgRatio > boxRatio) {
        sw = natH * boxRatio;
        sx = (natW - sw) / 2;
      } else {
        sh = natW / boxRatio;
        if (this.data.photoPosition === 'top') {
          sy = 0;
        } else if (this.data.photoPosition === 'bottom') {
          sy = natH - sh;
        } else {
          sy = (natH - sh) / 2;
        }
      }

      const offsetX = boxX - (imgW - boxW) / 2;
      const offsetY = boxY - (imgH - boxH) / 2;
      ctx.drawImage(this.coupleImage, sx, sy, sw, sh, offsetX, offsetY, imgW, imgH);
    } else {
      ctx.fillStyle = '#e8dec8';
      ctx.fillRect(boxX, boxY, boxW, boxH);
    }
    ctx.restore();

    // Frame
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.stroke();

    // Names below photo - fitted
    ctx.fillStyle = '#2d251e';
    this.drawFittedText(`${this.data.brideName} & ${this.data.groomName}`, w / 2, 885, 620, 34, '"Playfair Display", serif', '700');

    ctx.fillStyle = '#6e5e48';
    this.drawFittedText(isEn ? 'We want you to be part of our big day!' : '¡Queremos que seas parte de nuestro gran día!', w / 2, 930, 620, 19, '"Montserrat", sans-serif', '300');

    ctx.restore();
  }

  // Scene 3 (Personalized Video Scene): Highlights the user's custom video or moments slideshow
  renderSceneCustomVideo(t, duration) {
    const ctx = this.ctx;
    const w = this.width;
    const alpha = Math.min(1, t * 1.5);
    const lang = this.data.lang || 'es';
    const isEn = (lang === 'en');

    ctx.save();
    ctx.globalAlpha = alpha;

    // Start video playback if entering scene
    if (this.customVideo && !this.videoStarted) {
      try {
        this.customVideo.muted = true; // audio is piped cleanly through recording engine
        this.customVideo.currentTime = 0;
        this.customVideo.play().catch(() => {});
      } catch (e) {}
      this.videoStarted = true;
    }

    // Loop video smoothly if shorter than scene duration
    if (this.customVideo && this.customVideo.duration > 0) {
      if (this.customVideo.currentTime >= this.customVideo.duration - 0.2) {
        this.customVideo.currentTime = 0;
        this.customVideo.play().catch(() => {});
      }
    }

    // Header
    ctx.font = '600 20px "Montserrat", sans-serif';
    ctx.fillStyle = '#8c7653';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '5px';
    ctx.fillText(isEn ? 'OUR MOMENTS' : 'NUESTROS MOMENTOS', w / 2, 175);

    ctx.font = 'italic 34px "Playfair Display", Georgia, serif';
    ctx.fillStyle = '#2d251e';
    ctx.letterSpacing = '1px';
    ctx.fillText(isEn ? 'A moment of eternal love' : 'Un instante de amor eterno', w / 2, 220);

    // Video Box Dimensions - fits cleanly on vertical HD
    const boxW = 580;
    const boxH = 740;
    const boxX = (w - boxW) / 2;
    const boxY = 250;

    // Draw video inside rounded rectangle with aspect-containment
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.clip();

    ctx.fillStyle = '#0a0806';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    if (this.customVideo && this.customVideo.readyState >= 2) {
      const natW = this.customVideo.videoWidth || 640;
      const natH = this.customVideo.videoHeight || 360;
      const imgRatio = natW / natH;
      const boxRatio = boxW / boxH;

      // Ambient subtle glow
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.drawImage(this.customVideo, boxX - 40, boxY - 40, boxW + 80, boxH + 80);
      ctx.restore();

      // Perfect aspect fit (object-fit: contain)
      let dw, dh, dx, dy;
      if (imgRatio > boxRatio) {
        dw = boxW;
        dh = boxW / imgRatio;
        dx = boxX;
        dy = boxY + (boxH - dh) / 2;
      } else {
        dh = boxH;
        dw = boxH * imgRatio;
        dx = boxX + (boxW - dw) / 2;
        dy = boxY;
      }
      ctx.drawImage(this.customVideo, dx, dy, dw, dh);
    } else if (this.slideshowPhotos && this.slideshowPhotos.length > 0) {
      const slideDuration = duration / this.slideshowPhotos.length;
      const photoIdx = Math.min(this.slideshowPhotos.length - 1, Math.floor(t / slideDuration));
      const photoItem = this.slideshowPhotos[photoIdx];
      const imgEl = photoItem.imgElement;
      if (imgEl) {
        const natW = imgEl.naturalWidth || imgEl.width || 800;
        const natH = imgEl.naturalHeight || imgEl.height || 600;
        const imgRatio = natW / natH;
        const boxRatio = boxW / boxH;

        // Ambient subtle background
        ctx.save();
        ctx.globalAlpha = 0.25;
        ctx.drawImage(imgEl, boxX - 40, boxY - 40, boxW + 80, boxH + 80);
        ctx.restore();

        // Gentle Ken Burns subtle drift
        const slideProgress = (t % slideDuration) / slideDuration;
        const scale = 1.0 + Math.sin(slideProgress * Math.PI) * 0.04;

        let dw, dh, dx, dy;
        if (imgRatio > boxRatio) {
          dw = boxW * scale;
          dh = (boxW / imgRatio) * scale;
          dx = boxX - (dw - boxW) / 2;
          dy = boxY + (boxH - dh) / 2;
        } else {
          dh = boxH * scale;
          dw = (boxH * imgRatio) * scale;
          dx = boxX + (boxW - dw) / 2;
          dy = boxY - (dh - boxH) / 2;
        }
        ctx.drawImage(imgEl, dx, dy, dw, dh);

        if (photoItem.caption) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
          ctx.fillRect(boxX, boxY + boxH - 65, boxW, 65);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          this.drawFittedText(photoItem.caption, w / 2, boxY + boxH - 25, boxW - 40, 22, '"Playfair Display", serif', 'italic');
        }
      }
    } else if (this.coupleImage) {
      const natW = this.coupleImage.naturalWidth || 800;
      const natH = this.coupleImage.naturalHeight || 600;
      const imgRatio = natW / natH;
      const boxRatio = boxW / boxH;
      let dw, dh, dx, dy;
      if (imgRatio > boxRatio) {
        dw = boxW; dh = boxW / imgRatio;
        dx = boxX; dy = boxY + (boxH - dh) / 2;
      } else {
        dh = boxH; dw = boxH * imgRatio;
        dx = boxX + (boxW - dw) / 2; dy = boxY;
      }
      ctx.drawImage(this.coupleImage, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = '#e8dec8';
      ctx.fillRect(boxX, boxY, boxW, boxH);
    }
    ctx.restore();

    // Golden frame border
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.stroke();

    ctx.strokeStyle = '#e6d5b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(boxX - 6, boxY - 6, boxW + 12, boxH + 12, 24);
    ctx.stroke();

    // Monogram & Couple Inscription below - fitted
    ctx.fillStyle = '#2d251e';
    ctx.textAlign = 'center';
    this.drawFittedText(`${this.data.brideName} & ${this.data.groomName}`, w / 2, 1040, 620, 34, '"Playfair Display", Georgia, serif', '700');

    ctx.fillStyle = '#8c7653';
    this.drawFittedText(isEn ? '“Every second by your side is our greatest gift”' : '“Cada segundo a tu lado es nuestro mayor regalo”', w / 2, 1085, 620, 19, '"Playfair Display", Georgia, serif', 'italic');

    ctx.restore();
  }

  // Scene 4: Date, Time & Venue Details
  renderScene3(t) {
    const ctx = this.ctx;
    const w = this.width;
    const alpha = Math.min(1, t * 1.5);
    const lang = this.data.lang || 'es';
    const isEn = (lang === 'en');

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';

    ctx.font = '600 22px "Montserrat", sans-serif';
    ctx.fillStyle = '#a17a3b';
    ctx.fillText(isEn ? 'WHERE & WHEN' : 'DONDE & CUANDO', w / 2, 220);

    // Big Date Box
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(80, 270, w - 160, 160, 16);
    ctx.fill();
    ctx.strokeStyle = '#e6d5b8';
    ctx.lineWidth = 2;
    ctx.stroke();

    const weddingDate = getLocalizedValue('weddingDateText', this.data.weddingDateText, lang) || (isEn ? 'Friday, December 18, 2026' : 'Viernes 18 de Diciembre 2026');
    ctx.fillStyle = '#2d251e';
    this.drawFittedText(weddingDate, w / 2, 340, w - 200, 36, '"Playfair Display", serif', '700');

    ctx.fillStyle = '#c5a059';
    this.drawFittedText(`${isEn ? 'Time: ' : 'Hora: '}${this.data.ceremonyTime || '11:00 am'}`, w / 2, 395, w - 200, 22, '"Montserrat", sans-serif', '500');

    // Ceremony Box
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(80, 480, w - 160, 210, 16);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.stroke();

    ctx.font = '700 22px "Montserrat", sans-serif';
    ctx.fillStyle = '#2d251e';
    ctx.fillText(isEn ? '⛪ RELIGIOUS CEREMONY' : '⛪ CEREMONIA RELIGIOSA', w / 2, 530);

    ctx.fillStyle = '#a17a3b';
    this.drawFittedText(this.data.ceremonyPlace || 'Church of the Annunciation', w / 2, 580, w - 200, 24, '"Playfair Display", serif', '600');

    ctx.fillStyle = '#6e5e48';
    this.drawFittedText(this.data.ceremonyAddress || '105 Main St, Shelbyville, KY 40065', w / 2, 620, w - 200, 18, '"Montserrat", sans-serif', '400');
    
    ctx.fillStyle = '#6e5e48';
    ctx.font = '400 18px "Montserrat", sans-serif';
    ctx.fillText(`${isEn ? 'Time: ' : 'Hora: '}${this.data.ceremonyTime || '11:00 am'}`, w / 2, 655);

    // Reception Box
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(80, 730, w - 160, 210, 16);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.stroke();

    ctx.font = '700 22px "Montserrat", sans-serif';
    ctx.fillStyle = '#2d251e';
    ctx.fillText(isEn ? '🥂 RECEPTION & BANQUET' : '🥂 RECEPCIÓN & BANQUETE', w / 2, 780);

    ctx.fillStyle = '#a17a3b';
    this.drawFittedText(this.data.receptionPlace || 'Shelby Nutricion', w / 2, 830, w - 200, 24, '"Playfair Display", serif', '600');

    ctx.fillStyle = '#6e5e48';
    this.drawFittedText(this.data.receptionAddress || '205 Midland Blvd. Shelbyville KY 40065', w / 2, 870, w - 200, 18, '"Montserrat", sans-serif', '400');
    
    ctx.fillStyle = '#6e5e48';
    ctx.font = '400 18px "Montserrat", sans-serif';
    ctx.fillText(`${isEn ? 'Time: ' : 'Hora: '}${this.data.receptionTime || '5:00 pm'}`, w / 2, 905);

    // Dress Code
    ctx.fillStyle = '#8c7653';
    const dressVal = getLocalizedValue('dressCode', this.data.dressCode, lang) || (isEn ? 'Black Tie / Formal' : 'Formal Riguroso');
    this.drawFittedText(`${isEn ? 'DRESS CODE: ' : 'CÓDIGO DE VESTIMENTA: '}${dressVal.toUpperCase()}`, w / 2, 1020, w - 100, 19, '"Montserrat", sans-serif', '600');

    ctx.restore();
  }

  // Scene 5: RSVP & Public Website QR Code
  renderScene4(t) {
    const ctx = this.ctx;
    const w = this.width;
    const alpha = Math.min(1, t * 1.5);
    const lang = this.data.lang || 'es';
    const isEn = (lang === 'en');

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';

    ctx.font = 'italic 46px "Playfair Display", Georgia, serif';
    ctx.fillStyle = '#2d251e';
    ctx.fillText(isEn ? 'See you there!' : '¡Te esperamos!', w / 2, 195);

    ctx.font = '300 20px "Montserrat", sans-serif';
    ctx.fillStyle = '#6e5e48';
    this.drawFittedText(isEn ? 'Your presence will make this day unforgettable' : 'Tu presencia hará este día inolvidable', w / 2, 235, 620, 20, '"Montserrat", sans-serif', '300');

    // Grand Card (RSVP + QR Code)
    const cardW = 580;
    const cardH = 750;
    const cardX = (w - cardW) / 2;
    const cardY = 265;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 20);
    ctx.fill();

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = '#e6d5b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cardX - 5, cardY - 5, cardW + 10, cardH + 10, 24);
    ctx.stroke();

    // Section 1: Confirmation details
    ctx.font = '700 22px "Montserrat", sans-serif';
    ctx.fillStyle = '#2d251e';
    ctx.letterSpacing = '2px';
    this.drawFittedText(isEn ? 'CONFIRM RSVP' : 'CONFIRMAR ASISTENCIA', w / 2, 320, 500, 22, '"Montserrat", sans-serif', '700');

    ctx.font = '400 17px "Montserrat", sans-serif';
    ctx.fillStyle = '#6e5e48';
    ctx.letterSpacing = '0px';
    this.drawFittedText(isEn ? 'Please confirm before ' : 'Favor de confirmar antes del', w / 2, 360, 500, 17, '"Montserrat", sans-serif', '400');

    ctx.fillStyle = '#c5a059';
    const rsvpVal = getLocalizedValue('rsvpDeadline', this.data.rsvpDeadline, lang) || (isEn ? 'December 05, 2026' : '05 Diciembre de 2026');
    this.drawFittedText(rsvpVal, w / 2, 395, 520, 21, '"Montserrat", sans-serif', '700');

    ctx.fillStyle = '#25D366';
    this.drawFittedText(`📱 WhatsApp: ${this.data.whatsappPhone || '+52 55 1234 5678'}`, w / 2, 440, 520, 18, '"Montserrat", sans-serif', '600');

    // Divider line with gold ornament
    ctx.strokeStyle = '#e0d5c1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cardX + 40, 480);
    ctx.lineTo(cardX + cardW - 40, 480);
    ctx.stroke();

    ctx.fillStyle = '#d4af37';
    ctx.font = '16px serif';
    ctx.fillText('❖', w / 2, 485);

    // Section 2: QR Code to Public Website
    ctx.fillStyle = '#8c7653';
    this.drawFittedText(isEn ? 'DIGITAL INVITATION ONLINE' : 'INVITACIÓN DIGITAL EN LÍNEA', w / 2, 520, 500, 17, '"Montserrat", sans-serif', '700');

    ctx.fillStyle = '#6e5e48';
    this.drawFittedText(isEn ? 'Scan with your mobile camera:' : 'Escanea con la cámara de tu celular:', w / 2, 548, 500, 15, '"Montserrat", sans-serif', '400');

    // Draw QR Code
    const qrSize = 240;
    const qrX = (w - qrSize) / 2;
    const qrY = 570;

    if (this.qrImg) {
      // Subtle gold frame behind QR
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);

      ctx.drawImage(this.qrImg, qrX, qrY, qrSize, qrSize);
    } else {
      ctx.fillStyle = '#f0ebe1';
      ctx.fillRect(qrX, qrY, qrSize, qrSize);
      ctx.fillStyle = '#8c7653';
      ctx.font = '14px sans-serif';
      ctx.fillText(isEn ? 'Wedding QR Code' : 'Código QR de Invitación', w / 2, qrY + qrSize / 2);
    }

    // Website Link & QR section below QR
    const websiteUrl = this.data.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
    const linkPillW = 540;
    const linkPillH = 46;
    const linkPillX = (w - linkPillW) / 2;
    const linkPillY = 835;

    // Golden highlighted pill container
    ctx.fillStyle = 'rgba(212, 175, 55, 0.1)';
    ctx.beginPath();
    ctx.roundRect(linkPillX, linkPillY, linkPillW, linkPillH, 23);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Prominent full website link
    ctx.fillStyle = '#1a140a';
    this.drawFittedText(`🌐 ${websiteUrl}`, w / 2, linkPillY + 29, linkPillW - 30, 18, '"Montserrat", sans-serif', '700');

    ctx.fillStyle = '#8c7653';
    this.drawFittedText(isEn ? '🔗 Visit our website or scan the QR code above' : '🔗 Visita nuestra página web o escanea el código QR', w / 2, 905, 540, 14, '"Montserrat", sans-serif', '600');

    ctx.fillStyle = '#a17a3b';
    this.drawFittedText(isEn ? 'Photos · RSVP Confirmation · Google Maps Venues' : 'Fotos · Confirmación RSVP · Ubicaciones en Google Maps', w / 2, 930, 540, 12.5, '"Montserrat", sans-serif', '400');

    // Signature
    ctx.fillStyle = '#d4af37';
    this.drawFittedText(`${this.data.brideName} & ${this.data.groomName}`, w / 2, 1075, 640, 50, '"Playfair Display", Georgia, serif', 'italic 700');

    ctx.fillStyle = '#8c7653';
    this.drawFittedText(isEn ? 'Thank you for celebrating our love!' : '¡Gracias por celebrar nuestro amor!', w / 2, 1125, 620, 18, '"Montserrat", sans-serif', '400');

    ctx.restore();
  }

  downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
  }

  sanitize(str) {
    return (str || 'Boda').replace(/[^a-zA-Z0-9]/g, '_');
  }
}
