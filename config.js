/**
 * SEMUA MAKLUMAT MAJLIS DI SINI.
 * Teks dalam [kurungan] ialah ruang isian, bukan maklumat majlis sebenar.
 * Laluan aset adalah relatif supaya boleh digunakan pada GitHub Pages.
 */
export const event = {
  honouree: 'Puan Haliza',
  title: 'Majlis Persaraan',
  tagline: 'Jasamu Dikenang, Budimu Disanjung',
  date: '[TARIKH MAJLIS]',
  day: '[HARI]',
  time: '[MASA]',
  venue: '[LOKASI MAJLIS]',
  organizer: '[NAMA PENGANJUR]',
  mapsUrl: '',
  // Isi kedua-duanya untuk mengaktifkan Simpan Tarikh.
  // Format: YYYY-MM-DDTHH:mm:ss+08:00 (waktu Malaysia). Tiada tarikh rekaan.
  startsAt: '',
  endsAt: '',
  programme: {
    isExample: true, // Tukar kepada false hanya selepas atur cara disahkan.
    entries: [
      { time: '[MASA]', title: 'Ketibaan tetamu', description: 'Pendaftaran dan mengambil tempat.' },
      { time: '[MASA]', title: 'Pembukaan majlis', description: 'Ucapan alu-aluan dan bacaan doa.' },
      { time: '[MASA]', title: 'Sejambak penghargaan', description: 'Ucapan penghargaan dan ucapan yang diraikan.' },
      { time: '[MASA]', title: 'Kenangan terindah', description: 'Penyampaian cenderamata dan sesi bergambar.' },
      { time: '[MASA]', title: 'Jamuan & bersurai', description: 'Jamuan bersama tetamu jemputan.' },
    ],
  },
  music: {
    enabled: false,
    src: './assets/audio/instrumental.mp3', // Letakkan fail audio berlesen anda di sini.
    volume: 0.3,
  },
  schoolLogo: '', // Contoh laluan sahaja: './assets/logo-sekolah.png'
  schoolLogoAlt: 'Logo sekolah',
  portrait: '', // Pilihan: './assets/puan-haliza.jpg'
};

// Garis masa mutlak (milisaat), bebas daripada skrol pengguna.
export const presentation = Object.freeze({
  openAt: 7000,
  detailsAt: 19000,
  programmeAt: 28000,
  closingAt: 43000,
  endAt: 54000,
});
