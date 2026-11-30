/**
 * Comprehensive Bilingual Translations Dictionary (ES / EN)
 * Supports full Spanish and English localization for all menus,
 * buttons, labels, placeholders, card sections, and countdown units.
 */

export const translations = {
  es: {
    langCode: 'es',
    langName: 'Español',
    brandTitle: 'ELEGANCE NUPCIAL',
    brandSubtitle: 'Estudio de Invitaciones Animadas para Boda',
    btnAdminProfile: '👑 Perfil del Administrador',
    btnSwitchGuest: '👁️ Vista de Invitados (Bloquear)',
    btnPrint: '🖨️ Imprimir Invitación',
    btnDownloadPdf: '📄 Descargar PDF con QR',
    btnDownloadVideo: '🎬 Descargar Video MP4',
    btnDownloadHtml: '💾 Guardar Tarjeta Web (.html)',
    btnDownloadQr: '📱 Código QR (PNG)',
    btnShare: '📦 Enviar Invitación (Multimedia / SMS)',
    btnFloatingAdminUnlock: '🔒 Perfil del Administrador',
    editorTitle: '👑 PERFIL DEL ADMINISTRADOR (MAIN USER)',
    saveBadgeActive: '✓ Perfil de Administrador activo · Todos los cambios guardados',
    realTimeSaved: '✓ Guardado en tiempo real',
    allChangesSaved: '✨ ¡Todos los cambios guardados en Main User!',
    btnSaveMain: '💾 Guardar Cambios',
    btnResetDemo: 'Restaurar Ejemplo',
    adminInlineBanner: '✏️ <strong>Edición Libre Activa:</strong> Edita desde este panel o haz clic directamente sobre cualquier texto de la invitación para modificar lo que quieras.',
    
    // Tabs
    tabNovios: '💍 Novios & Invitado',
    tabFecha: '📅 Fecha & Hora',
    tabLugares: '📍 Ubicaciones',
    tabMedia: '📷 Foto, Video & Música',
    tabSlideshow: '🎞️ Video con Fotos',
    tabItinerario: '🥂 Itinerario',
    tabDetalles: '👗 Vestimenta',
    tabRsvp: '💬 Invitados & RSVP',
    tabEstilos: '🎨 Temas & Efectos',
    tabAdmin: '👑 Perfil del Administrador',

    // Tab 1: Novios
    t1Title: 'Los Novios & Monograma',
    t1Subtitle: 'Ingresa los nombres de la pareja y los datos del invitado como parte de la presentación.',
    labelBrideName: 'Nombre de la Novia:',
    labelGroomName: 'Nombre del Novio:',
    labelInitials: 'Iniciales para el Sello de Cera: (Máx 5 letras)',
    labelParentGreeting: 'Dedicatoria / Bendición:',
    labelQuote: 'Frase Romántica / Pensamiento:',
    guestBoxTitle: '🎟️ Datos de los Invitados (Para Presentación e Impresión)',
    guestBoxSubtitle: 'Esta información se integra con la misma tipografía elegante dentro de la presentación al ver e imprimir la invitación.',
    labelGuestName: 'Nombre del Invitado o Familia:',
    labelGuestPasses: 'Pases Reservados:',
    labelGuestTable: 'Mesa / Dedicatoria:',

    // Tab 2: Fecha
    t2Title: 'Fecha del Evento',
    t2Subtitle: 'Define el día del enlace nupcial para activar la cuenta regresiva en vivo.',
    labelWeddingDateText: 'Fecha Escrita de la Ceremonia (para la tarjeta):',
    labelWeddingDateIso: 'Fecha para Cuenta Regresiva:',
    labelCeremonyTime: 'Hora de Inicio de la Ceremonia:',

    // Tab 3: Lugares
    t3Title: 'Ceremonia & Recepción',
    t3Subtitle: 'Configura los nombres de las locaciones y los enlaces directos a Google Maps.',
    ceremonyBoxTitle: '⛪ Ceremonia Religiosa o Civil',
    labelCeremonyPlace: 'Lugar del Templo / Salón:',
    labelCeremonyAddress: 'Dirección Completa:',
    labelCeremonyMapUrl: 'Enlace de Google Maps:',
    receptionBoxTitle: '🥂 Recepción, Banquete & Fiesta',
    labelReceptionDateText: 'Fecha de la Recepción (si es distinta a la ceremonia):',
    receptionDateHint: 'Dejar igual que la ceremonia o escribir una fecha diferente.',
    labelReceptionPlace: 'Salón o Hacienda:',
    labelReceptionAddress: 'Dirección Completa:',
    labelReceptionTime: 'Hora de Recepción:',
    labelReceptionMapUrl: 'Enlace de Google Maps:',

    // Tab 4: Media
    t4Title: 'Fotografía, Video & Música',
    t4Subtitle: 'Sube tus fotos y videos o usa las opciones exclusivas de alta calidad.',
    labelCouplePhoto: 'Fotografía de los Novios:',
    btnSelectPhoto: '📷 Seleccionar / Cambiar Foto de mi PC',
    btnRestorePhoto: '🔄 Restaurar',
    photoDropText: 'O arrastra tu foto aquí para cambiarla',
    photoDropHint: 'Formatos soportados: JPG, PNG, WEBP, HEIC',
    photoUrlHint: 'O pegar enlace directo (URL) de una imagen:',
    photoPresetsLabel: 'O elige una foto romántica prediseñada:',
    photoPreset1: '🌸 Jardín Dorado',
    photoPreset2: '🌿 Marco Floral',
    photoPreset3: '💌 Sello Nupcial',
    labelPhotoPos: 'Enfoque de la foto:',
    labelPhotoFit: 'Ajuste de imagen:',
    photoFitCover: 'Llenar marco (Cover)',
    photoFitContain: 'Foto completa (Contain)',
    labelRomanticVideo: 'Video Romántico de los Novios: (Opcional)',
    videoDropText: 'Subir video corto (.mp4) de la pareja',
    videoDropHint: 'Se reproducirá dentro de la invitación interactiva',
    videoUrlHint: 'O ingresa una URL de video directa:',
    slideshowShortcutTitle: '¿Quieres crear un video con tus fotos?',
    slideshowShortcutDesc: 'Sube varias fotos de la pareja, agrega recuerdos o frases y genera un video en MP4 con música para tu boda.',
    btnOpenSlideshowCreator: '🎬 Abrir Creador de Video con Fotos',
    labelMusicTrack: 'Música de Fondo:',
    musicNone: '🔇 Sin música de fondo (En silencio)',
    musicCanon: '🎼 Canon de Pachelbel en Re Mayor (Sinfonía Nupcial)',
    musicPiano: '🎹 Vals Romántico de Piano',
    musicCustom: '🎵 Subir mi propia canción (.mp3)',
    labelVolume: 'Volumen de la música:',

    // Tab 5: Slideshow Creator
    t5Title: 'Creador de Video con Fotos',
    t5Subtitle: 'Sube las fotografías que desees desde tu PC, añade frases o dedicatorias a cada momento y genera un video cinematográfico musicalizado en formato MP4.',
    btnUploadSlideshow: '📸 Seleccionar Fotos de mi PC (Una o varias)',
    btnDemoSlideshow: '🌸 Fotos de Ejemplo',
    slideshowDropText: 'Arrastra aquí varias fotos de tu PC',
    slideshowDropHint: 'Puedes seleccionar múltiples archivos JPG, PNG o WEBP a la vez',
    slideshowEmptyTitle: 'Aún no has agregado fotos',
    slideshowEmptyDesc: 'Haz clic en "Seleccionar Fotos de mi PC" arriba o en "Fotos de Ejemplo" para comenzar a armar tu video romántico.',
    labelSlideDuration: 'Tiempo por Fotografía:',
    labelSlideMusic: 'Música de Acompañamiento:',
    btnGenerateSlideshow: '🎬 Generar y Descargar Video MP4 de Fotos',
    slideshowReadyTitle: '✨ ¡Tu video con fotos está listo!',
    btnDownloadSlideshowAgain: '💾 Descargar Video MP4',
    btnApplySlideshowToCard: '💌 Usar en mi Invitación',

    // Tab 6: Itinerario
    t6Title: 'Itinerario del Día',
    t6Subtitle: 'Permite a tus invitados conocer los momentos clave de tu celebración.',
    labelTime: 'Hora',
    labelEvent: 'Evento',

    // Tab 7: Vestimenta
    t7Title: 'Código de Vestimenta',
    t7Subtitle: 'Indica la etiqueta de vestimenta recomendada para tus invitados.',
    labelDressCode: 'Código de Vestimenta:',
    labelSpecialNotes: 'Nota Adicional (Opcional):',

    // Tab 8: RSVP
    t8Title: 'Confirmación de Asistencia (RSVP)',
    t8Subtitle: 'Gestiona la lista de invitados que confirman su asistencia y configura tu enlace directo de WhatsApp.',
    labelWhatsappPhone: 'Número de WhatsApp (con lada de país):',
    labelRsvpDeadline: 'Fecha Límite de Confirmación:',
    lblStatTotal: 'Total Registrados',
    lblStatAttending: 'Asistirán',
    lblStatPasses: 'Pases Confirmados',
    lblStatDeclined: 'No Asistirán',
    rsvpSearchPlaceholder: '🔍 Buscar invitado por nombre...',
    btnOpenAddGuestModal: '➕ Agregar Manual',
    btnExportRsvpCsv: '📥 Descargar CSV',
    btnCopyRsvpText: '📋 Copiar Lista',

    // Tab 9: Estilos
    t9Title: 'Paleta de Colores & Efectos',
    t9Subtitle: 'Elige el estilo visual y el tipo de partículas animadas que flotarán en pantalla.',
    themeGoldTitle: 'Oro Champaña', themeGoldDesc: 'Clásico y Luminoso',
    themeRoseTitle: 'Oro Rosa & Rubor', themeRoseDesc: 'Romántico y Dulce',
    themeEmeraldTitle: 'Esmeralda Imperial', themeEmeraldDesc: 'Bosque y Realeza',
    themeBurgundyTitle: 'Borgoña Terciopelo', themeBurgundyDesc: 'Pasión y Elegancia',
    labelParticles: 'Animación de Partículas Flotantes:',
    particlesBoth: '🌸 Pétalos de Rosa + Destellos Dorados (Recomendado)',
    particlesPetals: '🌸 Solo Pétalos de Rosa Suaves',
    particlesSparkles: '✨ Solo Destellos y Polvo de Estrellas',

    // Tab 10: Admin
    t10Title: '👑 Perfil del Administrador (Main User)',
    t10Subtitle: 'Desde aquí tienes control total sobre toda la invitación. La contraseña de acceso es privada y jamás se muestra a los invitados.',
    adminEditModeTitle: '✏️ Modo de Edición Libre Total',
    adminEditModeDesc: 'Como Administrador puedes editar todos los campos desde las pestañas de este panel o hacer clic directamente sobre cualquier título, nombre o texto dentro de la tarjeta de invitación para escribir lo que quieras. Todo se guarda automáticamente en la cuenta principal (Main User).',
    btnLockGuestView: '🔒 Pasar a Vista de Invitados (Bloquear Edición)',
    adminSecurityNotice: '🛡️ Tu contraseña de Administrador está protegida y encriptada. Nadie tiene acceso a ella ni existe ninguna opción en pantalla para cambiarla o agregarla, garantizando que únicamente tú puedas ingresar al perfil de administrador.',

    // Preview Toolbar
    btnViewPhone: '📱 Vista Móvil',
    btnViewFull: '🖥️ Pantalla Completa',
    btnReplayEnvelope: '✉️ Cerrar Sobre',
    btnPrintToolbar: '🖨️ Imprimir',
    btnLangToggle: '🌐 Idioma: Español',

    // Envelope Screen
    envelopeHeader: 'INVITACIÓN DE BODA',
    envelopeGuestPrefix: 'Para:',
    envelopeSealAction: 'ABRIR',
    envelopeTapHint: '✨ TOCA EL SELLO DORADO PARA ABRIR ✨',

    // Invitation Card
    cardPreheader: 'NUESTRA BODA',
    cardHonorLabel: 'Tenemos el honor de invitar a',
    cardPersonalOrnament: '✦ INVITACIÓN PERSONAL ✦',
    cardCountdownTitle: 'TIEMPO PARA EL GRAN DÍA',
    countdownDays: 'Días',
    countdownHours: 'Horas',
    countdownMins: 'Min',
    countdownSecs: 'Seg',
    ceremonyCardTitle: 'Ceremonia Religiosa',
    receptionCardTitle: 'Recepción & Fiesta',
    receptionDatePrefix: 'Fecha:',
    btnViewMaps: '📍 Ver Mapa en Google Maps',
    itineraryCardTitle: 'Itinerario del Día',
    dressCodeCardTitle: 'Código de Vestimenta',
    rsvpCardTitle: 'Confirmación de Asistencia',
    rsvpDeadlinePrefix: 'Favor de confirmar antes del',
    btnRsvpWhatsapp: '💬 Confirmar por WhatsApp',
    btnRsvpWhatsappYes: '💬 Enviar Confirmación por WhatsApp',
    btnRsvpWhatsappNo: '💬 Notificar por WhatsApp',
    lblCardRsvpYes: 'Sí Asistiré',
    lblCardRsvpNo: 'No Podré Asistir',
    cardRsvpStatusYes: '✨ Gracias por confirmar tu asistencia',
    cardRsvpStatusNo: '💌 Gracias por tus buenos deseos, te esperamos si cambias de opinion',
    presEndTitleYes: '¡Gracias por confirmar tu asistencia!',
    presEndMsgYes: 'Esperamos con alegría celebrar este día tan especial contigo.',
    presEndTitleNo: 'Gracias por tus buenos deseos, te esperamos si cambias de opinion',
    presEndMsgNo: 'Apreciamos con todo el corazón tu cariño. Si tus planes cambian, siempre serás bienvenido(a) a celebrar con nosotros.',
    presEndTitlePrompt: '¿Nos acompañarás en este día tan especial?',
    presEndMsgPrompt: 'Por favor confirma tu asistencia para reservar tus pases de honor:',
    btnPresChangeToYes: '✨ Cambiar a "Sí Asistiré"',
    btnPresContinue: '💌 Ver Invitación',
    btnPresPrint: '🖨️ Imprimir',
    btnPresPdf: '📄 Descargar PDF',
    presentationPillText: '🎵 Video y Música Nupcial',
    lblCardPrint: 'Imprimir Mi Invitación',
    lblCardPdf: 'Descargar PDF',
    lblGuestBannerPrint: 'Imprimir Mi Invitación',
    lblGuestBannerPdf: 'Descargar PDF',
    btnChangePhotoOverlay: '📷 Cambiar foto',

    // Dedicated Website Card & Presentation Modal
    websiteCardTitle: '🌐 NUESTRA PÁGINA WEB OFICIAL',
    websiteCardDesc: 'Escanea el código QR con la cámara de tu celular o entra directamente desde el enlace:',
    btnOpenWebsiteDirect: '🌐 Abrir Página Web',
    btnPrintFromWebCard: '🖨️ Imprimir Invitación',
    presEndQrTitle: '🌐 PÁGINA WEB & CÓDIGO QR OFICIAL',
    presEndQrDesc: 'Escanea el código QR con tu celular o pulsa el enlace para abrir nuestra página web:',
    lblPresPrint: 'Imprimir Invitación',
    lblPresPdf: 'Descargar PDF para Imprimir',
    lblPresContinue: 'Ver Detalles en la Web',
    btnPresPromptYes: '✅ Sí Asistiré',
    btnPresPromptNo: '❌ No Podré Asistir',

    // Smartphone Entry Screen Modal (Bilingual & Attendance)
    entryModalTitle: 'BIENVENIDO A NUESTRA BODA',
    entryModalSubtitle: 'Por favor selecciona tu idioma y confirma tu asistencia a nuestro enlace.',
    entryLangPrompt: '1. Selecciona tu idioma / Select your language:',
    entryGuestPrompt: '2. Ingresa tu nombre o apellido:',
    entryGuestPlaceholder: 'Ej: Familia Morales Hernández / Juan Pérez',
    entryRsvpPrompt: '3. ¿Nos acompañarás en este día tan especial?',
    entryRsvpYes: '✅ Sí, asistiré con alegría',
    entryRsvpNo: '❌ Lo siento, no podré asistir',
    entryPassesPrompt: 'Pases para ustedes:',
    btnEnterInvitation: '✨ Abrir Mi Invitación',
    btnEntryPrint: '🖨️ Imprimir Invitación',
    btnEntryDownloadPdf: '📄 Descargar PDF',
    entryAdminBtnText: '👑 Usuario Administrador',

    // Default Wedding Text Templates
    defaultValues: {
      parentGreeting: 'Con la bendición de Dios y de nuestras familias',
      quote: 'El amor no se mira con los ojos, sino con el alma... Y hoy queremos celebrar el inicio de nuestra historia contigo.',
      guestName: 'Familia y Amigos Especiales',
      guestPasses: '2 Pases de Honor',
      guestTable: 'Mesa Principal VIP',
      weddingDateText: 'Sábado, 24 de Octubre de 2026',
      receptionDateText: 'Sábado, 24 de Octubre de 2026',
      ceremonyTime: '16:00 hrs',
      receptionTime: '18:30 hrs',
      ceremonyPlace: 'Catedral Basílica Metropolitana',
      ceremonyAddress: 'Av. Independencia #100, Centro Histórico',
      receptionPlace: 'Hacienda Real Los Jardines',
      receptionAddress: 'Carretera Nacional Km 12.5, Jardín Real',
      itinLabel1: 'Ceremonia Religiosa',
      itinLabel2: 'Cóctel de Bienvenida & Fotos',
      itinLabel3: 'Banquete Nupcial',
      itinLabel4: 'Primer Vals de los Novios',
      itinLabel5: 'Gran Fiesta y Brindis',
      dressCode: 'Formal Riguroso',
      specialNotes: '',
      rsvpDeadline: '01 de Octubre de 2026',
      preheaderText: 'NUESTRA BODA',
      guestOrnamentText: '✦ INVITACIÓN PERSONAL ✦',
      guestHonorLabelText: 'Tenemos el honor de invitar a',
      countdownTitleText: 'TIEMPO PARA EL GRAN DÍA',
      ceremonyTitleText: 'Ceremonia Religiosa',
      receptionTitleText: 'Recepción & Fiesta',
      itineraryTitleText: 'Itinerario del Día',
      dressCodeTitleText: 'Código de Vestimenta',
      rsvpTitleText: 'Confirmación de Asistencia'
    }
  },

  en: {
    langCode: 'en',
    langName: 'English',
    brandTitle: 'WEDDING ELEGANCE',
    brandSubtitle: 'Animated Wedding Invitation Studio',
    btnAdminProfile: '👑 Admin Profile',
    btnSwitchGuest: '👁️ Guest View (Lock)',
    btnPrint: '🖨️ Print Invitation',
    btnDownloadPdf: '📄 Download PDF with QR',
    btnDownloadVideo: '🎬 Download MP4 Video',
    btnDownloadHtml: '💾 Save Web Card (.html)',
    btnDownloadQr: '📱 QR Code (PNG)',
    btnShare: '📦 Send Invitation (Media / SMS)',
    btnFloatingAdminUnlock: '🔒 Admin Profile',
    editorTitle: '👑 ADMINISTRATOR PROFILE (MAIN USER)',
    saveBadgeActive: '✓ Administrator Profile active · All changes saved',
    realTimeSaved: '✓ Saved in real time',
    allChangesSaved: '✨ All changes saved in Main User!',
    btnSaveMain: '💾 Save Changes',
    btnResetDemo: 'Reset to Demo',
    adminInlineBanner: '✏️ <strong>Live Direct Editing:</strong> Edit from this panel or click directly on any text in the invitation to change whatever you want.',
    
    // Tabs
    tabNovios: '💍 Couple & Guest',
    tabFecha: '📅 Date & Time',
    tabLugares: '📍 Locations',
    tabMedia: '📷 Photo, Video & Music',
    tabSlideshow: '🎞️ Photo Slideshow',
    tabItinerario: '🥂 Itinerary',
    tabDetalles: '👗 Dress Code',
    tabRsvp: '💬 Guests & RSVP',
    tabEstilos: '🎨 Themes & Effects',
    tabAdmin: '👑 Admin Profile',

    // Tab 1: Couple & Guest
    t1Title: 'The Bride & Groom & Monogram',
    t1Subtitle: 'Enter the couple\'s names and guest details as part of the invitation presentation.',
    labelBrideName: 'Bride\'s Name:',
    labelGroomName: 'Groom\'s Name:',
    labelInitials: 'Wax Seal Monogram: (Max 5 letters)',
    labelParentGreeting: 'Dedication / Blessing:',
    labelQuote: 'Romantic Quote / Thought:',
    guestBoxTitle: '🎟️ Guest Details (For Presentation & Print)',
    guestBoxSubtitle: 'This information is seamlessly styled with luxury typography when viewing and printing the invitation.',
    labelGuestName: 'Guest or Family Name:',
    labelGuestPasses: 'Reserved Passes:',
    labelGuestTable: 'Table / Dedication:',

    // Tab 2: Date & Time
    t2Title: 'Event Date & Time',
    t2Subtitle: 'Set the wedding day to activate the live countdown.',
    labelWeddingDateText: 'Written Ceremony Date (for the card):',
    labelWeddingDateIso: 'Date for Live Countdown:',
    labelCeremonyTime: 'Ceremony Start Time:',

    // Tab 3: Locations
    t3Title: 'Ceremony & Reception',
    t3Subtitle: 'Set venue names and direct Google Maps links.',
    ceremonyBoxTitle: '⛪ Religious or Civil Ceremony',
    labelCeremonyPlace: 'Church / Chapel Venue:',
    labelCeremonyAddress: 'Full Address:',
    labelCeremonyMapUrl: 'Google Maps Link:',
    receptionBoxTitle: '🥂 Reception, Banquet & Party',
    labelReceptionDateText: 'Reception Date (if different from ceremony):',
    receptionDateHint: 'Keep same as ceremony or enter a different date.',
    labelReceptionPlace: 'Reception Venue / Hall:',
    labelReceptionAddress: 'Full Address:',
    labelReceptionTime: 'Reception Time:',
    labelReceptionMapUrl: 'Google Maps Link:',

    // Tab 4: Media
    t4Title: 'Photography, Video & Music',
    t4Subtitle: 'Upload your photos and videos or choose our high quality presets.',
    labelCouplePhoto: 'Couple\'s Photograph:',
    btnSelectPhoto: '📷 Select / Change Photo from PC',
    btnRestorePhoto: '🔄 Restore',
    photoDropText: 'Or drag your photo here to change it',
    photoDropHint: 'Supported formats: JPG, PNG, WEBP, HEIC',
    photoUrlHint: 'Or paste direct image URL:',
    photoPresetsLabel: 'Or choose a romantic preset photo:',
    photoPreset1: '🌸 Golden Garden',
    photoPreset2: '🌿 Floral Frame',
    photoPreset3: '💌 Royal Seal',
    labelPhotoPos: 'Photo Alignment:',
    labelPhotoFit: 'Image Fit:',
    photoFitCover: 'Fill Frame (Cover)',
    photoFitContain: 'Whole Photo (Contain)',
    labelRomanticVideo: 'Couple\'s Romantic Video: (Optional)',
    videoDropText: 'Upload short video (.mp4) of the couple',
    videoDropHint: 'Will play inside the interactive invitation',
    videoUrlHint: 'Or enter direct video URL:',
    slideshowShortcutTitle: 'Want to create a video with your photos?',
    slideshowShortcutDesc: 'Upload multiple couple photos, add captions, and generate an MP4 video with music for your wedding.',
    btnOpenSlideshowCreator: '🎬 Open Photo Video Creator',
    labelMusicTrack: 'Background Music:',
    musicNone: '🔇 No background music (Silent)',
    musicCanon: '🎼 Pachelbel\'s Canon in D Major (Wedding Symphony)',
    musicPiano: '🎹 Romantic Piano Waltz',
    musicCustom: '🎵 Upload my own song (.mp3)',
    labelVolume: 'Music Volume:',

    // Tab 5: Slideshow Creator
    t5Title: 'Photo Video Creator',
    t5Subtitle: 'Upload photos from your PC, add captions to each memory, and generate a cinematic MP4 video with music.',
    btnUploadSlideshow: '📸 Select Photos from PC (One or more)',
    btnDemoSlideshow: '🌸 Sample Photos',
    slideshowDropText: 'Drag several photos from your PC here',
    slideshowDropHint: 'You can select multiple JPG, PNG, or WEBP files at once',
    slideshowEmptyTitle: 'No photos added yet',
    slideshowEmptyDesc: 'Click "Select Photos from PC" above or "Sample Photos" to begin assembling your romantic video.',
    labelSlideDuration: 'Time Per Photograph:',
    labelSlideMusic: 'Accompanying Music:',
    btnGenerateSlideshow: '🎬 Generate & Download MP4 Video',
    slideshowReadyTitle: '✨ Your photo video is ready!',
    btnDownloadSlideshowAgain: '💾 Download MP4 Video',
    btnApplySlideshowToCard: '💌 Use in My Invitation',

    // Tab 6: Itinerary
    t6Title: 'Day Itinerary',
    t6Subtitle: 'Let your guests know the key moments of your celebration.',
    labelTime: 'Time',
    labelEvent: 'Event',

    // Tab 7: Dress Code
    t7Title: 'Dress Code',
    t7Subtitle: 'Specify the dress code etiquette for your guests.',
    labelDressCode: 'Dress Code:',
    labelSpecialNotes: 'Additional Note (Optional):',

    // Tab 8: RSVP
    t8Title: 'RSVP Confirmation & Guest List',
    t8Subtitle: 'Manage guests who confirm attendance and set up your direct WhatsApp link.',
    labelWhatsappPhone: 'WhatsApp Number (with country code):',
    labelRsvpDeadline: 'RSVP Confirmation Deadline:',
    lblStatTotal: 'Total Registered',
    lblStatAttending: 'Attending',
    lblStatPasses: 'Confirmed Passes',
    lblStatDeclined: 'Declined',
    rsvpSearchPlaceholder: '🔍 Search guest by name...',
    btnOpenAddGuestModal: '➕ Add Manual',
    btnExportRsvpCsv: '📥 Download CSV',
    btnCopyRsvpText: '📋 Copy List',

    // Tab 9: Styles
    t9Title: 'Color Palette & Effects',
    t9Subtitle: 'Choose the visual style and animated floating particles.',
    themeGoldTitle: 'Champagne Gold', themeGoldDesc: 'Classic & Luminous',
    themeRoseTitle: 'Rose Gold & Blush', themeRoseDesc: 'Romantic & Sweet',
    themeEmeraldTitle: 'Imperial Emerald', themeEmeraldDesc: 'Forest & Royalty',
    themeBurgundyTitle: 'Velvet Burgundy', themeBurgundyDesc: 'Passion & Elegance',
    labelParticles: 'Floating Particles Animation:',
    particlesBoth: '🌸 Rose Petals + Golden Sparkles (Recommended)',
    particlesPetals: '🌸 Gentle Rose Petals Only',
    particlesSparkles: '✨ Sparkles & Star Dust Only',

    // Tab 10: Admin
    t10Title: '👑 Administrator Profile (Main User)',
    t10Subtitle: 'From here you have total control over the entire invitation. The secret password is secure and never shown to guests.',
    adminEditModeTitle: '✏️ Full Direct Editing Mode',
    adminEditModeDesc: 'As an Administrator, you can edit all fields from this panel or click directly on any title, name, or text within the invitation card to edit anything you want. Everything saves automatically to the Main User profile.',
    btnLockGuestView: '🔒 Switch to Guest View (Lock Editing)',
    adminSecurityNotice: '🛡️ Your Administrator password is encrypted and secure. Nobody has access to it and there is no option to change or add it on screen, ensuring only you can access the admin profile.',

    // Preview Toolbar
    btnViewPhone: '📱 Mobile View',
    btnViewFull: '🖥️ Fullscreen View',
    btnReplayEnvelope: '✉️ Close Envelope',
    btnPrintToolbar: '🖨️ Print',
    btnLangToggle: '🌐 Language: English',

    // Envelope Screen
    envelopeHeader: 'WEDDING INVITATION',
    envelopeGuestPrefix: 'For:',
    envelopeSealAction: 'OPEN',
    envelopeTapHint: '✨ TAP THE GOLDEN SEAL TO OPEN ✨',

    // Invitation Card
    cardPreheader: 'OUR WEDDING',
    cardHonorLabel: 'We have the honor of inviting',
    cardPersonalOrnament: '✦ PERSONAL INVITATION ✦',
    cardCountdownTitle: 'COUNTDOWN TO THE BIG DAY',
    countdownDays: 'Days',
    countdownHours: 'Hours',
    countdownMins: 'Mins',
    countdownSecs: 'Secs',
    ceremonyCardTitle: 'Religious Ceremony',
    receptionCardTitle: 'Reception & Party',
    receptionDatePrefix: 'Date:',
    btnViewMaps: '📍 View Map on Google Maps',
    itineraryCardTitle: 'Day Itinerary',
    dressCodeCardTitle: 'Dress Code',
    rsvpCardTitle: 'RSVP Confirmation',
    rsvpDeadlinePrefix: 'Please confirm before',
    btnRsvpWhatsapp: '💬 Confirm via WhatsApp',
    btnRsvpWhatsappYes: '💬 Send Confirmation via WhatsApp',
    btnRsvpWhatsappNo: '💬 Notify via WhatsApp',
    lblCardRsvpYes: 'Yes, Attending',
    lblCardRsvpNo: 'Cannot Attend',
    cardRsvpStatusYes: '✨ Thank you for confirming your attendance',
    cardRsvpStatusNo: '💌 Thank you for your good wishes, we will be waiting for you if you change your mind',
    presEndTitleYes: 'Thank you for confirming your attendance!',
    presEndMsgYes: 'We look forward with great joy to celebrating this special day with you.',
    presEndTitleNo: 'Thank you for your good wishes, we will be waiting for you if you change your mind',
    presEndMsgNo: 'We deeply appreciate your kind thoughts. If your plans change, you will always be welcome to celebrate with us.',
    presEndTitlePrompt: 'Will you join us on our special day?',
    presEndMsgPrompt: 'Please confirm your attendance so we can reserve your honor passes:',
    btnPresChangeToYes: '✨ Change to "Yes, Attending"',
    btnPresContinue: '💌 View Invitation',
    btnPresPrint: '🖨️ Print',
    btnPresPdf: '📄 Download PDF',
    presentationPillText: '🎵 Wedding Video & Music',
    lblCardPrint: 'Print My Invitation',
    lblCardPdf: 'Download PDF',
    lblGuestBannerPrint: 'Print My Invitation',
    lblGuestBannerPdf: 'Download PDF',
    btnChangePhotoOverlay: '📷 Change photo',

    // Dedicated Website Card & Presentation Modal
    websiteCardTitle: '🌐 OUR OFFICIAL WEDDING WEBSITE',
    websiteCardDesc: 'Scan the QR code with your phone camera or visit directly through the link:',
    btnOpenWebsiteDirect: '🌐 Open Website',
    btnPrintFromWebCard: '🖨️ Print Invitation',
    presEndQrTitle: '🌐 OFFICIAL WEBSITE & QR CODE',
    presEndQrDesc: 'Scan the QR code with your phone or tap the link to visit our website:',
    lblPresPrint: 'Print Invitation',
    lblPresPdf: 'Download Printable PDF',
    lblPresContinue: 'View Details on Website',
    btnPresPromptYes: '✅ Yes, I Will Attend',
    btnPresPromptNo: '❌ Cannot Attend',

    // Smartphone Entry Screen Modal (Bilingual & Attendance)
    entryModalTitle: 'WELCOME TO OUR WEDDING',
    entryModalSubtitle: 'Please choose your language and confirm your attendance to our wedding.',
    entryLangPrompt: '1. Select your language / Selecciona tu idioma:',
    entryGuestPrompt: '2. Enter your name or surname:',
    entryGuestPlaceholder: 'E.g., Smith Family / John Smith',
    entryRsvpPrompt: '3. Will you join us on this special day?',
    entryRsvpYes: '✅ Yes, I will gladly attend',
    entryRsvpNo: '❌ Regretfully cannot attend',
    entryPassesPrompt: 'Passes reserved for you:',
    btnEnterInvitation: '✨ Open My Invitation',
    btnEntryPrint: '🖨️ Print Invitation',
    btnEntryDownloadPdf: '📄 Download PDF',
    entryAdminBtnText: '👑 Administrator Access',

    // Default Wedding Text Templates
    defaultValues: {
      parentGreeting: 'With the blessing of God and our families',
      quote: 'Love is not seen with the eyes, but with the soul... And today we want to celebrate the beginning of our story with you.',
      guestName: 'Family & Special Friends',
      guestPasses: '2 Honor Passes',
      guestTable: 'VIP Main Table',
      weddingDateText: 'Saturday, October 24, 2026',
      receptionDateText: 'Saturday, October 24, 2026',
      ceremonyTime: '4:00 PM',
      receptionTime: '6:30 PM',
      ceremonyPlace: 'Metropolitan Basilica Cathedral',
      ceremonyAddress: '100 Independence Ave, Historic Center',
      receptionPlace: 'Hacienda Real Los Jardines',
      receptionAddress: 'National Highway Km 12.5, Real Garden',
      itinLabel1: 'Religious Ceremony',
      itinLabel2: 'Welcome Cocktail & Photos',
      itinLabel3: 'Wedding Banquet',
      itinLabel4: 'Newlyweds\' First Dance',
      itinLabel5: 'Grand Party & Toast',
      dressCode: 'Black Tie / Formal',
      specialNotes: '',
      rsvpDeadline: 'October 01, 2026',
      preheaderText: 'OUR WEDDING',
      guestOrnamentText: '✦ PERSONAL INVITATION ✦',
      guestHonorLabelText: 'We have the honor of inviting',
      countdownTitleText: 'COUNTDOWN TO THE BIG DAY',
      ceremonyTitleText: 'Religious Ceremony',
      receptionTitleText: 'Reception & Party',
      itineraryTitleText: 'Day Itinerary',
      dressCodeTitleText: 'Dress Code',
      rsvpTitleText: 'RSVP Confirmation'
    }
  }
};

/**
 * Exact bilingual phrase pairs for Georgina & One's authentic wedding data
 */
export const bilingualPhrases = {
  parentGreeting: [
    {
      es: "Dios Bendiga Nuestro Amor, Nuestro Hogar y a Nustra Famila",
      en: "May God Bless Our Love, Our Home, and Our Family"
    },
    {
      es: "Con la bendición de Dios y de nuestras familias",
      en: "With the blessing of God and our families"
    }
  ],
  quote: [
    {
      es: "El amor no se mira con los ojos, sino con el alma... No es solo un sentimiento, también es una elección diaria, un camino que caminas en compañía y sobre todo la mayor bendicion de Dios .",
      en: "Love is not seen with the eyes, but with the soul... It is not just a feeling, it is also a daily choice, a path walked together, and above all, God's greatest blessing."
    },
    {
      es: "El amor no se mira con los ojos, sino con el alma... Y hoy queremos celebrar el inicio de nuestra historia contigo.",
      en: "Love is not seen with the eyes, but with the soul... And today we want to celebrate the beginning of our story with you."
    }
  ],
  weddingDateText: [
    {
      es: "Viernes 18 de Diciembre 2026",
      en: "Friday, December 18, 2026"
    },
    {
      es: "Sábado, 24 de Octubre de 2026",
      en: "Saturday, October 24, 2026"
    }
  ],
  receptionDateText: [
    {
      es: "Sábado, 19 de Diciembre de 2026",
      en: "Saturday, December 19, 2026"
    },
    {
      es: "Sábado, 24 de Octubre de 2026",
      en: "Saturday, October 24, 2026"
    }
  ],
  itinLabel1: [
    {
      es: "Ceremonia Religiosa",
      en: "Religious Ceremony"
    }
  ],
  itinLabel2: [
    {
      es: "Recepción",
      en: "Reception"
    },
    {
      es: "Cóctel de Bienvenida & Fotos",
      en: "Welcome Cocktail & Photos"
    }
  ],
  itinLabel3: [
    {
      es: "Comida",
      en: "Wedding Dinner & Banquet"
    },
    {
      es: "Banquete Nupcial",
      en: "Wedding Banquet"
    }
  ],
  itinLabel4: [
    {
      es: "Primer Vals de los Novios",
      en: "Newlyweds' First Dance"
    }
  ],
  itinLabel5: [
    {
      es: "Gran Fiesta y Brindis",
      en: "Grand Party & Toast"
    }
  ],
  dressCode: [
    {
      es: "Formal Riguroso",
      en: "Black Tie / Formal"
    },
    {
      es: "Formal",
      en: "Formal"
    }
  ],
  rsvpDeadline: [
    {
      es: "05 Diciembre de 2026",
      en: "December 05, 2026"
    },
    {
      es: "01 de Octubre de 2026",
      en: "October 01, 2026"
    }
  ],
  guestName: [
    {
      es: "Familia y Amigos Especiales",
      en: "Family & Special Friends"
    }
  ],
  guestPasses: [
    {
      es: "2 Pases de Honor",
      en: "2 Honor Passes"
    }
  ],
  guestTable: [
    {
      es: "Mesa Principal VIP",
      en: "VIP Main Table"
    }
  ],
  preheaderText: [
    {
      es: "NUESTRA BODA",
      en: "OUR WEDDING"
    }
  ],
  guestOrnamentText: [
    {
      es: "✦ INVITACIÓN PERSONAL ✦",
      en: "✦ PERSONAL INVITATION ✦"
    }
  ],
  guestHonorLabelText: [
    {
      es: "Tenemos el honor de invitar a",
      en: "We have the honor of inviting"
    }
  ],
  countdownTitleText: [
    {
      es: "TIEMPO PARA EL GRAN DÍA",
      en: "COUNTDOWN TO THE BIG DAY"
    }
  ],
  ceremonyTitleText: [
    {
      es: "Ceremonia Religiosa",
      en: "Religious Ceremony"
    }
  ],
  receptionTitleText: [
    {
      es: "Recepción & Fiesta",
      en: "Reception & Banquet"
    }
  ],
  itineraryTitleText: [
    {
      es: "Itinerario del Día",
      en: "Day Itinerary"
    }
  ],
  dressCodeTitleText: [
    {
      es: "Código de Vestimenta",
      en: "Dress Code"
    }
  ],
  rsvpTitleText: [
    {
      es: "Confirmación de Asistencia",
      en: "RSVP Confirmation"
    }
  ]
};

/**
 * Returns localized text while keeping the authentic master state safe
 */
export function getLocalizedValue(key, val, lang = 'es') {
  if (!val) return val;
  const isEn = (lang === 'en');
  const cleanVal = String(val).trim();

  // 1. Check exact key in bilingual phrases
  const list = bilingualPhrases[key];
  if (Array.isArray(list)) {
    for (const item of list) {
      if (isEn && cleanVal.toLowerCase() === item.es.toLowerCase()) {
        return item.en;
      }
      if (!isEn && cleanVal.toLowerCase() === item.en.toLowerCase()) {
        return item.es;
      }
    }
  }

  // 2. Global fuzzy match across all bilingual phrases
  for (const group of Object.values(bilingualPhrases)) {
    for (const item of group) {
      if (isEn && cleanVal.toLowerCase() === item.es.toLowerCase()) {
        return item.en;
      }
      if (!isEn && cleanVal.toLowerCase() === item.en.toLowerCase()) {
        return item.es;
      }
    }
  }

  // 3. Dynamic passes translation (e.g., "2 Pases de Honor" <-> "2 Honor Passes")
  if (isEn) {
    const passMatch = cleanVal.match(/^(\d+)\s+Pases?\s+de\s+Honor$/i);
    if (passMatch) return `${passMatch[1]} Honor Pass${passMatch[1] === '1' ? '' : 'es'}`;
  } else {
    const passMatch = cleanVal.match(/^(\d+)\s+Honor\s+Pass(es)?$/i);
    if (passMatch) return `${passMatch[1]} Pase${passMatch[1] === '1' ? '' : 's'} de Honor`;
  }

  // 4. Dynamic date translation
  if (isEn) {
    let tr = cleanVal;
    tr = tr.replace(/Viernes\s+(\d+)\s+de\s+Diciembre\s+(\d{4})/i, 'Friday, December $1, $2');
    tr = tr.replace(/Viernes\s+(\d+)\s+Diciembre\s+(\d{4})/i, 'Friday, December $1, $2');
    tr = tr.replace(/S[áa]bado,?\s+(\d+)\s+de\s+Diciembre\s+de\s+(\d{4})/i, 'Saturday, December $1, $2');
    tr = tr.replace(/S[áa]bado,?\s+(\d+)\s+de\s+Diciembre\s+(\d{4})/i, 'Saturday, December $1, $2');
    tr = tr.replace(/(\d+)\s+de\s+Diciembre\s+de\s+(\d{4})/i, 'December $1, $2');
    tr = tr.replace(/(\d+)\s+Diciembre\s+de\s+(\d{4})/i, 'December $1, $2');
    tr = tr.replace(/(\d+)\s+Diciembre\s+(\d{4})/i, 'December $1, $2');
    if (tr !== cleanVal) return tr;
  } else {
    let tr = cleanVal;
    tr = tr.replace(/Friday,?\s+December\s+(\d+),?\s+(\d{4})/i, 'Viernes 18 de Diciembre 2026');
    tr = tr.replace(/Saturday,?\s+December\s+(\d+),?\s+(\d{4})/i, 'Sábado, 19 de Diciembre de 2026');
    tr = tr.replace(/December\s+(\d+),?\s+(\d{4})/i, '$1 Diciembre de $2');
    if (tr !== cleanVal) return tr;
  }

  return val;
}
