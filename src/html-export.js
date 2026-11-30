/**
 * Standalone HTML Invitation Exporter
 * Bundles the complete interactive animated invitation into a single self-contained .html file.
 * Requires NO web server - can be opened by double clicking in any browser on PC or mobile.
 */

export class StandaloneHtmlExporter {
  constructor(data) {
    this.data = data;
  }

  async toBase64(url) {
    if (!url) return null;
    if (typeof url === 'string' && url.startsWith('data:')) return url;
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = () => resolve(url);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.warn('Could not convert asset to base64:', url, e);
      return url;
    }
  }

  async exportHtml(autoSave = true) {
    const couplePhotoBase64 = (await this.toBase64(this.data.couplePhotoUrl || '/assets/couple.jpg')) || '';
    const videoBase64 = this.data.videoUrl ? await this.toBase64(this.data.videoUrl) : null;
    const audioBase64 = this.data.customAudioUrl ? await this.toBase64(this.data.customAudioUrl) : null;

    const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nuestra Boda - ${this.escapeHtml(this.data.brideName)} & ${this.escapeHtml(this.data.groomName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Great+Vibes&family=Montserrat:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  <style>
    :root {
      --gold-primary: #d4af37;
      --gold-light: #f5e6be;
      --gold-dark: #997a22;
      --cream-bg: #faf7f2;
      --text-dark: #2d251e;
      --text-muted: #6e5e48;
      --card-bg: rgba(255, 255, 255, 0.95);
      --font-serif: 'Playfair Display', Georgia, serif;
      --font-calligraphy: 'Great Vibes', cursive;
      --font-sans: 'Montserrat', sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: #1a1614;
      font-family: var(--font-sans);
      color: var(--text-dark);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 16px;
      overflow-x: hidden;
    }

    #particles-canvas {
      position: fixed;
      top: 0; left: 0; width: 100%; height: 100%;
      pointer-events: none;
      z-index: 100;
    }

    .invitation-wrapper {
      width: 100%;
      max-width: 480px;
      position: relative;
      perspective: 1000px;
    }

    /* Envelope Opening Experience */
    .envelope-screen {
      position: relative;
      width: 100%;
      background: #2a221d;
      border-radius: 20px;
      padding: 40px 24px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.5);
      border: 1px solid rgba(212, 175, 55, 0.3);
      text-align: center;
      transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .envelope-screen.opened {
      transform: translateY(-40px) scale(0.9);
      opacity: 0;
      pointer-events: none;
      display: none;
    }

    .wax-seal-btn {
      width: 110px;
      height: 110px;
      margin: 30px auto;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #f5d77f, #d4af37 60%, #997a22);
      box-shadow: 0 10px 25px rgba(212, 175, 55, 0.4), inset 0 2px 4px rgba(255,255,255,0.6);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border: none;
      transition: all 0.3s ease;
      position: relative;
    }

    .wax-seal-btn:hover {
      transform: scale(1.08);
      box-shadow: 0 15px 35px rgba(212, 175, 55, 0.6);
    }

    .wax-seal-btn .monogram {
      font-family: var(--font-serif);
      font-size: 26px;
      font-style: italic;
      color: #fff;
      text-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }

    .envelope-title {
      font-family: 'Cinzel', serif;
      font-size: 15px;
      letter-spacing: 4px;
      color: var(--gold-light);
      margin-bottom: 12px;
    }

    .envelope-names {
      font-family: var(--font-calligraphy);
      font-size: 42px;
      color: #fff;
      line-height: 1.2;
      text-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }

    .tap-hint {
      color: #d8c39e;
      font-size: 13px;
      margin-top: 10px;
      letter-spacing: 1px;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 0.6; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.03); }
    }

    /* Main Invitation Card */
    .card-screen {
      display: none;
      background: var(--cream-bg);
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(0,0,0,0.4);
      border: 4px double var(--gold-primary);
      animation: revealCard 1s forwards ease-out;
    }

    @keyframes revealCard {
      from { opacity: 0; transform: translateY(40px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .card-header {
      padding: 36px 20px 20px;
      text-align: center;
      position: relative;
      background: radial-gradient(circle at 50% 20%, #fff, var(--cream-bg));
    }

    .card-pre {
      font-size: 12px;
      letter-spacing: 3px;
      color: var(--gold-dark);
      text-transform: uppercase;
      font-weight: 600;
    }

    .card-names {
      font-family: var(--font-calligraphy);
      font-size: 48px;
      color: var(--text-dark);
      line-height: 1.1;
      margin: 10px 0;
    }

    .card-names span {
      font-family: var(--font-serif);
      font-size: 30px;
      color: var(--gold-primary);
    }

    .card-quote {
      font-family: var(--font-serif);
      font-style: italic;
      color: var(--text-muted);
      font-size: 14px;
      padding: 0 16px;
      margin-top: 10px;
      line-height: 1.5;
    }

    /* Photo Section */
    .couple-photo-container {
      margin: 16px 20px;
      border-radius: 18px;
      overflow: hidden;
      border: 2px solid var(--gold-primary);
      box-shadow: 0 10px 25px rgba(0,0,0,0.12);
      position: relative;
    }

    .couple-photo-container img {
      width: 100%;
      height: 340px;
      object-fit: cover;
      display: block;
      transition: transform 0.5s ease;
    }

    .couple-photo-container:hover img {
      transform: scale(1.03);
    }

    /* Video player container if available */
    .video-container {
      margin: 16px 20px;
      border-radius: 18px;
      overflow: hidden;
      border: 2px solid var(--gold-primary);
      box-shadow: 0 10px 25px rgba(0,0,0,0.12);
    }

    .video-container video {
      width: 100%;
      display: block;
    }

    /* Countdown */
    .countdown-section {
      background: #ffffff;
      margin: 20px;
      border-radius: 16px;
      padding: 20px 14px;
      border: 1px solid rgba(212, 175, 55, 0.3);
      text-align: center;
      box-shadow: 0 4px 15px rgba(0,0,0,0.04);
    }

    .countdown-title {
      font-size: 12px;
      letter-spacing: 2px;
      color: var(--gold-dark);
      margin-bottom: 14px;
      text-transform: uppercase;
      font-weight: 600;
    }

    .countdown-timer {
      display: flex;
      justify-content: space-around;
      gap: 8px;
    }

    .timer-unit {
      flex: 1;
      background: var(--cream-bg);
      padding: 10px 4px;
      border-radius: 10px;
      border: 1px solid rgba(212, 175, 55, 0.2);
    }

    .timer-number {
      font-family: var(--font-serif);
      font-size: 26px;
      font-weight: 700;
      color: var(--text-dark);
    }

    .timer-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-muted);
    }

    /* Events / Locations */
    .events-section {
      padding: 0 20px;
    }

    .event-card {
      background: #ffffff;
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 16px;
      border: 1px solid rgba(212, 175, 55, 0.3);
      text-align: center;
      box-shadow: 0 4px 15px rgba(0,0,0,0.04);
      position: relative;
    }

    .event-card-icon {
      font-size: 32px;
      margin-bottom: 8px;
    }

    .event-card h3 {
      font-family: var(--font-serif);
      font-size: 20px;
      color: var(--text-dark);
      margin-bottom: 4px;
    }

    .event-venue {
      font-size: 16px;
      font-weight: 600;
      color: var(--gold-dark);
      margin-bottom: 6px;
    }

    .event-address {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 8px;
      line-height: 1.4;
    }

    .event-time {
      display: inline-block;
      background: var(--cream-bg);
      padding: 4px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
      color: var(--gold-dark);
      border: 1px solid rgba(212, 175, 55, 0.3);
      margin-bottom: 14px;
    }

    .btn-maps {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--gold-primary);
      color: #fff;
      text-decoration: none;
      padding: 10px 22px;
      border-radius: 25px;
      font-size: 13px;
      font-weight: 600;
      transition: all 0.3s;
      box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
    }

    .btn-maps:hover {
      background: var(--gold-dark);
      transform: translateY(-2px);
    }

    /* Itinerary Timeline */
    .itinerary-section {
      padding: 20px;
      background: #ffffff;
      margin: 20px;
      border-radius: 16px;
      border: 1px solid rgba(212, 175, 55, 0.2);
    }

    .section-title {
      font-family: var(--font-serif);
      font-size: 20px;
      color: var(--text-dark);
      text-align: center;
      margin-bottom: 16px;
    }

    .timeline-item {
      display: flex;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px dashed rgba(212, 175, 55, 0.3);
    }

    .timeline-item:last-child { border-bottom: none; }

    .timeline-time {
      font-family: var(--font-serif);
      font-weight: 700;
      color: var(--gold-dark);
      width: 70px;
      font-size: 14px;
    }

    .timeline-desc {
      font-size: 14px;
      color: var(--text-dark);
    }

    /* Dress Code & Gifts */
    .details-box {
      margin: 0 20px 20px;
      background: #ffffff;
      border-radius: 16px;
      padding: 20px;
      text-align: center;
      border: 1px solid rgba(212, 175, 55, 0.3);
    }

    .details-box h4 {
      font-family: var(--font-serif);
      font-size: 17px;
      color: var(--text-dark);
      margin-bottom: 8px;
    }

    .details-box p {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
    }

    /* RSVP Section */
    .rsvp-box {
      margin: 0 20px 30px;
      background: linear-gradient(135deg, #ffffff, #fffbf2);
      border-radius: 20px;
      padding: 24px;
      text-align: center;
      border: 2px solid var(--gold-primary);
      box-shadow: 0 10px 30px rgba(212, 175, 55, 0.15);
    }

    .rsvp-box h3 {
      font-family: var(--font-serif);
      font-size: 22px;
      color: var(--text-dark);
      margin-bottom: 8px;
    }

    .rsvp-deadline {
      font-size: 13px;
      color: var(--gold-dark);
      font-weight: 600;
      margin-bottom: 16px;
    }

    .btn-whatsapp-rsvp {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: #25D366;
      color: #fff;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 30px;
      font-size: 15px;
      font-weight: 700;
      box-shadow: 0 6px 20px rgba(37, 211, 102, 0.35);
      transition: all 0.3s;
      width: 100%;
      cursor: pointer;
      border: none;
    }

    .btn-whatsapp-rsvp:hover {
      background: #1ebc59;
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(37, 211, 102, 0.45);
    }

    /* Floating Music Button */
    .floating-music-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: var(--gold-primary);
      color: #fff;
      border: 2px solid #fff;
      box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 200;
      font-size: 20px;
      transition: transform 0.3s;
    }

    .floating-music-btn:hover {
      transform: scale(1.1);
    }

    .footer-note {
      text-align: center;
      padding: 20px;
      font-family: var(--font-calligraphy);
      font-size: 34px;
      color: var(--gold-dark);
    }

    .guest-presentation-box {
      margin: 16px 20px;
      background: linear-gradient(180deg, #ffffff 0%, var(--cream-bg) 100%);
      border: 1.5px solid var(--gold-primary);
      outline: 1px solid rgba(212, 175, 55, 0.35);
      outline-offset: -5px;
      border-radius: 18px;
      padding: 18px 16px;
      text-align: center;
      box-shadow: 0 6px 18px rgba(0,0,0,0.04);
    }

    .guest-presentation-ornament {
      font-family: 'Cinzel', serif;
      font-size: 10.5px;
      letter-spacing: 3px;
      color: var(--gold-dark);
      font-weight: 700;
      margin-bottom: 4px;
    }

    .guest-presentation-label {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 12.5px;
      color: var(--text-muted);
      margin-bottom: 4px;
    }

    .guest-presentation-name {
      font-family: var(--font-calligraphy);
      font-size: 36px;
      color: var(--text-dark);
      line-height: 1.15;
      margin: 4px 0 8px;
    }

    .guest-presentation-details {
      font-family: var(--font-serif);
      font-style: italic;
      font-weight: 600;
      font-size: 13.5px;
      color: var(--gold-dark);
      border-top: 1px solid rgba(212, 175, 55, 0.45);
      display: inline-block;
      padding-top: 6px;
    }

    @media print {
      body { background: var(--cream-bg) !important; padding: 0 !important; }
      #particles-canvas, .envelope-screen, .floating-music-btn, .standalone-admin-btn, .standalone-admin-bar, .standalone-admin-modal { display: none !important; }
      .card-screen { display: block !important; box-shadow: none !important; }
    }

    .standalone-admin-btn {
      position: fixed;
      bottom: 24px;
      left: 24px;
      background: rgba(26, 22, 20, 0.88);
      color: var(--gold-light);
      border: 1px solid rgba(212, 175, 55, 0.45);
      border-radius: 24px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      z-index: 200;
      box-shadow: 0 4px 14px rgba(0,0,0,0.4);
      transition: all 0.25s;
    }

    .standalone-admin-btn:hover {
      border-color: var(--gold-primary);
      transform: translateY(-2px);
    }

    .standalone-admin-bar {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #18130f;
      border-bottom: 1.5px solid var(--gold-primary);
      padding: 10px 18px;
      z-index: 300;
      color: var(--gold-light);
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      box-shadow: 0 6px 20px rgba(0,0,0,0.5);
    }

    .standalone-admin-bar button {
      background: var(--gold-primary);
      color: #18130f;
      border: none;
      border-radius: 18px;
      padding: 6px 14px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .standalone-admin-modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.75);
      z-index: 400;
      justify-content: center;
      align-items: center;
      padding: 16px;
    }

    .standalone-admin-card {
      background: #1f1915;
      border: 1.5px solid var(--gold-primary);
      border-radius: 18px;
      padding: 24px;
      max-width: 360px;
      width: 100%;
      text-align: center;
      color: #fff;
      box-shadow: 0 15px 40px rgba(0,0,0,0.6);
    }

    body.admin-unlocked [contenteditable="true"] {
      outline: 1px dashed rgba(212, 175, 55, 0.65);
      border-radius: 6px;
      cursor: text;
    }

    body.admin-unlocked [contenteditable="true"]:focus {
      outline: 2px solid var(--gold-primary);
      background: rgba(255, 255, 255, 0.9);
    }
  </style>
</head>
<body>
  <canvas id="particles-canvas"></canvas>

  <div class="invitation-wrapper">
    <!-- Envelope Screen -->
    <div class="envelope-screen" id="envelopeScreen">
      <div class="envelope-title">INVITACIÓN DE BODA</div>
      <div style="background: rgba(212, 175, 55, 0.15); border: 1px solid rgba(212, 175, 55, 0.35); color: #fff; padding: 6px 16px; border-radius: 20px; font-size: 13px; display: inline-block; margin-bottom: 16px;">
        Para: ${this.escapeHtml(this.data.guestName || 'Familia y Amigos Especiales')} · ${this.escapeHtml(this.data.guestPasses || '2 Pases de Honor')}
      </div>
      <div class="envelope-names">${this.escapeHtml(this.data.brideName)} & ${this.escapeHtml(this.data.groomName)}</div>
      <p style="color: #e2d2ba; font-size: 14px; margin-top: 8px;">${this.escapeHtml(this.data.weddingDateText || '24 de Octubre de 2026')}</p>

      <button class="wax-seal-btn" id="openEnvelopeBtn" title="Toca para abrir">
        <div class="monogram">${this.escapeHtml(this.data.initials || 'G & O')}</div>
      </button>

      <p class="tap-hint">TOCA EL SELLO DORADO PARA ABRIR</p>
    </div>

    <!-- Main Card Screen -->
    <div class="card-screen" id="cardScreen">
      <div class="card-header">
        <p class="card-pre">Nuestra Boda</p>
        <p style="font-family: var(--font-serif); font-style: italic; font-size: 12.5px; color: var(--text-muted); margin-top: 6px;">${this.escapeHtml(this.data.parentGreeting || 'Con la bendición de Dios y de nuestras familias')}</p>
        <h1 class="card-names">${this.escapeHtml(this.data.brideName)} <span>&</span> ${this.escapeHtml(this.data.groomName)}</h1>
        <p style="font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 1.5px; color: var(--gold-dark); font-weight: 600; margin-bottom: 6px;">${this.escapeHtml(this.data.weddingDateText || 'Sábado, 24 de Octubre de 2026')}</p>
        <p class="card-quote">“${this.escapeHtml(this.data.quote || 'El amor no se mira, se siente con el corazón')}”</p>
      </div>

      <!-- Integrated Guest Presentation -->
      <div class="guest-presentation-box">
        <div class="guest-presentation-ornament">✦ INVITACIÓN PERSONAL ✦</div>
        <div class="guest-presentation-label">Tenemos el honor de invitar a</div>
        <div class="guest-presentation-name">${this.escapeHtml(this.data.guestName || 'Familia y Amigos Especiales')}</div>
        <div class="guest-presentation-details">
          ${this.escapeHtml(this.data.guestPasses || '2 Pases de Honor')}${this.data.guestTable ? '  •  ' + this.escapeHtml(this.data.guestTable) : ''}
        </div>
      </div>

      <!-- Couple Photo -->
      <div class="couple-photo-container">
        <img src="${couplePhotoBase64}" alt="Novios" id="mainPhoto" style="object-position: ${this.escapeHtml(this.data.photoPosition || 'center')}; object-fit: ${this.escapeHtml(this.data.photoFit || 'cover')};">
      </div>

      ${videoBase64 ? `
      <div class="video-container">
        <video controls autoplay muted loop playsinline src="${videoBase64}"></video>
      </div>` : ''}

      <!-- Countdown -->
      <div class="countdown-section">
        <div class="countdown-title">FALTAN PARA EL GRAN DÍA</div>
        <div class="countdown-timer">
          <div class="timer-unit"><div class="timer-number" id="cdDays">00</div><div class="timer-label">Días</div></div>
          <div class="timer-unit"><div class="timer-number" id="cdHours">00</div><div class="timer-label">Horas</div></div>
          <div class="timer-unit"><div class="timer-number" id="cdMins">00</div><div class="timer-label">Min</div></div>
          <div class="timer-unit"><div class="timer-number" id="cdSecs">00</div><div class="timer-label">Seg</div></div>
        </div>
      </div>

      <!-- Locations -->
      <div class="events-section">
        <!-- Ceremony -->
        <div class="event-card">
          <div class="event-card-icon">⛪</div>
          <h3>Ceremonia Religiosa</h3>
          <div class="event-venue">${this.escapeHtml(this.data.ceremonyPlace || 'Catedral Basílica')}</div>
          <div class="event-address">${this.escapeHtml(this.data.ceremonyAddress || 'Av. Hidalgo #100, Centro Histórico')}</div>
          <div class="event-date" style="font-size: 13px; color: #d4af37; font-weight: 600; margin-top: 4px;">Fecha: ${this.escapeHtml(this.data.weddingDateText || 'Sábado, 24 de Octubre de 2026')}</div>
          <div class="event-time">Hora: ${this.escapeHtml(this.data.ceremonyTime || '16:00 hrs')}</div>
          <div>
            <a href="${this.escapeHtml(this.data.ceremonyMapUrl || 'https://maps.google.com')}" target="_blank" class="btn-maps">
              📍 Ver en Google Maps
            </a>
          </div>
        </div>

        <!-- Reception -->
        <div class="event-card">
          <div class="event-card-icon">🥂</div>
          <h3>Recepción & Fiesta</h3>
          <div class="event-venue">${this.escapeHtml(this.data.receptionPlace || 'Hacienda Real Los Jardines')}</div>
          <div class="event-address">${this.escapeHtml(this.data.receptionAddress || 'Carretera Nacional Km 12')}</div>
          <div class="event-date" style="font-size: 13px; color: #d4af37; font-weight: 600; margin-top: 4px;">Fecha: ${this.escapeHtml(this.data.receptionDateText || this.data.weddingDateText || 'Sábado, 24 de Octubre de 2026')}</div>
          <div class="event-time">Hora: ${this.escapeHtml(this.data.receptionTime || '18:30 hrs')}</div>
          <div>
            <a href="${this.escapeHtml(this.data.receptionMapUrl || 'https://maps.google.com')}" target="_blank" class="btn-maps">
              📍 Ver en Google Maps
            </a>
          </div>
        </div>
      </div>

      <!-- Itinerary -->
      <div class="itinerary-section">
        <h3 class="section-title">Itinerario del Día</h3>
        <div class="timeline-item"><div class="timeline-time">${this.escapeHtml(this.data.ceremonyTime || '16:00')}</div><div class="timeline-desc">Ceremonia de Boda</div></div>
        <div class="timeline-item"><div class="timeline-time">17:30</div><div class="timeline-desc">Cóctel de Bienvenida & Sesión Fotográfica</div></div>
        <div class="timeline-item"><div class="timeline-time">${this.escapeHtml(this.data.receptionTime || '19:00')}</div><div class="timeline-desc">Banquete Nupcial</div></div>
        <div class="timeline-item"><div class="timeline-time">20:30</div><div class="timeline-desc">Primer Vals de los Novios</div></div>
        <div class="timeline-item"><div class="timeline-time">21:00</div><div class="timeline-desc">Gran Fiesta y Baile</div></div>
      </div>

      <!-- Dress Code -->
      <div class="details-box">
        <h4>Código de Vestimenta</h4>
        <p><strong>${this.escapeHtml(this.data.dressCode || 'Formal Riguroso')}</strong></p>
        ${this.data.specialNotes && this.data.specialNotes.trim() ? `<p style="margin-top: 6px; font-size: 12px; color: #887258;">${this.escapeHtml(this.data.specialNotes.trim())}</p>` : ''}
      </div>

      <!-- RSVP -->
      <div class="rsvp-box">
        <h3>Confirmación de Asistencia</h3>
        <p class="rsvp-deadline">Favor de confirmar antes del ${this.escapeHtml(this.data.rsvpDeadline || '01 de Octubre de 2026')}</p>
        <button class="btn-whatsapp-rsvp" id="rsvpBtn">
          <span>💬 Confirmar por WhatsApp</span>
        </button>
      </div>

      <div class="footer-note">
        ${this.escapeHtml(this.data.brideName)} & ${this.escapeHtml(this.data.groomName)}
      </div>
    </div>
  </div>

  ${audioBase64 ? `<audio id="customBgAudio" loop src="${audioBase64}"></audio>` : ''}
  <button class="floating-music-btn" id="musicToggleBtn" title="Música de fondo">🎵</button>

  <!-- Discreet Admin Profile Button -->
  <button class="standalone-admin-btn" id="standaloneAdminBtn" title="Acceso exclusivo para el Administrador">
    🔒 Perfil del Administrador
  </button>

  <!-- Top Admin Bar when Unlocked -->
  <div class="standalone-admin-bar" id="standaloneAdminBar">
    <div style="font-size: 12px; font-weight: 600;">
      👑 <strong>Perfil del Administrador Activo:</strong> Haz clic sobre cualquier texto de la tarjeta para editar lo que quieras.
    </div>
    <div style="display: flex; gap: 8px;">
      <button type="button" id="standalonePrintBtn">🖨️ Imprimir</button>
      <button type="button" id="standaloneSaveBtn">💾 Guardar Cambios</button>
      <button type="button" id="standaloneLockBtn" style="background: transparent; color: var(--gold-light); border: 1px solid var(--gold-primary);">🔒 Bloquear</button>
    </div>
  </div>

  <!-- Password Modal (Password completely hidden from guests) -->
  <div class="standalone-admin-modal" id="standaloneAdminModal">
    <div class="standalone-admin-card">
      <div style="font-size: 34px; margin-bottom: 6px;">👑</div>
      <h3 style="font-family: 'Cinzel', serif; color: var(--gold-light); font-size: 16px; margin-bottom: 6px;">PERFIL DEL ADMINISTRADOR</h3>
      <p style="font-size: 12px; color: #b8a68e; margin-bottom: 14px;">Ingresa tu contraseña secreta para editar cualquier texto o dato de la invitación.</p>
      <form id="standaloneAdminForm" autocomplete="off">
        <input type="password" id="standaloneAdminPassInput" autocomplete="off" placeholder="••••••••" required style="width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--gold-primary); background: #120e0b; color: #fff; text-align: center; font-size: 16px; letter-spacing: 3px; margin-bottom: 8px;">
        <div id="standaloneAdminError" style="display: none; color: #ff6b6b; font-size: 11.5px; margin-bottom: 8px; font-weight: 600;">Contraseña incorrecta.</div>
        <div style="display: flex; gap: 8px; margin-top: 8px;">
          <button type="button" id="standaloneAdminCancel" style="flex: 1; padding: 9px; border-radius: 18px; border: 1px solid rgba(212,175,55,0.4); background: transparent; color: #fff; cursor: pointer;">Cancelar</button>
          <button type="submit" style="flex: 1.3; padding: 9px; border-radius: 18px; border: none; background: var(--gold-primary); color: #18130f; font-weight: 700; cursor: pointer;">🔓 Desbloquear</button>
        </div>
      </form>
    </div>
  </div>

  <script>
    // Audio Synthesizer
    let audioCtx = null;
    let isPlaying = false;
    let audioTimer = null;

    function playNote(freq, time, dur, gainNode, dest) {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, time);

      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(0.2, time + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(g);
      osc2.connect(g);
      g.connect(dest);

      osc.start(time);
      osc2.start(time);
      osc.stop(time + dur + 0.1);
      osc2.stop(time + dur + 0.1);
    }

    function startWeddingMelody() {
      const customAudio = document.getElementById('customBgAudio');
      if (customAudio) {
        customAudio.play().then(() => {
          isPlaying = true;
          document.getElementById('musicToggleBtn').innerText = '🎵';
        }).catch(e => {
          console.log('Autoplay prevented, fallback to synth:', e);
        });
        return;
      }

      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const dest = audioCtx.createGain();
      dest.gain.setValueAtTime(0.5, audioCtx.currentTime);
      dest.connect(audioCtx.destination);

      const notes = [293.66, 220.00, 246.94, 185.00, 196.00, 293.66, 196.00, 220.00];
      const chords = [
        [369.99, 440.00, 587.33],
        [329.63, 440.00, 554.37],
        [293.66, 369.99, 493.88],
        [277.18, 369.99, 440.00],
        [246.94, 293.66, 392.00],
        [220.00, 293.66, 369.99],
        [246.94, 293.66, 392.00],
        [277.18, 329.63, 440.00]
      ];

      function loop() {
        if (!isPlaying) return;
        let t = audioCtx.currentTime + 0.1;
        chords.forEach((chord, i) => {
          playNote(notes[i], t, 2.5, dest, dest);
          chord.forEach((n, idx) => {
            playNote(n, t + (idx + 1) * 0.2, 1.8, dest, dest);
          });
          t += 2.0;
        });
        audioTimer = setTimeout(loop, 16000);
      }

      isPlaying = true;
      loop();
    }

    function toggleAudio() {
      const customAudio = document.getElementById('customBgAudio');
      if (customAudio) {
        if (!customAudio.paused) {
          customAudio.pause();
          document.getElementById('musicToggleBtn').innerText = '🔇';
        } else {
          customAudio.play();
          document.getElementById('musicToggleBtn').innerText = '🎵';
        }
        return;
      }

      if (isPlaying) {
        isPlaying = false;
        if (audioTimer) clearTimeout(audioTimer);
        document.getElementById('musicToggleBtn').innerText = '🔇';
      } else {
        startWeddingMelody();
        document.getElementById('musicToggleBtn').innerText = '🎵';
      }
    }

    // Envelope Opening
    document.getElementById('openEnvelopeBtn').addEventListener('click', () => {
      document.getElementById('envelopeScreen').classList.add('opened');
      document.getElementById('cardScreen').style.display = 'block';
      startWeddingMelody();
    });

    document.getElementById('musicToggleBtn').addEventListener('click', toggleAudio);

    // Countdown
    const targetDate = new Date('${this.escapeHtml(this.data.weddingDateIso || '2026-10-24T16:00:00')}').getTime();
    function updateCountdown() {
      const now = new Date().getTime();
      const diff = targetDate - now;
      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('cdDays').innerText = String(days).padStart(2, '0');
        document.getElementById('cdHours').innerText = String(hours).padStart(2, '0');
        document.getElementById('cdMins').innerText = String(mins).padStart(2, '0');
        document.getElementById('cdSecs').innerText = String(secs).padStart(2, '0');
      }
    }
    setInterval(updateCountdown, 1000);
    updateCountdown();

    // WhatsApp RSVP
    document.getElementById('rsvpBtn').addEventListener('click', () => {
      const phone = '${this.escapeHtml(this.data.whatsappPhone || '525512345678')}'.replace(/[^0-9]/g, '');
      const msg = encodeURIComponent('¡Hola ${this.escapeHtml(this.data.brideName)} & ${this.escapeHtml(this.data.groomName)}! Confirmo con muchísima alegría mi asistencia a su boda. ¡Nos vemos pronto! ✨💍');
      window.open('https://api.whatsapp.com/send?phone=' + phone + '&text=' + msg, '_blank');
    });

    // Canvas Petals
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const petals = Array.from({ length: 30 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 8 + 6,
      speedY: Math.random() * 1.2 + 0.6,
      speedX: (Math.random() - 0.5) * 0.8,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.03
    }));

    function animatePetals() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(240, 180, 195, 0.7)';
      petals.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotationSpeed;
        if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(animatePetals);
    }
    animatePetals();

    // Standalone Administrator Profile & Inline Editing
    (function setupStandaloneAdmin() {
      const btnAdmin = document.getElementById('standaloneAdminBtn');
      const barAdmin = document.getElementById('standaloneAdminBar');
      const modalAdmin = document.getElementById('standaloneAdminModal');
      const formAdmin = document.getElementById('standaloneAdminForm');
      const passInput = document.getElementById('standaloneAdminPassInput');
      const errBox = document.getElementById('standaloneAdminError');
      const btnCancel = document.getElementById('standaloneAdminCancel');
      const btnLock = document.getElementById('standaloneLockBtn');
      const btnSave = document.getElementById('standaloneSaveBtn');
      const btnPrint = document.getElementById('standalonePrintBtn');

      let storedHash = '${this.escapeHtml(this.data.adminPasswordHash || '')}';
      try {
        const localHash = localStorage.getItem('elegance_standalone_admin_hash');
        if (localHash) storedHash = localHash;
      } catch (e) {}

      function hashPass(raw) {
        const str = String(raw || '').trim();
        let h1 = 0xdeadbeef ^ str.length;
        let h2 = 0x41c6ce57 ^ str.length;
        for (let i = 0; i < str.length; i++) {
          const ch = str.charCodeAt(i);
          h1 = Math.imul(h1 ^ ch, 2654435761);
          h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
      }

      const editableSelectors = '.card-pre, .card-header p, .card-names, .card-quote, .guest-presentation-ornament, .guest-presentation-label, .guest-presentation-name, .guest-presentation-details, .countdown-title, .event-card h3, .event-venue, .event-address, .event-time, .section-title, .timeline-time, .timeline-desc, .details-box h4, .details-box p, .rsvp-box h3, .rsvp-deadline, .footer-note';

      // Restore saved inline HTML edits if present
      try {
        const savedCardHtml = localStorage.getItem('elegance_standalone_card_html');
        if (savedCardHtml) {
          const cardEl = document.getElementById('cardScreen');
          if (cardEl) cardEl.innerHTML = savedCardHtml;
        }
      } catch (e) {}

      function setAdminUnlocked(unlocked) {
        document.body.classList.toggle('admin-unlocked', unlocked);
        if (barAdmin) barAdmin.style.display = unlocked ? 'flex' : 'none';
        if (btnAdmin) btnAdmin.style.display = unlocked ? 'none' : 'block';
        if (unlocked) {
          document.getElementById('envelopeScreen').classList.add('opened');
          document.getElementById('cardScreen').style.display = 'block';
          document.body.style.paddingTop = '64px';
        } else {
          document.body.style.paddingTop = '16px';
        }
        document.querySelectorAll(editableSelectors).forEach(el => {
          el.setAttribute('contenteditable', unlocked ? 'true' : 'false');
          el.setAttribute('spellcheck', 'false');
        });
      }

      if (btnAdmin) {
        btnAdmin.addEventListener('click', () => {
          passInput.value = '';
          errBox.style.display = 'none';
          modalAdmin.style.display = 'flex';
          setTimeout(() => passInput.focus(), 50);
        });
      }

      if (btnCancel) {
        btnCancel.addEventListener('click', () => {
          passInput.value = '';
          errBox.style.display = 'none';
          modalAdmin.style.display = 'none';
        });
      }

      if (formAdmin) {
        formAdmin.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = passInput.value.trim();
          if (!val) return;
          const h = hashPass(val);
          if (!storedHash) {
            storedHash = h;
            try { localStorage.setItem('elegance_standalone_admin_hash', h); } catch (err) {}
            passInput.value = '';
            modalAdmin.style.display = 'none';
            setAdminUnlocked(true);
            return;
          }
          if (h === storedHash) {
            passInput.value = '';
            errBox.style.display = 'none';
            modalAdmin.style.display = 'none';
            setAdminUnlocked(true);
          } else {
            errBox.style.display = 'block';
            passInput.value = '';
            passInput.focus();
          }
        });
      }

      if (btnSave) {
        btnSave.addEventListener('click', () => {
          try {
            const cardEl = document.getElementById('cardScreen');
            if (cardEl) {
              localStorage.setItem('elegance_standalone_card_html', cardEl.innerHTML);
            }
            const orig = btnSave.innerText;
            btnSave.innerText = '✅ ¡Guardado!';
            setTimeout(() => { btnSave.innerText = orig; }, 2000);
          } catch (e) {}
        });
      }

      if (btnPrint) {
        btnPrint.addEventListener('click', () => {
          window.print();
        });
      }

      if (btnLock) {
        btnLock.addEventListener('click', () => {
          try {
            const cardEl = document.getElementById('cardScreen');
            if (cardEl) localStorage.setItem('elegance_standalone_card_html', cardEl.innerHTML);
          } catch (e) {}
          setAdminUnlocked(false);
        });
      }
    })();
  </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const filename = `Invitacion_Boda_${this.sanitize(this.data.brideName)}_y_${this.sanitize(this.data.groomName)}.html`;
    
    if (autoSave) {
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

    return { filename, blob, htmlContent };
  }

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  sanitize(str) {
    return (str || 'Boda').replace(/[^a-zA-Z0-9]/g, '_');
  }
}
