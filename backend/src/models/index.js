const User = require('./User');
const RolePermission = require('./RolePermission');
const Setting = require('./Setting');
const Kas = require('./Kas');
const Surat = require('./Surat');
const SuratTemplate = require('./SuratTemplate');
const KasClosing = require('./KasClosing');
const ActivityLog = require('./ActivityLog');
const PasarOnline = require('./PasarOnline');
const JekOnline = require('./JekOnline');
const GalangDana = require('./GalangDana');
const Ronda = require('./Ronda');
const Kegiatan = require('./Kegiatan');
const Arisan = require('./Arisan');
const Desa = require('./Desa');

// User -> User (dibuatOleh)
User.belongsTo(User, { as: 'dibuatOleh', foreignKey: 'dibuatOlehId' });

// Kas -> User
Kas.belongsTo(User, { as: 'warga', foreignKey: 'wargaId' });
Kas.belongsTo(User, { as: 'dicatatOleh', foreignKey: 'dicatatOlehId' });

// KasClosing -> User
KasClosing.belongsTo(User, { as: 'dicatatOleh', foreignKey: 'dicatatOlehId' });

// Surat -> User
Surat.belongsTo(User, { as: 'pemohon', foreignKey: 'pemohonId' });
Surat.belongsTo(User, { as: 'disetujuiOleh', foreignKey: 'disetujuiOlehId' });

// SuratTemplate -> User
SuratTemplate.belongsTo(User, { as: 'dibuatOleh', foreignKey: 'dibuatOlehId' });

// PasarOnline -> User (Penjual)
PasarOnline.belongsTo(User, { as: 'penjual', foreignKey: 'penjualId' });

// JekOnline -> User (Driver)
JekOnline.belongsTo(User, { as: 'driver', foreignKey: 'driverId' });

// ActivityLog -> User
ActivityLog.belongsTo(User, { as: 'user', foreignKey: 'userId' });

// GalangDana -> User
GalangDana.belongsTo(User, { as: 'dibuatOleh', foreignKey: 'dibuatOlehId' });

// Ronda -> User (Koordinator)
Ronda.belongsTo(User, { as: 'koordinator', foreignKey: 'koordinatorId' });

// Kegiatan -> User (Penanggung Jawab)
Kegiatan.belongsTo(User, { as: 'penanggungJawab', foreignKey: 'penanggungJawabId' });

// Arisan -> User (Pengelola)
Arisan.belongsTo(User, { as: 'dikelolaOleh', foreignKey: 'dikelolaOlehId' });

module.exports = {
  User,
  RolePermission,
  Setting,
  Kas,
  Surat,
  SuratTemplate,
  KasClosing,
  ActivityLog,
  PasarOnline,
  JekOnline,
  GalangDana,
  Ronda,
  Kegiatan,
  Arisan,
  Desa,
};
