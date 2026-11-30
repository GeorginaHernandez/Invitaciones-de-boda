/**
 * Slideshow Video Creator for Wedding Invitations
 * Takes multiple user-uploaded photos, adds captions, Ken Burns cinematic transitions,
 * floating particle overlays, and background wedding music, exporting to MP4 video.
 */

import { weddingAudio } from './audio.js';
import QRCode from 'qrcode';

export class WeddingSlideshowCreator {
  constructor(options = {}) {
    this.photos = []; // array of { id, url, imgElement, caption }
    this.musicTrack = options.musicTrack || 'canon';
    this.transitionDuration = 0.8; // seconds for crossfade
    this.slideDuration = 4.5; // seconds per photo
    this.width = 720;
    this.height = 1280;
    this.fps = 30;
    this.brideName = options.brideName || 'Gina';
    this.groomName = options.groomName || 'One';
    this.publicWebsiteUrl = options.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
    this.targetDuration = options.targetDuration || 150;
    this.qrImg = null;
  }

  async addPhotosFromFiles(fileList) {
    const promises = Array.from(fileList).map(file => {
      return new Promise((resolve) => {
        if (!file.type.startsWith('image/')) return resolve(null);
        const reader = new FileReader();
        reader.onload = (e) => {
          const url = e.target.result;
          const img = new Image();
          img.onload = () => {
            resolve({
              id: 'photo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
              url,
              imgElement: img,
              caption: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')
            });
          };
          img.onerror = () => resolve(null);
          img.src = url;
        };
        reader.readAsDataURL(file);
      });
    });

    const newPhotos = (await Promise.all(promises)).filter(p => p !== null);
    this.photos.push(...newPhotos);
    return this.photos;
  }

  addPhotoByUrl(url, caption = '') {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const item = {
          id: 'photo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
          url,
          imgElement: img,
          caption: caption || 'Nuestro Momento'
        };
        this.photos.push(item);
        resolve(item);
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  removePhoto(id) {
    this.photos = this.photos.filter(p => p.id !== id);
    return this.photos;
  }

  movePhoto(fromIndex, toIndex) {
    if (fromIndex < 0 || fromIndex >= this.photos.length || toIndex < 0 || toIndex >= this.photos.length) {
      return this.photos;
    }
    const item = this.photos.splice(fromIndex, 1)[0];
    this.photos.splice(toIndex, 0, item);
    return this.photos;
  }

  updateCaption(id, caption) {
    const p = this.photos.find(photo => photo.id === id);
    if (p) p.caption = caption;
  }

  getTotalDuration() {
    if (this.photos.length === 0) return 0;
    const introDuration = 3.5;
    const outroDuration = 8.5; // gives ample time to view & scan QR code
    if (this.targetDuration && this.targetDuration > 20) {
      this.slideDuration = Math.max(3.5, (this.targetDuration - (introDuration + outroDuration)) / this.photos.length);
      return this.targetDuration;
    }
    const slidesTime = this.photos.length * this.slideDuration;
    return introDuration + slidesTime + outroDuration;
  }

  /**
   * Render single frame onto a canvas
   */
  renderFrame(ctx, currentTime, totalTime) {
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Warm luxury dark wedding background
    ctx.fillStyle = '#14110e';
    ctx.fillRect(0, 0, w, h);

    const introDuration = 3.5;
    const outroDuration = 8.5;
    const slidesStart = introDuration;
    const slidesEnd = totalTime - outroDuration;

    if (currentTime < introDuration) {
      // Intro scene: Monogram & Title
      this.renderIntro(ctx, currentTime, introDuration);
    } else if (currentTime >= slidesEnd) {
      // Outro scene: Save the Date & Wedding invitation with QR code
      this.renderOutro(ctx, currentTime - slidesEnd, outroDuration);
    } else {
      // Slideshow photos with cross-fade and Ken Burns
      const timeInSlides = currentTime - slidesStart;
      this.renderSlides(ctx, timeInSlides);
    }

    // Overlay gold sparkles
    this.renderParticleOverlays(ctx, currentTime);
  }

  /**
   * Helper: Scales down font size dynamically so text always fits maxWidth
   */
  drawFittedText(ctx, text, x, y, maxWidth, maxFontSize = 32, fontFamily = '"Montserrat", sans-serif', fontStyle = '') {
    if (!text) return maxFontSize;
    let fontSize = maxFontSize;
    ctx.font = `${fontStyle ? fontStyle + ' ' : ''}${fontSize}px ${fontFamily}`;
    let measured = ctx.measureText(text).width;
    while (measured > maxWidth && fontSize > 11) {
      fontSize -= 1;
      ctx.font = `${fontStyle ? fontStyle + ' ' : ''}${fontSize}px ${fontFamily}`;
      measured = ctx.measureText(text).width;
    }
    ctx.fillText(text, x, y);
    return fontSize;
  }

  /**
   * Helper: Multi-line text wrapping helper
   */
  drawWrappedText(ctx, text, x, startY, maxWidth, lineHeight, fontSize = 20, color = '#ffffff', fontString = null, maxLines = 4) {
    if (!text) return startY;
    ctx.save();
    if (color) ctx.fillStyle = color;
    if (fontString) {
      ctx.font = fontString;
    } else {
      ctx.font = `italic ${fontSize}px "Playfair Display", Georgia, serif`;
    }
    const words = String(text).split(' ');
    let lines = [];
    let currentLine = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = currentLine + (currentLine ? ' ' : '') + words[n];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push(currentLine);
        currentLine = words[n];
        if (lines.length >= maxLines) break;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine && lines.length < maxLines) {
      lines.push(currentLine);
    }
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, startY + (i * lineHeight));
    }
    ctx.restore();
    return startY + (lines.length * lineHeight);
  }

  renderIntro(ctx, t, duration) {
    const w = this.width;
    const h = this.height;
    const progress = t / duration;
    const alpha = Math.min(1, Math.sin(progress * Math.PI) * 1.5);

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    // Golden ambient radial
    const grad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, h * 0.6);
    grad.addColorStop(0, 'rgba(212, 175, 55, 0.25)');
    grad.addColorStop(1, 'rgba(20, 17, 14, 0.95)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Ornate Border
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4af37';
    ctx.letterSpacing = '6px';
    this.drawFittedText(ctx, 'NUESTRA HISTORIA', w / 2, h / 2 - 120, w - 120, 20, '"Montserrat", sans-serif', '600');

    ctx.fillStyle = '#ffffff';
    ctx.letterSpacing = '0px';
    this.drawFittedText(ctx, `${this.brideName} & ${this.groomName}`, w / 2, h / 2, w - 120, 72, '"Great Vibes", cursive', 'italic');

    ctx.fillStyle = '#e8dec8';
    this.drawFittedText(ctx, 'Cada momento nos trajo hasta este día...', w / 2, h / 2 + 70, w - 120, 22, '"Montserrat", sans-serif', '300');

    ctx.restore();
  }

  renderSlides(ctx, timeInSlides) {
    if (this.photos.length === 0) return;

    const w = this.width;
    const h = this.height;
    const slideDuration = this.slideDuration;
    const currentSlideIndex = Math.floor(timeInSlides / slideDuration);
    const slideTime = timeInSlides % slideDuration;

    const currentPhoto = this.photos[Math.min(currentSlideIndex, this.photos.length - 1)];
    const nextPhoto = this.photos[Math.min(currentSlideIndex + 1, this.photos.length - 1)];

    const drawPhotoItem = (photo, tProgress, opacity = 1) => {
      if (!photo || !photo.imgElement) return;

      ctx.save();
      ctx.globalAlpha = opacity;

      // Ken Burns zoom: scale 1.0 -> 1.12
      const scale = 1.0 + (tProgress * 0.12);
      const natW = photo.imgElement.naturalWidth || photo.imgElement.width || 800;
      const natH = photo.imgElement.naturalHeight || photo.imgElement.height || 600;

      // Fit into frame (center crop cover)
      const targetW = w * scale;
      const targetH = h * scale;

      const imgRatio = natW / natH;
      const frameRatio = w / h;

      let sx = 0, sy = 0, sw = natW, sh = natH;
      if (imgRatio > frameRatio) {
        sw = natH * frameRatio;
        sx = (natW - sw) / 2;
      } else {
        sh = natW / frameRatio;
        sy = (natH - sh) * 0.25; // slightly higher to keep faces
      }

      const dx = (w - targetW) / 2;
      const dy = (h - targetH) / 2;

      ctx.drawImage(photo.imgElement, sx, sy, sw, sh, dx, dy, targetW, targetH);

      // Vignette shadow
      const vig = ctx.createLinearGradient(0, h * 0.65, 0, h);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Top subtle shadow
      const topVig = ctx.createLinearGradient(0, 0, 0, 160);
      topVig.addColorStop(0, 'rgba(0,0,0,0.6)');
      topVig.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topVig;
      ctx.fillRect(0, 0, w, 160);

      // Photo index badge
      ctx.font = '600 15px "Montserrat", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(`Foto ${currentSlideIndex + 1} de ${this.photos.length}`, 40, 60);

      // Caption Box at bottom
      if (photo.caption) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 10;
        this.drawFittedText(ctx, photo.caption, w / 2, h - 90, w - 100, 34, '"Playfair Display", Georgia, serif', 'italic');
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    };

    const isCrossfading = slideTime > (slideDuration - this.transitionDuration) && currentSlideIndex < this.photos.length - 1;

    if (isCrossfading) {
      // Draw current photo
      const crossProgress = (slideTime - (slideDuration - this.transitionDuration)) / this.transitionDuration;
      drawPhotoItem(currentPhoto, slideTime / slideDuration, 1);
      // Blend next photo on top
      drawPhotoItem(nextPhoto, crossProgress * 0.2, crossProgress);
    } else {
      drawPhotoItem(currentPhoto, slideTime / slideDuration, 1);
    }
  }

  renderOutro(ctx, t, duration) {
    const w = this.width;
    const h = this.height;
    const progress = t / duration;
    const alpha = Math.min(1, Math.sin(progress * Math.PI) * 1.5);

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    const grad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, h * 0.6);
    grad.addColorStop(0, 'rgba(212, 175, 55, 0.3)');
    grad.addColorStop(1, 'rgba(20, 17, 14, 0.98)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Ornate Border
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4af37';
    this.drawFittedText(ctx, `${this.brideName} & ${this.groomName}`, w / 2, 280, w - 100, 68, '"Great Vibes", cursive', 'italic');

    ctx.fillStyle = '#ffffff';
    ctx.letterSpacing = '4px';
    this.drawFittedText(ctx, '¡NOS CASAMOS!', w / 2, 350, w - 120, 24, '"Montserrat", sans-serif', '600');

    ctx.fillStyle = '#f5e6be';
    ctx.letterSpacing = '0px';
    this.drawFittedText(ctx, 'Nuestra mayor alegría es celebrar contigo.', w / 2, 400, w - 100, 24, '"Playfair Display", Georgia, serif', 'italic');

    // QR Code to Public Website card
    const qrCardW = 460;
    const qrCardH = 480;
    const qrCardX = (w - qrCardW) / 2;
    const qrCardY = 460;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.roundRect(qrCardX, qrCardY, qrCardW, qrCardH, 18);
    ctx.fill();

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#8c7653';
    ctx.letterSpacing = '2px';
    this.drawFittedText(ctx, 'INVITACIÓN DIGITAL INTERACTIVA', w / 2, 510, qrCardW - 40, 16, '"Montserrat", sans-serif', '700');

    ctx.fillStyle = '#5c4e3e';
    ctx.letterSpacing = '0px';
    this.drawFittedText(ctx, 'Escanea con tu celular para entrar:', w / 2, 538, qrCardW - 40, 14, '"Montserrat", sans-serif', '400');

    const qrSize = 220;
    const qrX = (w - qrSize) / 2;
    const qrY = 560;

    if (this.qrImg) {
      ctx.drawImage(this.qrImg, qrX, qrY, qrSize, qrSize);
    }

    // Website Link & QR section below QR
    const websiteUrl = this.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
    const linkPillW = qrCardW - 20;
    const linkPillH = 46;
    const linkPillX = (w - linkPillW) / 2;
    const linkPillY = 805;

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
    this.drawFittedText(ctx, `🌐 ${websiteUrl}`, w / 2, linkPillY + 29, linkPillW - 20, 17.5, '"Montserrat", sans-serif', '700');

    ctx.fillStyle = '#8c7653';
    this.drawFittedText(ctx, '🔗 Visita nuestra página web o escanea el código QR', w / 2, 875, qrCardW - 20, 13, '"Montserrat", sans-serif', '600');

    ctx.fillStyle = '#d4af37';
    this.drawFittedText(ctx, '¡Te esperamos!', w / 2, 925, qrCardW - 30, 36, '"Great Vibes", cursive', 'italic');

    ctx.fillStyle = '#d4af37';
    this.drawFittedText(ctx, '✨ Guardado para siempre en nuestros corazones ✨', w / 2, 1020, w - 80, 18, '"Montserrat", sans-serif', '400');

    ctx.restore();
  }

  renderParticleOverlays(ctx, t) {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const px = (Math.sin(i * 91 + t * 1.2) * 0.5 + 0.5) * (this.width - 80) + 40;
      const py = (Math.cos(i * 67 + t * 0.9) * 0.5 + 0.5) * (this.height - 100) + 50;
      const alpha = Math.abs(Math.sin(t * 2.5 + i));

      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 215, 127, ${alpha * 0.6})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#f5d77f';
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Exports the entire slideshow to an MP4 video file
   */
  async exportVideo(onProgress) {
    if (this.photos.length === 0) {
      throw new Error('Agrega al menos una fotografía para generar el video.');
    }

    // Generate QR code for outro
    try {
      const qrDataUrl = await QRCode.toDataURL(this.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com', {
        width: 320,
        margin: 1,
        color: { dark: '#1a140a', light: '#ffffff' }
      });
      const img = new Image();
      img.src = qrDataUrl;
      await new Promise(r => { img.onload = r; img.onerror = r; });
      this.qrImg = img;
    } catch (e) {
      console.warn('QR generation notice for slideshow:', e);
    }

    const totalDuration = this.getTotalDuration();
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    const ctx = canvas.getContext('2d');

    if (onProgress) onProgress(5, 'Sincronizando música y preparando fotos...');

    // Configure audio track if specific track selected
    if (this.musicTrack && this.musicTrack !== 'same') {
      weddingAudio.setTrack(this.musicTrack);
    }

    // Acquire audio stream
    let audioStream = null;
    try {
      audioStream = weddingAudio.getAudioStream();
      weddingAudio.play();
    } catch (e) {
      console.warn('Audio capture for slideshow:', e);
    }

    const videoStream = canvas.captureStream(this.fps);
    const combinedTracks = [...videoStream.getVideoTracks()];

    if (audioStream && audioStream.getAudioTracks().length > 0) {
      combinedTracks.push(audioStream.getAudioTracks()[0]);
    }

    const combinedStream = new MediaStream(combinedTracks);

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
      videoBitsPerSecond: 3500000
    });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const recordPromise = new Promise((resolve, reject) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: selectedMime });
        const videoUrl = URL.createObjectURL(blob);
        resolve({ blob, videoUrl, ext: 'mp4' });
      };
      recorder.onerror = reject;
    });

    recorder.start(200);

    const totalFrames = Math.floor(this.fps * totalDuration);
    const frameInterval = 1000 / this.fps;
    let frame = 0;
    let fadingOut = false;

    await new Promise((resolve) => {
      const intervalId = setInterval(() => {
        if (frame >= totalFrames) {
          clearInterval(intervalId);
          resolve();
          return;
        }

        const currentTime = frame / this.fps;

        // Smoothly fade out music 1.8 seconds before the video ends!
        if (currentTime >= totalDuration - 1.8 && !fadingOut) {
          fadingOut = true;
          weddingAudio.fadeOut(1.8);
        }

        this.renderFrame(ctx, currentTime, totalDuration);

        frame++;
        const percent = Math.min(98, Math.round((frame / totalFrames) * 90) + 5);
        if (onProgress && frame % 15 === 0) {
          onProgress(percent, `Renderizando video con fotos: ${Math.round(currentTime)}s / ${Math.round(totalDuration)}s...`);
        }
      }, frameInterval);
    });

    if (onProgress) onProgress(98, 'Empaquetando video final en alta definición...');
    recorder.stop();
    weddingAudio.stop();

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
    if (onProgress) onProgress(100, '¡Video con fotos generado exitosamente!');

    // Trigger download
    const filename = `Video_Recuerdos_${this.brideName}_y_${this.groomName}.mp4`;
    const a = document.createElement('a');
    a.href = result.videoUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
    }, 1000);

    return result;
  }
}
