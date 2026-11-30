/**
 * Luxury Single-Sheet PDF & Print Exporter for Wedding Invitations
 * Generates an ultra high-resolution (300 DPI) single-sheet invitation featuring:
 * 1. An ornate frame with deep red roses, golden flourishes, emerald leaves and gold borders
 * 2. Elegant black typography ('Playfair Display', 'Great Vibes', 'Cinzel') for all text
 * 3. The guest's name prominently displayed with their honor passes
 * 4. The phrase: "Gracias por tu compañía" ("Thank you for your company")
 */

import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { getLocalizedValue } from './translations.js';

export class WeddingPdfExporter {
  constructor(data) {
    this.data = data || {};
  }

  loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  wrapCanvasText(ctx, text, maxWidth) {
    if (!text) return [];
    const words = String(text).split(' ');
    const lines = [];
    let currentLine = words[0] || '';

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* -------------------------------------------------------------------------
     ARTISTIC RED ROSES & GOLD FLORAL FRAME RENDERING
     ------------------------------------------------------------------------- */

  drawRose(ctx, x, y, radius, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Deep crimson outer base
    const gradOuter = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius);
    gradOuter.addColorStop(0, '#a30d22');
    gradOuter.addColorStop(0.7, '#800010');
    gradOuter.addColorStop(1, '#4d000a');
    ctx.fillStyle = gradOuter;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Medium petals ring
    ctx.fillStyle = '#c9182b';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * (radius * 0.44);
      const py = Math.sin(a) * (radius * 0.44);
      ctx.beginPath();
      ctx.arc(px, py, radius * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inner bright ruby petals ring
    ctx.fillStyle = '#e61937';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 + 0.35;
      const px = Math.cos(a) * (radius * 0.26);
      const py = Math.sin(a) * (radius * 0.26);
      ctx.beginPath();
      ctx.arc(px, py, radius * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    // Highlighting spiral swirl petal
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath();
    ctx.arc(-radius * 0.08, -radius * 0.08, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Golden center pistil & filigree sparkle
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawRoseBud(ctx, x, y, radius, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Green sepal calyx
    ctx.fillStyle = '#1c4217';
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.85);
    ctx.lineTo(-radius * 0.42, 0);
    ctx.lineTo(radius * 0.42, 0);
    ctx.closePath();
    ctx.fill();

    // Red bud petals
    ctx.fillStyle = '#a30d22';
    ctx.beginPath();
    ctx.arc(0, -radius * 0.2, radius * 0.68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e61937';
    ctx.beginPath();
    ctx.arc(-radius * 0.1, -radius * 0.28, radius * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Gold tip sparkle
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(0, -radius * 0.32, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawGoldEmeraldLeaf(ctx, x, y, length, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Emerald gradient leaf body
    const gradLeaf = ctx.createLinearGradient(0, 0, length, 0);
    gradLeaf.addColorStop(0, '#1a3d16');
    gradLeaf.addColorStop(0.5, '#2e6328');
    gradLeaf.addColorStop(1, '#1a3d16');
    ctx.fillStyle = gradLeaf;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.42, -length * 0.35, length, 0);
    ctx.quadraticCurveTo(length * 0.42, length * 0.35, 0, 0);
    ctx.fill();

    // Gold outline and center vein
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length * 0.88, 0);
    ctx.stroke();

    ctx.restore();
  }

  drawCornerBouquet(ctx, x, y, scale = 1, flipX = false, flipY = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flipX ? -scale : scale, flipY ? -scale : scale);

    // 1. Ornate Gold Filigree Flourishes
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0, 110, 65, 145);
    ctx.quadraticCurveTo(110, 165, 160, 165);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(110, 0, 145, 65);
    ctx.quadraticCurveTo(165, 110, 165, 160);
    ctx.stroke();

    // Delicate inner spiral scrolls
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(38, 38, 22, 0, Math.PI * 1.5);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(75, 75, 18, 0, Math.PI * 1.5);
    ctx.stroke();

    // 2. Emerald leaves branching out
    this.drawGoldEmeraldLeaf(ctx, 48, 48, 68, Math.PI / 4);
    this.drawGoldEmeraldLeaf(ctx, 32, 85, 60, Math.PI / 2.2);
    this.drawGoldEmeraldLeaf(ctx, 85, 32, 60, Math.PI / 9);
    this.drawGoldEmeraldLeaf(ctx, 12, 130, 48, Math.PI / 1.7);
    this.drawGoldEmeraldLeaf(ctx, 130, 12, 48, 0);

    // 3. Rosebuds on ends
    this.drawRoseBud(ctx, 128, 50, 20, Math.PI / 6);
    this.drawRoseBud(ctx, 50, 128, 20, Math.PI / 2.4);
    this.drawRoseBud(ctx, 162, 28, 16, 0);
    this.drawRoseBud(ctx, 28, 162, 16, Math.PI / 2);

    // 4. Secondary red roses
    this.drawRose(ctx, 92, 56, 26);
    this.drawRose(ctx, 56, 92, 26);

    // 5. Main central lush red rose
    this.drawRose(ctx, 66, 66, 38);

    // 6. Gold berries / sparkles
    ctx.fillStyle = '#ffd700';
    [
      [102, 98, 4.5], [98, 102, 4.5], [146, 68, 4], [68, 146, 4],
      [18, 18, 5.5], [28, 12, 3.5], [12, 28, 3.5]
    ].forEach(([bx, by, br]) => {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  drawRedGoldFloralFrame(ctx, cw, ch) {
    // 1. Warm luxury ivory background
    ctx.fillStyle = '#fffdfa';
    ctx.fillRect(0, 0, cw, ch);

    // Subtle soft ivory/pearl radial gradient
    const radial = ctx.createRadialGradient(cw / 2, ch / 2, 250, cw / 2, ch / 2, cw);
    radial.addColorStop(0, '#ffffff');
    radial.addColorStop(1, '#faf6ef');
    ctx.fillStyle = radial;
    ctx.fillRect(45, 45, cw - 90, ch - 90);

    // 2. Double Gold Geometric Perimeter Borders
    ctx.save();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 5;
    ctx.strokeRect(55, 55, cw - 110, ch - 110);

    ctx.lineWidth = 2;
    ctx.strokeRect(74, 74, cw - 148, ch - 148);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(86, 86, cw - 172, ch - 172);
    ctx.restore();

    // 3. Ornate Red Roses & Gold Bouquets at all 4 Corners
    const cornerInset = 60;
    const cornerScale = 1.35;
    this.drawCornerBouquet(ctx, cornerInset, cornerInset, cornerScale, false, false);
    this.drawCornerBouquet(ctx, cw - cornerInset, cornerInset, cornerScale, true, false);
    this.drawCornerBouquet(ctx, cornerInset, ch - cornerInset, cornerScale, false, true);
    this.drawCornerBouquet(ctx, cw - cornerInset, ch - cornerInset, cornerScale, true, true);

    // 4. Delicate Floral Accents at Border Midpoints (Top & Bottom)
    this.drawRoseBud(ctx, cw / 2 - 32, 64, 15, -Math.PI / 2);
    this.drawRose(ctx, cw / 2, 64, 20);
    this.drawRoseBud(ctx, cw / 2 + 32, 64, 15, Math.PI / 2);

    this.drawRoseBud(ctx, cw / 2 - 32, ch - 64, 15, -Math.PI / 2);
    this.drawRose(ctx, cw / 2, ch - 64, 20);
    this.drawRoseBud(ctx, cw / 2 + 32, ch - 64, 15, Math.PI / 2);
  }

  /* -------------------------------------------------------------------------
     EXPORT SINGLE SHEET PDF
     ------------------------------------------------------------------------- */

  async exportPdf(interactiveUrl = null, autoSave = true) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }

    let targetUrl = interactiveUrl;
    let isRsvp = false;
    const lang = this.data.lang || 'es';
    const isEn = (lang === 'en');

    const guestName = (getLocalizedValue('guestName', this.data.guestName, lang) || (isEn ? 'Family & Special Friends' : 'Familia y Amigos Especiales')).trim();
    const guestPasses = (getLocalizedValue('guestPasses', this.data.guestPasses, lang) || (isEn ? '2 Honor Passes' : '2 Pases de Honor')).trim();
    const guestTable = (getLocalizedValue('guestTable', this.data.guestTable, lang) || '').trim();

    const officialDomainUrl = (this.data.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com').trim();
    if (!targetUrl || targetUrl.includes('localhost') || targetUrl.includes('127.0.0.1')) {
      targetUrl = officialDomainUrl;
      isRsvp = false;
    }

    // Elegant Black Lettering Palette
    const blackTypography = {
      primaryBlack: '#000000',
      deepBlack: '#0a0a0a',
      charcoalBlack: '#181818',
      mutedBlack: '#2a2a2a',
      goldAccent: '#d4af37',
      goldDark: '#997a22',
      redFlourish: '#c9182b',
      cardBg: '#ffffff'
    };

    const qrDataUrl = await QRCode.toDataURL(targetUrl, {
      width: 320,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });

    const coupleImg = await this.loadImage(this.data.couplePhotoUrl || '/assets/couple.jpg');
    const qrImg = await this.loadImage(qrDataUrl);

    // High-resolution Single Sheet Canvas (1480 x 2100 px -> 10 px per mm for A5)
    const cw = 1480;
    const ch = 2100;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');

    // 1. Render Luxury Red Roses & Gold Floral Frame
    this.drawRedGoldFloralFrame(ctx, cw, ch);

    ctx.textAlign = 'center';

    // 2. Header Pre-title & Blessing (Elegant Black Letters)
    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = '700 23px "Cinzel", Georgia, serif';
    ctx.fillText(isEn ? 'O U R   W E D D I N G' : 'N U E S T R A   B O D A', cw / 2, 168);

    ctx.fillStyle = blackTypography.mutedBlack;
    ctx.font = 'italic 23px "Playfair Display", Georgia, serif';
    const blessing = getLocalizedValue('parentGreeting', this.data.parentGreeting, lang) || (isEn ? 'With the blessing of God and our families' : 'Con la bendición de Dios y de nuestras familias');
    ctx.fillText(blessing, cw / 2, 204);

    // 3. Couple Photo Circle with Golden Border Ring or Monogram
    const photoY = 312;
    const photoR = 82;
    if (coupleImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cw / 2, photoY, photoR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const aspect = coupleImg.width / coupleImg.height;
      let dw = photoR * 2;
      let dh = photoR * 2;
      if (aspect > 1) dw = dh * aspect;
      else dh = dw / aspect;
      ctx.drawImage(coupleImg, cw / 2 - dw / 2, photoY - dh / 2, dw, dh);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = blackTypography.goldAccent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cw / 2, photoY, photoR + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = blackTypography.goldAccent;
      ctx.beginPath();
      ctx.arc(cw / 2, photoY, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic bold 34px "Playfair Display", Georgia, serif';
      ctx.fillText(this.data.initials || 'G & O', cw / 2, photoY + 11);
    }

    // 4. Couple Calligraphy Names in Elegant Pure Black
    const bride = this.data.brideName || 'Gina';
    const groom = this.data.groomName || 'One';
    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = '400 90px "Great Vibes", "Playfair Display", cursive';
    ctx.fillText(`${bride}  &  ${groom}`, cw / 2, 478);

    // Romantic Quote in Elegant Black/Charcoal Serif
    ctx.fillStyle = blackTypography.mutedBlack;
    ctx.font = 'italic 22px "Playfair Display", Georgia, serif';
    const quoteVal = getLocalizedValue('quote', this.data.quote, lang) || (isEn ? 'Love is not seen with the eyes, but with the soul.' : 'El amor no se mira con los ojos, sino con el alma.');
    const quoteLines = this.wrapCanvasText(ctx, `“${quoteVal}”`, cw - 360).slice(0, 2);
    let qY = 520;
    quoteLines.forEach((line) => {
      ctx.fillText(line, cw / 2, qY);
      qY += 28;
    });

    // 5. GUEST PRESENTATION BANNER (WITH GUEST NAME & "GRACIAS POR TU COMPAÑÍA")
    const guestBoxY = 575;
    const guestBoxH = 250;
    const guestBoxW = cw - 280;
    const guestBoxX = 140;

    ctx.save();
    ctx.fillStyle = blackTypography.cardBg;
    this.drawRoundRect(ctx, guestBoxX, guestBoxY, guestBoxW, guestBoxH, 24);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = blackTypography.goldAccent;
    ctx.stroke();

    // Inner ornamental border
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
    this.drawRoundRect(ctx, guestBoxX + 10, guestBoxY + 10, guestBoxW - 20, guestBoxH - 20, 16);
    ctx.stroke();

    // Guest Badge Header
    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = '700 19px "Cinzel", Georgia, serif';
    ctx.fillText(isEn ? '✦   P E R S O N A L   I N V I T A T I O N   ✦' : '✦   P A S E   D E   H O N O R   E   I N V I T A D O S   ✦', cw / 2, guestBoxY + 42);

    ctx.fillStyle = blackTypography.mutedBlack;
    ctx.font = 'italic 21px "Playfair Display", Georgia, serif';
    ctx.fillText(isEn ? 'We have the honor of inviting especially:' : 'Tenemos el honor de invitar especialmente a:', cw / 2, guestBoxY + 74);

    // Guest Name in Great Vibes Calligraphy - Elegant Pure Black
    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = '400 62px "Great Vibes", "Playfair Display", cursive';
    ctx.fillText(guestName, cw / 2, guestBoxY + 134);

    // Passes & Table line in Elegant Black
    ctx.fillStyle = blackTypography.deepBlack;
    ctx.font = 'italic 600 24px "Playfair Display", Georgia, serif';
    const guestDetailsLine = guestTable ? `${guestPasses}   •   ${guestTable}` : guestPasses;
    ctx.fillText(guestDetailsLine, cw / 2, guestBoxY + 174);

    // Prominent Gratitude Banner inside Guest Presentation Box
    ctx.strokeStyle = blackTypography.goldAccent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cw / 2 - 160, guestBoxY + 192);
    ctx.lineTo(cw / 2 + 160, guestBoxY + 192);
    ctx.stroke();

    const gratitudeText = isEn ? '“ Thank you for your company ”' : '“ Gracias por tu compañía ”';
    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = 'italic 700 22px "Playfair Display", Georgia, serif';
    ctx.fillText(gratitudeText, cw / 2, guestBoxY + 224);

    // Flourish emblems beside gratitude
    ctx.fillStyle = blackTypography.redFlourish;
    ctx.font = '18px serif';
    ctx.fillText('❦', cw / 2 - 185, guestBoxY + 224);
    ctx.fillText('❦', cw / 2 + 185, guestBoxY + 224);
    ctx.restore();

    // 6. Date Presentation Box
    const dateBoxY = 850;
    ctx.save();
    ctx.fillStyle = blackTypography.cardBg;
    this.drawRoundRect(ctx, 220, dateBoxY, cw - 440, 115, 20);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = blackTypography.goldAccent;
    ctx.stroke();

    const cerMainDate = (getLocalizedValue('weddingDateText', this.data.weddingDateText, lang) || (isEn ? 'Friday, December 18, 2026' : 'Viernes 18 de Diciembre 2026')).trim();
    const recMainDate = (getLocalizedValue('receptionDateText', this.data.receptionDateText || this.data.weddingDateText, lang) || cerMainDate).trim();
    const hasDifferentDates = recMainDate && cerMainDate && (recMainDate.toLowerCase() !== cerMainDate.toLowerCase());

    if (hasDifferentDates) {
      ctx.fillStyle = blackTypography.primaryBlack;
      ctx.font = '700 23px "Playfair Display", Georgia, serif';
      ctx.fillText(`⛪ ${cerMainDate}   |   🥂 ${recMainDate}`, cw / 2, dateBoxY + 48);
    } else {
      ctx.fillStyle = blackTypography.primaryBlack;
      ctx.font = '700 30px "Playfair Display", Georgia, serif';
      ctx.fillText(cerMainDate, cw / 2, dateBoxY + 48);
    }

    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = '600 22px "Cinzel", Georgia, serif';
    const cerHeader = isEn ? 'CEREMONY' : 'CEREMONIA';
    const recHeader = isEn ? 'RECEPTION' : 'RECEPCIÓN';
    ctx.fillText(
      `${cerHeader}: ${this.data.ceremonyTime || '16:00 hrs'}   |   ${recHeader}: ${this.data.receptionTime || '18:30 hrs'}`,
      cw / 2,
      dateBoxY + 88
    );
    ctx.restore();

    // 7. Locations Side-by-Side Cards (Dual Columns)
    const locY = 988;
    const locW = 560;
    const locH = 260;
    const leftX = 140;
    const rightX = cw - 140 - locW;

    // Left Card: Ceremony
    ctx.save();
    ctx.fillStyle = blackTypography.cardBg;
    this.drawRoundRect(ctx, leftX, locY, locW, locH, 20);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = blackTypography.goldAccent;
    ctx.stroke();

    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = '700 21px "Cinzel", Georgia, serif';
    ctx.fillText(isEn ? 'RELIGIOUS CEREMONY' : 'CEREMONIA RELIGIOSA', leftX + locW / 2, locY + 46);

    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = 'italic 700 27px "Playfair Display", Georgia, serif';
    const cerPlaceLines = this.wrapCanvasText(ctx, this.data.ceremonyPlace || 'Catedral Basílica', locW - 50).slice(0, 2);
    let cpY = locY + 90;
    cerPlaceLines.forEach(l => { ctx.fillText(l, leftX + locW / 2, cpY); cpY += 32; });

    ctx.fillStyle = blackTypography.mutedBlack;
    ctx.font = '400 21px "Playfair Display", Georgia, serif';
    const cerAddrLines = this.wrapCanvasText(ctx, this.data.ceremonyAddress || '', locW - 60).slice(0, 2);
    cerAddrLines.forEach(l => { ctx.fillText(l, leftX + locW / 2, cpY + 6); cpY += 28; });

    if (cerMainDate) {
      ctx.fillStyle = blackTypography.charcoalBlack;
      ctx.font = '600 17px "Cinzel", Georgia, serif';
      const dateWord = isEn ? 'Date: ' : 'Fecha: ';
      ctx.fillText(`${dateWord}${cerMainDate}`, leftX + locW / 2, locY + locH - 50);
    }

    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = '600 20px "Cinzel", Georgia, serif';
    const timeWord = isEn ? 'Time: ' : 'Hora: ';
    ctx.fillText(`${timeWord}${this.data.ceremonyTime || '16:00 hrs'}`, leftX + locW / 2, locY + locH - 24);
    ctx.restore();

    // Right Card: Reception
    ctx.save();
    ctx.fillStyle = blackTypography.cardBg;
    this.drawRoundRect(ctx, rightX, locY, locW, locH, 20);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = blackTypography.goldAccent;
    ctx.stroke();

    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = '700 21px "Cinzel", Georgia, serif';
    ctx.fillText(isEn ? 'RECEPTION & BANQUET' : 'RECEPCIÓN & BANQUETE', rightX + locW / 2, locY + 46);

    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = 'italic 700 27px "Playfair Display", Georgia, serif';
    const recPlaceLines = this.wrapCanvasText(ctx, this.data.receptionPlace || 'Hacienda Los Jardines', locW - 50).slice(0, 2);
    let rpY = locY + 90;
    recPlaceLines.forEach(l => { ctx.fillText(l, rightX + locW / 2, rpY); rpY += 32; });

    ctx.fillStyle = blackTypography.mutedBlack;
    ctx.font = '400 21px "Playfair Display", Georgia, serif';
    const recAddrLines = this.wrapCanvasText(ctx, this.data.receptionAddress || '', locW - 60).slice(0, 2);
    recAddrLines.forEach(l => { ctx.fillText(l, rightX + locW / 2, rpY + 6); rpY += 28; });

    if (recMainDate) {
      ctx.fillStyle = blackTypography.charcoalBlack;
      ctx.font = '600 17px "Cinzel", Georgia, serif';
      const dateWord = isEn ? 'Date: ' : 'Fecha: ';
      ctx.fillText(`${dateWord}${recMainDate}`, rightX + locW / 2, locY + locH - 50);
    }

    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = '600 20px "Cinzel", Georgia, serif';
    ctx.fillText(`${timeWord}${this.data.receptionTime || '18:30 hrs'}`, rightX + locW / 2, locY + locH - 24);
    ctx.restore();

    // 8. Dress Code & Special Notes (In Elegant Black, Zero Children Restriction)
    const detailsY = 1272;
    ctx.save();
    ctx.fillStyle = blackTypography.cardBg;
    this.drawRoundRect(ctx, 140, detailsY, cw - 280, 132, 20);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = blackTypography.goldAccent;
    ctx.stroke();

    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = '700 21px "Cinzel", Georgia, serif';
    const dressLabel = isEn ? 'DRESS CODE: ' : 'CÓDIGO DE VESTIMENTA: ';
    const dressVal = getLocalizedValue('dressCode', this.data.dressCode, lang) || (isEn ? 'Black Tie / Formal' : 'Formal Riguroso');
    ctx.fillText(`${dressLabel}${dressVal.toUpperCase()}`, cw / 2, detailsY + 48);

    ctx.fillStyle = blackTypography.mutedBlack;
    ctx.font = 'italic 21px "Playfair Display", Georgia, serif';
    const noteLine = (this.data.specialNotes && this.data.specialNotes.trim())
      ? this.data.specialNotes.trim()
      : (isEn ? '“ We look forward to celebrating this memorable day with you ”' : '“ Los esperamos con gran alegría para celebrar este día inolvidable ”');
    const wrappedNote = this.wrapCanvasText(ctx, noteLine, cw - 340)[0] || '';
    ctx.fillText(wrappedNote, cw / 2, detailsY + 92);
    ctx.restore();

    // 9. Interactive RSVP & QR Box
    const qrBoxY = 1432;
    const qrBoxH = 430;
    ctx.save();
    ctx.fillStyle = blackTypography.cardBg;
    this.drawRoundRect(ctx, 140, qrBoxY, cw - 280, qrBoxH, 24);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = blackTypography.goldAccent;
    ctx.stroke();

    if (qrImg) {
      ctx.drawImage(qrImg, 190, qrBoxY + 45, 340, 340);
      ctx.strokeStyle = blackTypography.goldAccent;
      ctx.lineWidth = 2;
      ctx.strokeRect(190, qrBoxY + 45, 340, 340);
    }

    ctx.textAlign = 'left';
    const textLeft = 575;
    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = '700 28px "Cinzel", Georgia, serif';
    ctx.fillText(isRsvp ? (isEn ? 'RSVP CONFIRMATION' : 'CONFIRMACIÓN DE ASISTENCIA') : (isEn ? 'INTERACTIVE INVITATION' : 'INVITACIÓN INTERACTIVA'), textLeft, qrBoxY + 92);

    ctx.fillStyle = blackTypography.charcoalBlack;
    ctx.font = 'italic 600 23px "Playfair Display", Georgia, serif';
    const deadlinePrefix = isEn ? 'Please confirm before ' : 'Favor de confirmar antes del ';
    const deadlineVal = getLocalizedValue('rsvpDeadline', this.data.rsvpDeadline, lang) || (isEn ? 'December 05, 2026' : '05 Diciembre de 2026');
    ctx.fillText(`${deadlinePrefix}${deadlineVal}`, textLeft, qrBoxY + 134);

    ctx.fillStyle = blackTypography.mutedBlack;
    ctx.font = '400 22px "Playfair Display", Georgia, serif';
    const displayDomain = officialDomainUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    const qrLines = isEn ? [
      `Custom pass for: ${guestName}`,
      `Web: ${displayDomain}`,
      'Scan the QR code with your mobile camera',
      'or tap the golden button to open the interactive invitation.'
    ] : [
      `Pase personalizado para: ${guestName}`,
      `Web: ${displayDomain}`,
      'Escanea el código QR con la cámara de tu celular',
      'o toca el botón dorado para ver la invitación interactiva.'
    ];
    let qly = qrBoxY + 180;
    qrLines.forEach(line => {
      ctx.fillText(line, textLeft, qly);
      qly += 34;
    });

    // Golden CTA Button
    ctx.fillStyle = blackTypography.goldAccent;
    this.drawRoundRect(ctx, textLeft, qrBoxY + 322, 680, 66, 33);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#111111';
    ctx.font = '700 21px "Cinzel", Georgia, serif';
    const ctaText = isRsvp
      ? (isEn ? 'CONFIRM RSVP VIA WHATSAPP  ▸' : 'CONFIRMAR ASISTENCIA POR WHATSAPP  ▸')
      : (isEn ? 'OPEN INTERACTIVE INVITATION  ▸' : 'ABRIR INVITACIÓN INTERACTIVA  ▸');
    ctx.fillText(ctaText, textLeft + 340, qrBoxY + 363);
    ctx.restore();

    // 10. Calligraphy Footer Signature & Gratitude Phrase
    ctx.textAlign = 'center';
    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = '400 54px "Great Vibes", "Playfair Display", cursive';
    ctx.fillText(`${bride} & ${groom}`, cw / 2, 1948);

    ctx.fillStyle = blackTypography.primaryBlack;
    ctx.font = 'italic 700 25px "Playfair Display", Georgia, serif';
    ctx.fillText(gratitudeText, cw / 2, 1988);

    // Export high-resolution canvas into exactly ONE page A5 jsPDF (148 x 210 mm)
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5'
    });

    const pageImgData = canvas.toDataURL('image/jpeg', 0.96);
    doc.addImage(pageImgData, 'JPEG', 0, 0, 148, 210);

    // Clickable links on PDF
    if (this.data.ceremonyMapUrl) {
      doc.link(14, 98.8, 56, 26, { url: this.data.ceremonyMapUrl });
    }
    if (this.data.receptionMapUrl) {
      doc.link(78, 98.8, 56, 26, { url: this.data.receptionMapUrl });
    }
    doc.link(14, 143.2, 120, 43, { url: targetUrl });

    const filename = `Invitacion_Boda_${this.sanitize(this.data.brideName)}_y_${this.sanitize(this.data.groomName)}.pdf`;
    if (autoSave) {
      doc.save(filename);
    }
    const blob = doc.output('blob');
    return { filename, blob, doc, targetUrl };
  }

  sanitize(str) {
    return (str || 'Boda').replace(/[^a-zA-Z0-9]/g, '_');
  }
}
