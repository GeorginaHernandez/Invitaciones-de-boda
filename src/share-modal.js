/**
 * Centro de Envío Multimedia para Bodas (WhatsApp, SMS, PDF, Video, QR y Correo)
 * Permite enviar la invitación directamente como archivos multimedia (PDF, Video MP4, Tarjeta .html, QR PNG)
 * o como mensajes de texto personalizados con pases por familia, ¡SIN MOSTRAR LOCALHOST!
 */

import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { WeddingPdfExporter } from './pdf-export.js';
import { StandaloneHtmlExporter } from './html-export.js';

export class WeddingShareModal {
  constructor(data, onUpdateState = null) {
    this.data = data;
    this.onUpdateState = onUpdateState;
    this.guestName = data.guestName || 'Familia y Amigos Especiales';
    this.passes = data.guestPasses || '2 Pases de Honor';
  }

  getRsvpWhatsAppUrl() {
    const d = this.data;
    const phone = (d.whatsappPhone || '525512345678').replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(`¡Hola ${d.brideName || 'Gina'} & ${d.groomName || 'One'}! Confirmo con muchísima alegría mi asistencia a su boda. ¡Nos vemos pronto! ✨💍`);
    return `https://api.whatsapp.com/send?phone=${phone}&text=${msg}`;
  }

  buildWhatsAppText(guestName, passes) {
    const d = this.data;
    const guestGreeting = guestName ? `*${guestName}*,` : 'querida familia y amigos,';
    const passesStr = String(passes || '2 Pases de Honor');
    const passesFormatted = (passesStr.toLowerCase().includes('pase') || passesStr.toLowerCase().includes('persona'))
      ? passesStr
      : `${passesStr} ${passesStr === '1' ? 'persona' : 'personas'}`;
    const tableInfo = d.guestTable ? `\n🪑 *Mesa / Ubicación:* ${d.guestTable}` : '';

    const websiteUrl = this.data.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';

    return `✨ *¡NOS CASAMOS!* 💍👰🤵✨

${guestGreeting}
Con inmensa alegría en nuestros corazones, queremos invitarles a celebrar nuestra unión matrimonial:

💒 *${d.brideName || 'Gina'} & ${d.groomName || 'One'}*

📅 *Fecha:* ${d.weddingDateText || 'Sábado, 24 de Octubre de 2026'}
⏰ *Hora Ceremonia:* ${d.ceremonyTime || '16:00 hrs'}
⛪ *Lugar:* ${d.ceremonyPlace || 'Catedral Basílica Metropolitana'}
🥂 *Recepción:* ${d.receptionPlace || 'Hacienda Real Los Jardines'} (${d.receptionTime || '18:30 hrs'})
👗 *Código de vestimenta:* ${d.dressCode || 'Formal Riguroso'}
🎟️ *Pases reservados para ustedes:* ${passesFormatted}${tableInfo}

🌐 *Ver Invitación Digital Interactiva con Música y Fotos:*
${websiteUrl}

Favor de confirmar su asistencia antes del *${d.rsvpDeadline || '01 de Octubre de 2026'}*. ¡Su compañía hará que nuestro día sea verdaderamente inolvidable! ✨🍾`;
  }

  buildSmsText(guestName, passes) {
    const d = this.data;
    const phone = d.whatsappPhone || '+52 55 1234 5678';
    return `¡Nos casamos! ${d.brideName || 'Gina'} & ${d.groomName || 'One'} te invitan a su boda el ${d.weddingDateText || '24 Octubre 2026'}. Ceremonia: ${d.ceremonyPlace || 'Catedral'} (${d.ceremonyTime || '16:00'}). Recepción: ${d.receptionPlace || 'Hacienda'} (${d.receptionTime || '18:30'}). Pases: ${passes}. Confirmar al ${phone}. ¡Te adjuntamos nuestra invitacion multimedia!`;
  }

  buildEmailSubject() {
    const d = this.data;
    return `¡Nuestra Boda! 💍 Invitación Especial de ${d.brideName || 'Gina'} & ${d.groomName || 'One'}`;
  }

  buildEmailBody(guestName, passes) {
    return this.buildWhatsAppText(guestName, passes).replace(/\*/g, '');
  }

  async shareOrDownloadFile(file, title, fallbackNoticeEl) {
    // Try Native Web Share API (Mobile Chrome/Safari/Edge)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: title,
          text: `¡Nos casamos! Te compartimos nuestra invitación de boda de ${this.data.brideName} & ${this.data.groomName} 💍✨`
        });
        return true;
      } catch (err) {
        if (err.name === 'AbortError') return false;
      }
    }

    // Fallback: Download file directly to PC/device
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);

    if (fallbackNoticeEl) {
      fallbackNoticeEl.innerText = `📁 Archivo "${file.name}" descargado en tu equipo. ¡Listo para adjuntarlo en WhatsApp o enviarlo! ✨`;
      fallbackNoticeEl.style.display = 'block';
      setTimeout(() => { fallbackNoticeEl.style.display = 'none'; }, 4500);
    }
    return false;
  }

  async generateQrCodeDataUrl(targetUrl) {
    return await QRCode.toDataURL(targetUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#201a14',
        light: '#ffffff'
      }
    });
  }

  async openShareModal() {
    const existing = document.getElementById('wedding-share-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'wedding-share-modal';
    modal.className = 'share-modal-overlay';
    modal.innerHTML = `
      <div class="share-modal-content" style="max-width: 680px;">
        <div class="share-modal-header">
          <div>
            <h3 style="margin-bottom: 2px;">📦 Enviar Invitación Multimedia & Mensajes</h3>
            <p style="font-size: 11.5px; color: var(--gold-light);">Envía tu invitación directamente como archivo (PDF, Video, Tarjeta o QR) sin enlaces a localhost.</p>
          </div>
          <button class="btn-close-modal" id="closeShareModalBtn">&times;</button>
        </div>

        <div class="share-modal-body">
          <!-- Tabs for channels -->
          <div class="share-channel-tabs">
            <button class="channel-tab-btn active" data-channel="files">📎 Archivos Multimedia</button>
            <button class="channel-tab-btn" data-channel="whatsapp">🟢 WhatsApp</button>
            <button class="channel-tab-btn" data-channel="sms">💬 SMS</button>
            <button class="channel-tab-btn" data-channel="qr">📱 Código QR</button>
          </div>

          <!-- TAB 1: ARCHIVOS MULTIMEDIA DIRECTOS -->
          <div class="share-tab-content active" id="shareContentFiles">
            <p style="font-size: 12.5px; color: var(--text-light); margin-bottom: 14px;">
              Selecciona el archivo que deseas enviar a tus invitados. Puedes <strong>compartirlo directamente</strong> o <strong>guardarlo en tu PC</strong> para adjuntarlo por WhatsApp, Telegram o correo:
            </p>

            <div class="multimedia-files-grid">
              <!-- Card 1: PDF con QR -->
              <div class="multimedia-card">
                <div class="multimedia-card-header">
                  <span class="file-icon">📄</span>
                  <div>
                    <h4>Invitación en PDF con QR</h4>
                    <span class="file-badge">Documento de Lujo A5</span>
                  </div>
                </div>
                <p class="multimedia-desc">
                  Documento imprimible de alta resolución con diseño editorial y código QR para confirmar asistencia en WhatsApp.
                </p>
                <div class="multimedia-actions">
                  <button type="button" class="btn-media-share" id="btnSharePdf">
                    📲 Compartir PDF
                  </button>
                  <button type="button" class="btn-media-download" id="btnDownloadPdf">
                    💾 Descargar
                  </button>
                </div>
              </div>

              <!-- Card 2: Video MP4 -->
              <div class="multimedia-card">
                <div class="multimedia-card-header">
                  <span class="file-icon">🎬</span>
                  <div>
                    <h4>Video Animado MP4</h4>
                    <span class="file-badge">Formato Vertical HD</span>
                  </div>
                </div>
                <p class="multimedia-desc">
                  Animación vertical completa con tu música elegida, tu video personalizado de los novios, fotografía, nombres caligráficos, fechas y confirmación RSVP, lista para enviar por WhatsApp.
                </p>
                <div class="multimedia-actions">
                  <button type="button" class="btn-media-share" id="btnShareVideo">
                    🎬 Generar / Compartir
                  </button>
                  <button type="button" class="btn-media-download" id="btnDownloadVideoModal">
                    💾 Descargar MP4
                  </button>
                </div>
              </div>

              <!-- Card 3: Tarjeta Web .html -->
              <div class="multimedia-card">
                <div class="multimedia-card-header">
                  <span class="file-icon">💾</span>
                  <div>
                    <h4>Tarjeta Web Interactiva (.html)</h4>
                    <span class="file-badge">Autónoma sin Internet</span>
                  </div>
                </div>
                <p class="multimedia-desc">
                  Archivo único que se abre con un toque en cualquier celular o PC, con el sobre virtual, sello 3D y música.
                </p>
                <div class="multimedia-actions">
                  <button type="button" class="btn-media-share" id="btnShareHtml">
                    📲 Compartir Tarjeta
                  </button>
                  <button type="button" class="btn-media-download" id="btnDownloadHtml">
                    💾 Guardar .html
                  </button>
                </div>
              </div>

              <!-- Card 4: Imagen QR PNG -->
              <div class="multimedia-card">
                <div class="multimedia-card-header">
                  <span class="file-icon">📱</span>
                  <div>
                    <h4>Código QR en Imagen (PNG)</h4>
                    <span class="file-badge">Imagen Lista para Enviar</span>
                  </div>
                </div>
                <p class="multimedia-desc">
                  Imagen cuadrada de alta definición con el QR para enviar como foto o imprimir en tus tarjetas físicas.
                </p>
                <div class="multimedia-actions">
                  <button type="button" class="btn-media-share" id="btnShareQrImg">
                    📲 Compartir QR
                  </button>
                  <button type="button" class="btn-media-download" id="btnDownloadQrImg">
                    📥 Descargar PNG
                  </button>
                </div>
              </div>
            </div>

            <div class="file-instruction-banner">
              💡 <strong>Consejo para WhatsApp:</strong> Puedes descargar el archivo <strong>PDF</strong> o <strong>Video MP4</strong> y arrastrarlo a tu conversación de WhatsApp, o enviarlo directamente desde tu celular. ¡Tus invitados lo recibirán como archivo multimedia real!
            </div>
          </div>

          <!-- TAB 2: WHATSAPP (SIN LOCALHOST) -->
          <div class="share-tab-content" id="shareContentWhatsapp" style="display: none;">
            <div class="guest-inputs-row">
              <div class="input-field-group">
                <label>Nombre del Invitado o Familia:</label>
                <input type="text" id="shareGuestName" placeholder="Ej: Familia Morales o Tío Ricardo" value="${this.data.guestName || 'Familia y Amigos Especiales'}">
              </div>
              <div class="input-field-group" style="max-width: 180px;">
                <label>Pases asignados:</label>
                <input type="text" id="sharePassesCount" value="${this.data.guestPasses || '2 Pases de Honor'}">
              </div>
            </div>

            <div class="message-preview-container">
              <label class="preview-label">Texto para acompañar tu archivo en WhatsApp (100% limpio sin localhost):</label>
              <textarea id="shareWhatsappPreview" readonly rows="9"></textarea>
            </div>

            <div class="share-actions-row">
              <button class="btn-primary-action" id="btnSendWhatsapp">
                🟢 Abrir WhatsApp con Mensaje
              </button>
              <button class="btn-secondary-action" id="btnCopyWhatsapp">
                📋 Copiar Mensaje
              </button>
            </div>
          </div>

          <!-- TAB 3: SMS (SIN LOCALHOST) -->
          <div class="share-tab-content" id="shareContentSms" style="display: none;">
            <div class="guest-inputs-row">
              <div class="input-field-group">
                <label>Nombre del Invitado:</label>
                <input type="text" id="shareSmsGuestName" value="${this.data.guestName || 'Familia y Amigos Especiales'}">
              </div>
              <div class="input-field-group" style="max-width: 180px;">
                <label>Pases:</label>
                <input type="text" id="shareSmsPasses" value="${this.data.guestPasses || '2 Pases de Honor'}">
              </div>
            </div>

            <div class="message-preview-container">
              <label class="preview-label">Mensaje de Texto SMS para Celular:</label>
              <textarea id="shareSmsPreview" readonly rows="5"></textarea>
            </div>

            <div class="share-actions-row">
              <button class="btn-primary-action" id="btnSendSms">
                💬 Abrir aplicación de SMS
              </button>
              <button class="btn-secondary-action" id="btnCopySms">
                📋 Copiar Texto SMS
              </button>
            </div>
          </div>

          <!-- TAB 4: CODIGO QR INTERACTIVO -->
          <div class="share-tab-content" id="shareContentQr" style="display: none;">
            <div class="qr-tab-layout">
              <div class="qr-image-wrapper">
                <img id="qrLivePreviewImg" src="" alt="Código QR de la Boda" style="width: 180px; height: 180px; border-radius: 8px; border: 1px solid rgba(212, 175, 55, 0.4); background: #fff; padding: 6px;">
              </div>
              <div class="qr-info-column">
                <div class="form-group" style="margin-bottom: 12px;">
                  <label for="selectQrTarget">Acción al escanear este código con el celular:</label>
                  <select id="selectQrTarget">
                    <option value="website" selected>🌐 Abrir Nuestra Página Web / Dominio Propio</option>
                    <option value="rsvp">🟢 Confirmar Asistencia por WhatsApp directo</option>
                    <option value="ceremony">⛪ Abrir Ubicación de Ceremonia en Google Maps</option>
                    <option value="reception">🥂 Abrir Ubicación de Recepción en Google Maps</option>
                  </select>
                </div>
                <p style="font-size: 11.5px; color: var(--text-muted); margin-bottom: 14px;">
                  Al apuntar con la cámara de cualquier teléfono celular, este código QR ejecutará la acción seleccionada sin requerir servidores ni mostrar localhost.
                </p>
                <div style="display: flex; gap: 8px;">
                  <button type="button" class="btn-action btn-gold" id="btnDownloadQrDirect" style="flex: 1; justify-content: center; font-size: 12px;">
                    📥 Descargar Imagen PNG
                  </button>
                  <button type="button" class="btn-action btn-outline" id="btnShareQrDirect" style="flex: 1; justify-content: center; font-size: 12px;">
                    📲 Compartir Imagen
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Toast Alert -->
          <div class="copy-alert" id="shareToastAlert" style="display: none; margin-top: 14px;"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const toastAlert = modal.querySelector('#shareToastAlert');
    const showToast = (msg, isError = false) => {
      toastAlert.innerText = msg;
      toastAlert.style.display = 'block';
      toastAlert.style.borderColor = isError ? '#ff5555' : '#25D366';
      toastAlert.style.color = isError ? '#ff8888' : '#25D366';
      setTimeout(() => { toastAlert.style.display = 'none'; }, 4000);
    };

    // Close button
    const closeBtn = modal.querySelector('#closeShareModalBtn');
    closeBtn.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    // Channel Tabs switching
    const tabs = modal.querySelectorAll('.channel-tab-btn');
    const contents = {
      files: modal.querySelector('#shareContentFiles'),
      whatsapp: modal.querySelector('#shareContentWhatsapp'),
      sms: modal.querySelector('#shareContentSms'),
      qr: modal.querySelector('#shareContentQr'),
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const channel = tab.getAttribute('data-channel');
        Object.keys(contents).forEach(k => {
          if (contents[k]) contents[k].style.display = k === channel ? 'block' : 'none';
        });
        if (channel === 'qr') updateQrPreview();
      });
    });

    // -------------------------------------------------------------
    // MULTIMEDIA FILE ACTIONS
    // -------------------------------------------------------------
    const btnSharePdf = modal.querySelector('#btnSharePdf');
    const btnDownloadPdf = modal.querySelector('#btnDownloadPdf');
    const btnShareHtml = modal.querySelector('#btnShareHtml');
    const btnDownloadHtml = modal.querySelector('#btnDownloadHtml');
    const btnShareVideo = modal.querySelector('#btnShareVideo');
    const btnDownloadVideoModal = modal.querySelector('#btnDownloadVideoModal');
    const btnShareQrImg = modal.querySelector('#btnShareQrImg');
    const btnDownloadQrImg = modal.querySelector('#btnDownloadQrImg');

    // 1. PDF Exporter
    const getPdfBlobAndFile = async () => {
      const pdfExporter = new WeddingPdfExporter(this.data);
      const rsvpUrl = this.getRsvpWhatsAppUrl();
      const res = await pdfExporter.exportPdf(rsvpUrl, false);
      const file = new File([res.blob], res.filename, { type: 'application/pdf' });
      return { file, res };
    };

    btnSharePdf.addEventListener('click', async () => {
      btnSharePdf.innerText = '⏳ Preparando...';
      try {
        const { file } = await getPdfBlobAndFile();
        await this.shareOrDownloadFile(file, `Invitación Boda - ${this.data.brideName} & ${this.data.groomName}`, toastAlert);
      } catch (err) {
        showToast('Error al compartir PDF: ' + err.message, true);
      } finally {
        btnSharePdf.innerText = '📲 Compartir PDF';
      }
    });

    btnDownloadPdf.addEventListener('click', async () => {
      try {
        const pdfExporter = new WeddingPdfExporter(this.data);
        const rsvpUrl = this.getRsvpWhatsAppUrl();
        await pdfExporter.exportPdf(rsvpUrl, true);
        showToast('📄 ¡Invitación PDF descargada con éxito en tu PC!');
      } catch (e) {
        showToast('Error al descargar PDF: ' + e.message, true);
      }
    });

    // 2. HTML Standalone Exporter
    const getHtmlBlobAndFile = async () => {
      const htmlExporter = new StandaloneHtmlExporter(this.data);
      const res = await htmlExporter.exportHtml(false);
      const file = new File([res.blob], res.filename, { type: 'text/html' });
      return { file, res };
    };

    btnShareHtml.addEventListener('click', async () => {
      try {
        const { file } = await getHtmlBlobAndFile();
        await this.shareOrDownloadFile(file, `Tarjeta de Boda - ${this.data.brideName} & ${this.data.groomName}`, toastAlert);
      } catch (e) {
        showToast('Error al compartir tarjeta: ' + e.message, true);
      }
    });

    btnDownloadHtml.addEventListener('click', async () => {
      try {
        const htmlExporter = new StandaloneHtmlExporter(this.data);
        await htmlExporter.exportHtml(true);
        showToast('💾 ¡Archivo de tarjeta web (.html) guardado en tu PC!');
      } catch (e) {
        showToast('Error al guardar HTML: ' + e.message, true);
      }
    });

    // 3. Video MP4 trigger
    btnShareVideo.addEventListener('click', () => {
      modal.remove();
      const btnExportVideo = document.getElementById('btnExportVideo');
      if (btnExportVideo) btnExportVideo.click();
    });

    btnDownloadVideoModal.addEventListener('click', () => {
      modal.remove();
      const btnExportVideo = document.getElementById('btnExportVideo');
      if (btnExportVideo) btnExportVideo.click();
    });

    // 4. QR Image Exporter
    const getQrImageFile = async (targetUrl = this.getRsvpWhatsAppUrl()) => {
      const dataUrl = await this.generateQrCodeDataUrl(targetUrl);
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const filename = `Codigo_QR_Boda_${this.data.brideName}_y_${this.data.groomName}.png`;
      const file = new File([blob], filename, { type: 'image/png' });
      return { file, dataUrl, filename };
    };

    const downloadQrPng = async (targetUrl) => {
      const { file, dataUrl, filename } = await getQrImageFile(targetUrl);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => document.body.removeChild(a), 1000);
      showToast('📱 ¡Imagen del Código QR descargada en alta resolución!');
    };

    btnShareQrImg.addEventListener('click', async () => {
      try {
        const { file } = await getQrImageFile();
        await this.shareOrDownloadFile(file, `Código QR Boda ${this.data.brideName} & ${this.data.groomName}`, toastAlert);
      } catch (e) {
        showToast('Error al compartir QR: ' + e.message, true);
      }
    });

    btnDownloadQrImg.addEventListener('click', () => {
      downloadQrPng();
    });

    // -------------------------------------------------------------
    // WHATSAPP TEXT TAB (ZERO LOCALHOST)
    // -------------------------------------------------------------
    const guestInput = modal.querySelector('#shareGuestName');
    const passesInput = modal.querySelector('#sharePassesCount');
    const waPreview = modal.querySelector('#shareWhatsappPreview');
    const btnSendWa = modal.querySelector('#btnSendWhatsapp');
    const btnCopyWa = modal.querySelector('#btnCopyWhatsapp');

    const updateWaPreview = () => {
      const g = guestInput.value.trim() || 'Familia';
      const p = passesInput.value.trim() || '2 Pases';
      this.data.guestName = g;
      this.data.guestPasses = p;
      if (this.onUpdateState) this.onUpdateState(this.data);
      waPreview.value = this.buildWhatsAppText(g, p);
    };

    guestInput.addEventListener('input', updateWaPreview);
    passesInput.addEventListener('input', updateWaPreview);
    updateWaPreview();

    btnSendWa.addEventListener('click', () => {
      const text = encodeURIComponent(waPreview.value);
      window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    });

    btnCopyWa.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(waPreview.value);
        showToast('📋 ¡Mensaje de WhatsApp copiado al portapapeles!');
      } catch (e) {
        waPreview.select();
        document.execCommand('copy');
        showToast('📋 ¡Mensaje copiado!');
      }
    });

    // -------------------------------------------------------------
    // SMS TEXT TAB (ZERO LOCALHOST)
    // -------------------------------------------------------------
    const smsGuest = modal.querySelector('#shareSmsGuestName');
    const smsPasses = modal.querySelector('#shareSmsPasses');
    const smsPreview = modal.querySelector('#shareSmsPreview');
    const btnSendSms = modal.querySelector('#btnSendSms');
    const btnCopySms = modal.querySelector('#btnCopySms');

    const updateSmsPreview = () => {
      const g = smsGuest.value.trim() || 'Familia';
      const p = smsPasses.value.trim() || '2 Pases';
      this.data.guestName = g;
      this.data.guestPasses = p;
      if (this.onUpdateState) this.onUpdateState(this.data);
      smsPreview.value = this.buildSmsText(g, p);
    };

    smsGuest.addEventListener('input', updateSmsPreview);
    smsPasses.addEventListener('input', updateSmsPreview);
    updateSmsPreview();

    btnSendSms.addEventListener('click', () => {
      const text = encodeURIComponent(smsPreview.value);
      window.open(`sms:?&body=${text}`, '_blank');
    });

    btnCopySms.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(smsPreview.value);
        showToast('📋 ¡Texto SMS copiado al portapapeles!');
      } catch (e) {
        smsPreview.select();
        document.execCommand('copy');
        showToast('📋 ¡Texto SMS copiado!');
      }
    });

    // -------------------------------------------------------------
    // QR CODE TAB (LIVE PREVIEW & EXPORT)
    // -------------------------------------------------------------
    const qrLiveImg = modal.querySelector('#qrLivePreviewImg');
    const selectQrTarget = modal.querySelector('#selectQrTarget');
    const btnDownloadQrDirect = modal.querySelector('#btnDownloadQrDirect');
    const btnShareQrDirect = modal.querySelector('#btnShareQrDirect');

    const getSelectedQrUrl = () => {
      const targetType = selectQrTarget ? selectQrTarget.value : 'website';
      if (targetType === 'website') {
        return this.data.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
      }
      if (targetType === 'ceremony') {
        return this.data.ceremonyMapUrl || 'https://maps.google.com';
      }
      if (targetType === 'reception') {
        return this.data.receptionMapUrl || 'https://maps.google.com';
      }
      return this.getRsvpWhatsAppUrl();
    };

    const updateQrPreview = async () => {
      try {
        const url = getSelectedQrUrl();
        const dataUrl = await this.generateQrCodeDataUrl(url);
        if (qrLiveImg) qrLiveImg.src = dataUrl;
      } catch (e) {
        console.warn('QR update error:', e);
      }
    };

    if (selectQrTarget) {
      selectQrTarget.addEventListener('change', updateQrPreview);
    }
    updateQrPreview();

    btnDownloadQrDirect.addEventListener('click', () => {
      downloadQrPng(getSelectedQrUrl());
    });

    btnShareQrDirect.addEventListener('click', async () => {
      try {
        const { file } = await getQrImageFile(getSelectedQrUrl());
        await this.shareOrDownloadFile(file, `Código QR Boda ${this.data.brideName} & ${this.data.groomName}`, toastAlert);
      } catch (e) {
        showToast('Error al compartir QR: ' + e.message, true);
      }
    });
  }
}
