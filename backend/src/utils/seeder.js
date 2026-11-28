require('dotenv').config();
const { sequelize } = require('../config/db');
const {
  User,
  Surat,
  SuratTemplate,
  Kas,
  KasClosing,
  PasarOnline,
  JekOnline,
  GalangDana,
  Ronda,
  Kegiatan,
  Arisan,
  RolePermission,
  Setting,
} = require('../models');

const seedData = async () => {
  try {
    console.log('[SEEDER] Menghubungkan ke MySQL...');
    await sequelize.authenticate();

    console.log('[SEEDER] Membersihkan dan mensinkronkan seluruh tabel database...');
    await sequelize.sync({ force: true });

    // Inisialisasi Setting Singleton
    await Setting.getSingleton();

    // Inisialisasi Role Permissions
    for (const r of ['admin', 'rw', 'rt', 'sekretaris', 'warga']) {
      await RolePermission.create({
        role: r,
        menus: RolePermission.DEFAULT_MENUS[r] || [],
      });
    }

    console.log('[SEEDER] Membuat data Kartu Keluarga (KK) dan Warga multi-RT...');

    // ================= KELUARGA 1 (RT 001 - Blok A1 No. 01) =================
    const kk1 = '3171010101880001';
    const admin = await User.create({
      nama: 'Bambang Sutrisno',
      nik: '3171010101900001',
      noHp: '081298765432',
      password: 'password123',
      role: 'admin',
      blokRumah: 'Blok A1 No. 01',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk1,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Wiraswasta / Ketua RT',
      isEmergencyContact: true,
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Sri Wahyuni',
      nik: '3171010202910002',
      noHp: '081298765433',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok A1 No. 01',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk1,
      hubunganKeluarga: 'Istri',
      pekerjaan: 'Pedagang Kuliner Pas-On',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Dimas Pratama',
      nik: '3171010303120003',
      noHp: '081298765434',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok A1 No. 01',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk1,
      hubunganKeluarga: 'Anak',
      pekerjaan: 'Mahasiswa',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Anisa Rahmawati',
      nik: '3171010404160004',
      noHp: null,
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok A1 No. 01',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk1,
      hubunganKeluarga: 'Anak',
      pekerjaan: 'Pelajar SMA',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    // ================= KELUARGA 2 (RT 001 - Blok B3 No. 12) =================
    const kk2 = '3171010101880002';
    const warga1 = await User.create({
      nama: 'Ahmad Fauzi',
      nik: '3171010102920002',
      noHp: '081312345678',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok B3 No. 12',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk2,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Karyawan Swasta',
      isEmergencyContact: false,
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Dewi Lestari',
      nik: '3171010202930005',
      noHp: '081312345679',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok B3 No. 12',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk2,
      hubunganKeluarga: 'Istri',
      pekerjaan: 'Usaha Laundry Warga',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Rizky Fauzan',
      nik: '3171010303150006',
      noHp: null,
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok B3 No. 12',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk2,
      hubunganKeluarga: 'Anak',
      pekerjaan: 'Pelajar SMP',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    // ================= KELUARGA 3 (RT 001 - Blok A2 No. 05) =================
    const kk3 = '3171010101880003';
    const rt = await User.create({
      nama: 'Darmawan',
      nik: '3171010101770004',
      noHp: '081398765432',
      password: 'password123',
      role: 'rt',
      blokRumah: 'Blok A2 No. 05',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk3,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'PNS / Pengurus RT',
      isEmergencyContact: true,
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Endang Susilowati',
      nik: '3171010202780007',
      noHp: '081398765435',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok A2 No. 05',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk3,
      hubunganKeluarga: 'Istri',
      pekerjaan: 'Guru SD Negeri',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    const bagas = await User.create({
      nama: 'Bagas Darmawan',
      nik: '3171010303010008',
      noHp: '081398765436',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok A2 No. 05',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk3,
      hubunganKeluarga: 'Anak',
      pekerjaan: 'Driver Jek-On Warga',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    // ================= KELUARGA 4 (RT 001 - Blok B1 No. 03) =================
    const kk4 = '3171010101880004';
    const sekretaris = await User.create({
      nama: 'Siti Aminah',
      nik: '3171010101880005',
      noHp: '081276543210',
      password: 'password123',
      role: 'sekretaris',
      blokRumah: 'Blok B1 No. 03',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk4,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Sekretaris RT / Akuntan',
      isEmergencyContact: false,
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Bayu Santoso',
      nik: '3171010101870020',
      noHp: '081276543211',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok B1 No. 03',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk4,
      hubunganKeluarga: 'Suami',
      pekerjaan: 'Mekanik & Servis Motor',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    // Satpam Lingkungan
    const satpam = await User.create({
      nama: 'Rahmat Hidayat',
      nik: '3171010103930003',
      noHp: '085711223344',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Pos Satpam Blok Utama',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: '3171010101880099',
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Satpam Lingkungan',
      isEmergencyContact: true,
      statusAktif: true,
      statusAkun: 'aktif',
    });

    // ================= KELUARGA 5 (RT 002 - Blok C1 No. 04) =================
    const kk5 = '3171010101880005';
    const rt2 = await User.create({
      nama: 'Hendra Gunawan',
      nik: '3171010101850009',
      noHp: '085611223344',
      password: 'password123',
      role: 'rt',
      blokRumah: 'Blok C1 No. 04',
      rt: '002',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk5,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Pedagang Sembako & Madu Murni',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Ratna Sari',
      nik: '3171010202860010',
      noHp: '085611223345',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok C1 No. 04',
      rt: '002',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk5,
      hubunganKeluarga: 'Istri',
      pekerjaan: 'Toko Busana Muslim Pas-On',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    // ================= KELUARGA 6 (RT 003 - Blok D2 No. 08 - KETUA RW) =================
    const kk6 = '3171010101880006';
    const rwUser = await User.create({
      nama: 'H. Muhammad Ilyas',
      nik: '3171010101700000',
      noHp: '081298887766',
      password: 'password123',
      role: 'rw',
      blokRumah: 'Blok A1 No. 00',
      rt: '001',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk6,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Ketua RW 010',
      isEmergencyContact: true,
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'H. Sudirman',
      nik: '3171010101650012',
      noHp: '081199887766',
      password: 'password123',
      role: 'rw',
      blokRumah: 'Blok D2 No. 08',
      rt: '003',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk6,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Pensiunan BUMN / Tokoh RW 010',
      isEmergencyContact: true,
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Hj. Maryam',
      nik: '3171010202670013',
      noHp: '081199887767',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok D2 No. 08',
      rt: '003',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk6,
      hubunganKeluarga: 'Istri',
      pekerjaan: 'Toko Kue Basah Tradisional',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    // ================= KELUARGA 7 (RT 004 - Contoh NIK Generator) =================
    const kk7 = '3171010101880007';
    const joko = await User.create({
      nama: 'Joko Widodo Saputra',
      nik: 'RT04_38140147198',
      noHp: '087811223344',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok E3 No. 15',
      rt: '004',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk7,
      hubunganKeluarga: 'Kepala Keluarga',
      pekerjaan: 'Driver Ojek Jek-On Warga',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Siti Nurhaliza',
      nik: 'RT04_38140147199',
      noHp: '087811223345',
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok E3 No. 15',
      rt: '004',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk7,
      hubunganKeluarga: 'Istri',
      pekerjaan: 'Pembuat Kue Nastar & Keripik Pas-On',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    await User.create({
      nama: 'Aditya Saputra',
      nik: 'RT04_38140147200',
      noHp: null,
      password: 'password123',
      role: 'warga',
      blokRumah: 'Blok E3 No. 15',
      rt: '004',
      rw: '010',
      statusKependudukan: 'tetap',
      noKk: kk7,
      hubunganKeluarga: 'Anak',
      pekerjaan: 'Pelajar SD',
      statusAktif: true,
      statusAkun: 'aktif',
    });

    console.log('[SEEDER] Berhasil membuat 19 Warga terbagi dalam 7 Kartu Keluarga (KK) di RT 001, 002, 003, 004!');

    // ================= SEED PASAR ONLINE (PAS-ON) =================
    await PasarOnline.bulkCreate([
      {
        namaProduk: 'Nasi Uduk Betawi Komplit & Lontong Sayur',
        deskripsi: 'Nasi uduk harum gurih dengan semur tahu, bihun, telur balado, dan sambal terasi. Siap antar gratis area RT 001 - RT 004.',
        harga: 15000,
        kategori: 'Makanan & Minuman',
        penjualId: admin.id,
        namaPenjual: 'Ibu Sri Wahyuni',
        noHpWa: '081298765433',
        rt: '001',
        status: 'tersedia',
      },
      {
        namaProduk: 'Kue Nastar Keju Wisman & Kastengel Renyah (500gr)',
        deskripsi: 'Kue kering homemade dibuat dengan butter Wisman asli, selai nanas segar tanpa pengawet. Cocok untuk suguhan tamu.',
        harga: 65000,
        kategori: 'Makanan & Minuman',
        penjualId: joko.id,
        namaPenjual: 'Ibu Siti Nurhaliza',
        noHpWa: '087811223345',
        rt: '004',
        status: 'tersedia',
      },
      {
        namaProduk: 'Jasa Cuci & Setrika Wangi Express',
        deskripsi: 'Laundry kiloan bersih, wangi tahan lama, rapi setrika uap. Antar jemput gratis di perumahan warga.',
        harga: 7000,
        kategori: 'Jasa & Keahlian',
        penjualId: warga1.id,
        namaPenjual: 'Laundry Berkah (Ibu Dewi)',
        noHpWa: '081312345679',
        rt: '001',
        status: 'tersedia',
      },
      {
        namaProduk: 'Madu Murni Asli Sumbawa (500ml)',
        deskripsi: 'Madu hutan liar alami tanpa campuran gula, bagus untuk menjaga imunitas dan daya tahan tubuh sekeluarga.',
        harga: 85000,
        kategori: 'Sembako & Kebutuhan',
        penjualId: rt2.id,
        namaPenjual: 'Pak Hendra Gunawan',
        noHpWa: '085611223344',
        rt: '002',
        status: 'tersedia',
      },
    ]);

    // ================= SEED OJEK ONLINE (JEK-ON) =================
    await JekOnline.bulkCreate([
      {
        driverId: bagas.id,
        namaDriver: 'Bagas Darmawan',
        noHpWa: '081398765436',
        rt: '001',
        kendaraan: 'Honda Beat 2023',
        platNomor: 'B 4521 TGA',
        status: 'standby',
        catatan: 'Siap antar-jemput anak sekolah, antar belanja ke pasar pagi, dan stasiun KRL terdekat.',
      },
      {
        driverId: joko.id,
        namaDriver: 'Joko Widodo Saputra',
        noHpWa: '087811223344',
        rt: '004',
        kendaraan: 'Honda Vario 125',
        platNomor: 'B 3814 JKT',
        status: 'standby',
        catatan: 'Standby setiap hari jam 06:00 - 20:00 WIB. Sudah termasuk helm bersih & jas hujan.',
      },
      {
        driverId: satpam.id,
        namaDriver: 'Rahmat Hidayat (Satpam)',
        noHpWa: '085711223344',
        rt: '001',
        kendaraan: 'Yamaha NMAX',
        platNomor: 'B 5920 KLD',
        status: 'standby',
        catatan: 'Siap bantu antar jemput warga malam hari sekitar perumahan dan terminal.',
      },
    ]);

    // ================= SEED TEMPLATE SURAT =================
    await SuratTemplate.bulkCreate([
      {
        namaSurat: 'Surat Pengantar SKCK',
        kodeSurat: 'SKCK',
        formatNomor: '{NO}/SKCK/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
        isiTemplate:
          'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan dengan sebenarnya bahwa:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat: {ALAMAT}\nPekerjaan: {PEKERJAAN}\n\nAdalah benar warga kami yang bertempat tinggal di alamat tersebut dan berkelakuan baik. Surat pengantar ini diberikan untuk keperluan Pengurusan SKCK di Polsek setempat.\n\nDemikian surat ini dibuat agar dapat dipergunakan sebagaimana mestinya.',
        persyaratan: 'Fotokopi KTP, Fotokopi Kartu Keluarga (KK), Pasfoto 4x6 (2 lembar)',
      },
      {
        namaSurat: 'Surat Keterangan Domisili',
        kodeSurat: 'SKD',
        formatNomor: '{NO}/SKD/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
        isiTemplate:
          'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan bahwa:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat KTP: {ALAMAT}\n\nAdalah benar bertempat tinggal dan berdomisili di lingkungan RT {RT} / RW {RW} kami.\nSurat keterangan domisili ini diberikan untuk keperluan: {KEPERLUAN}.\n\nDemikian surat ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
        persyaratan: 'Fotokopi KTP, Fotokopi KK',
      },
      {
        namaSurat: 'Surat Keterangan Usaha (SKU)',
        kodeSurat: 'SKU',
        formatNomor: '{NO}/SKU/RT{RT}-RW{RW}/{BULAN}/{TAHUN}',
        isiTemplate:
          'Yang bertanda tangan di bawah ini Pengurus RT {RT} / RW {RW}, menerangkan bahwa warga kami:\n\nNama: {NAMA}\nNIK: {NIK}\nAlamat: {ALAMAT}\nPekerjaan: {PEKERJAAN}\n\nBenar memiliki usaha aktif di lingkungan RT {RT} / RW {RW} kami.\nSurat keterangan ini diberikan untuk keperluan: {KEPERLUAN}.\n\nDemikian surat ini dibuat dengan sebenarnya.',
        persyaratan: 'Fotokopi KTP, Foto Lokasi / Produk Usaha',
      },
    ]);

    // ================= SEED SURAT =================
    await Surat.create({
      pemohonId: warga1.id,
      jenisSurat: 'Surat Pengantar SKCK',
      keperluan: 'Pengurusan berkas lamaran pekerjaan BUMN',
      status: 'pending',
    });

    // ================= SEED KAS & CLOSING KAS =================
    // Contoh Tutup Buku Bulan Lalu (September 2026 - RT 001)
    await KasClosing.create({
      bulan: 9,
      tahun: 2026,
      rt: '001',
      totalMasuk: 3500000,
      totalKeluar: 1200000,
      saldoAkhir: 2300000,
      tanggalClosing: new Date('2026-09-30'),
      catatan: 'Tutup buku kas bulanan September 2026 telah diverifikasi oleh Bendahara & Ketua RT.',
      dicatatOlehId: admin.id,
    });

    // Transaksi Kas Bulan Berjalan (Oktober 2026)
    await Kas.bulkCreate([
      {
        tipe: 'masuk',
        kategori: 'Iuran Warga Bulanan',
        jumlah: 150000,
        deskripsi: 'Iuran RT Oktober 2026 Bpk. Ahmad Fauzi',
        wargaId: warga1.id,
        bulanTahunIuran: '2026-10',
        dicatatOlehId: admin.id,
        rt: '001',
        tanggal: new Date(),
      },
      {
        tipe: 'masuk',
        kategori: 'Iuran Warga Bulanan',
        jumlah: 150000,
        deskripsi: 'Iuran RT Oktober 2026 Bpk. Darmawan',
        wargaId: rt.id,
        bulanTahunIuran: '2026-10',
        dicatatOlehId: admin.id,
        rt: '001',
        tanggal: new Date(),
      },
      {
        tipe: 'keluar',
        kategori: 'Pemeliharaan Lingkungan',
        jumlah: 85000,
        deskripsi: 'Penggantian lampu LED penerangan jalan gang Blok B',
        wargaId: null,
        dicatatOlehId: admin.id,
        rt: '001',
        tanggal: new Date(),
      },
      {
        tipe: 'masuk',
        kategori: 'Iuran Sampah & Keamanan',
        jumlah: 200000,
        deskripsi: 'Iuran keamanan & sampah RT 002 Toko Sembako Pak Hendra',
        wargaId: rt2.id,
        bulanTahunIuran: '2026-10',
        dicatatOlehId: admin.id,
        rt: '002',
        tanggal: new Date(),
      },
    ]);

    // ================= SEED GALANG DANA, RONDA, KEGIATAN, ARISAN =================
    await GalangDana.create({
      judul: 'Bantuan Biaya Operasi Pak Sudirman (Warga Blok B)',
      kategori: 'Bantuan Medis / Sakit',
      deskripsi: 'Pak Sudirman saat ini sedang dirawat di RSUD karena serangan stroke mendadak dan membutuhkan bantuan biaya pengobatan.',
      targetDonasi: 5000000,
      terkumpul: 1750000,
      penerimaManfaat: 'Keluarga Bpk. Sudirman',
      status: 'aktif',
      dibuatOlehId: admin.id,
      donatur: [
        { _id: 'DON-1', id: 1, nama: 'Ahmad Fauzi', jumlah: 250000, doa: 'Semoga lekas sembuh', userId: warga1.id, tanggal: new Date() },
        { _id: 'DON-2', id: 2, nama: 'Kas Sosial RT 001', jumlah: 1500000, doa: 'Bantuan awal kas sosial', userId: admin.id, tanggal: new Date() },
      ],
    });

    await Ronda.bulkCreate([
      {
        hari: 'Senin',
        namaRegu: 'Regu Elang (Blok A)',
        koordinatorId: admin.id,
        anggota: [warga1.id, satpam.id],
        jamMulai: '22:00',
        jamSelesai: '04:00',
        lokasiPos: 'Pos Kamling Blok A',
        catatan: 'Patroli setiap 1 jam sekali keliling gang A1 - A4.',
      },
      {
        hari: 'Selasa',
        namaRegu: 'Regu Rajawali (Blok B)',
        koordinatorId: satpam.id,
        anggota: [warga1.id, bagas.id],
        jamMulai: '22:00',
        jamSelesai: '04:00',
        lokasiPos: 'Pos Satpam Utama RT 001',
        catatan: 'Pintu portal gang ditutup mulai pukul 23:00 WIB.',
      },
    ]);

    await Kegiatan.bulkCreate([
      {
        judul: 'Kerja Bakti Akbar Bersih Selokan & Antisipasi DBD',
        kategori: 'Kerja Bakti',
        tanggal: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        waktu: '07:00 - 10:30 WIB',
        lokasi: 'Seluruh Area Gang & Lapangan RT 001',
        deskripsi: 'Gotong royong membersihkan selokan, pemangkasan ranting pohon liar, dan penaburan bubuk abate.',
        status: 'akan_datang',
        penanggungJawabId: admin.id,
        pesertaHadir: [warga1.id, satpam.id],
      },
    ]);

    await Arisan.create({
      namaArisan: 'Arisan Guyub Rukun RT 001',
      nominalIuran: 100000,
      periode: 'bulanan',
      putaranKe: 1,
      peserta: [
        { user: admin.id, sudahMenang: false },
        { user: warga1.id, sudahMenang: false },
        { user: satpam.id, sudahMenang: false },
      ],
      riwayatPemenang: [],
      dikelolaOlehId: admin.id,
      status: 'aktif',
    });

    console.log('\n=============================================================');
    console.log('✅ SEEDING BERHASIL DENGAN DUMMY DATA LENGKAP & REALISTIS!');
    console.log('=============================================================');
    console.log('1. Super Admin (Ketua RT 001) : NIK 3171010101900001 | Pass: password123');
    console.log('2. Ketua RW 010 (RT 003)      : NIK 3171010101650012 | Pass: password123');
    console.log('3. Pengurus RT 001             : NIK 3171010101770004 | Pass: password123');
    console.log('4. Sekretaris RT 001          : NIK 3171010101880005 | Pass: password123');
    console.log('5. Warga (Ahmad Fauzi)        : NIK 3171010102920002 | Pass: password123');
    console.log('6. Warga NIK Generator (RT04) : NIK RT04_38140147198 | Pass: password123');
    console.log('=============================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ [SEEDER ERROR] Gagal melakukan seeding MySQL:', error.message);
    process.exit(1);
  }
};

seedData();
