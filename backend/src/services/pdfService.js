const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const generateSuratPDF = async ({ surat, pemohon, pengurus, nomorSurat }) => {
  return new Promise((resolve, reject) => {
    try {
      const outputDir = path.join(__dirname, '../../storage/pdfs');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const filename = `Surat-${surat._id}.pdf`;
      const filePath = path.join(outputDir, filename);
      const writeStream = fs.createWriteStream(filePath);

      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      doc.pipe(writeStream);

      // KOP SURAT RESMI
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('RUKUN TETANGGA 001 / RUKUN WARGA 010', { align: 'center' })
        .text('KELURAHAN MAJU JAYA, KECAMATAN SEJAHTERA', { align: 'center' })
        .fontSize(9)
        .font('Helvetica')
        .text('Sekretariat: Balai Warga RT 001 / RW 010, No. Telp: 0812-3456-7890', { align: 'center' });

      // Garis Kop Surat
      doc.moveDown(0.5);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).lineWidth(2).stroke();
      doc.moveDown(1.5);

      // JUDUL SURAT & NOMOR
      doc
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('SURAT KETERANGAN PENGANTAR', { align: 'center', underline: true })
        .fontSize(10)
        .font('Helvetica')
        .text(`Nomor: ${nomorSurat}`, { align: 'center' });

      doc.moveDown(1.5);

      // PEMBUKA
      doc
        .fontSize(10)
        .font('Helvetica')
        .text('Yang bertanda tangan di bawah ini Ketua RT 001 / RW 010 Kelurahan Maju Jaya, dengan ini menerangkan bahwa:');

      doc.moveDown(0.8);

      // BIODATA PEMOHON
      const leftMargin = 70;
      const labelWidth = 150;
      const renderRow = (label, value) => {
        const currentY = doc.y;
        doc.font('Helvetica-Bold').text(label, leftMargin, currentY, { width: labelWidth });
        doc.font('Helvetica').text(`:  ${value || '-'}`, leftMargin + labelWidth, currentY);
        doc.moveDown(0.5);
      };

      renderRow('Nama Lengkap', pemohon.nama);
      renderRow('NIK', pemohon.nik);
      renderRow('Nomor WhatsApp / HP', pemohon.noHp);
      renderRow('Alamat / Blok Rumah', `${pemohon.blokRumah}, RT ${pemohon.rt || '001'} / RW ${pemohon.rw || '010'}`);
      renderRow('Status Kependudukan', (pemohon.statusKependudukan || 'tetap').toUpperCase());

      doc.moveDown(0.8);

      // KETERANGAN
      doc.font('Helvetica').text('Adalah benar warga yang bertempat tinggal dan berdomisili di lingkungan kami.');
      doc.moveDown(0.5);
      renderRow('Jenis Permohonan', surat.jenisSurat);
      renderRow('Keperluan', surat.keperluan);
      if (surat.keteranganTambahan) {
        renderRow('Keterangan Tambahan', surat.keteranganTambahan);
      }

      doc.moveDown(1);
      doc.text(
        'Demikian Surat Pengantar ini kami buat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.',
        { align: 'justify' }
      );

      doc.moveDown(2.5);

      // TANDA TANGAN KETUA RT
      const today = new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      const signatureX = 340;
      const signatureY = doc.y;
      doc.text(`Jakarta, ${today}`, signatureX, signatureY, { align: 'center', width: 180 });
      doc.text('Ketua RT 001 / RW 010', signatureX, signatureY + 15, { align: 'center', width: 180 });

      doc.moveDown(4.5);
      doc.font('Helvetica-Bold').text(`( ${pengurus.nama || 'Ketua RT'} )`, signatureX, doc.y, {
        align: 'center',
        width: 180,
      });

      doc.end();

      writeStream.on('finish', () => {
        resolve({ filePath, filename });
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { generateSuratPDF };
