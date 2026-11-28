const { Op } = require('sequelize');
const { ActivityLog, User } = require('../models');

// GET /api/logs
const getActivityLogs = async (req, res) => {
  try {
    const { module: mod, action, rt, RT, search, limit = 100, page = 1 } = req.query;
    const queryRt = rt || RT;
    const where = {};

    // Filter RT
    if (['rt', 'sekretaris'].includes(req.user.role)) {
      where.rt = req.user.rt;
    } else if (['admin', 'rw'].includes(req.user.role)) {
      if (queryRt && queryRt !== 'all' && queryRt !== 'semua') {
        where.rt = queryRt;
      }
    }

    if (mod && mod !== 'all') where.module = mod;
    if (action && action !== 'all') where.action = action;

    if (search) {
      where[Op.or] = [
        { namaUser: { [Op.like]: `%${search}%` } },
        { detail: { [Op.like]: `%${search}%` } },
        { module: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows: logs } = await ActivityLog.findAndCountAll({
      where,
      limit: parseInt(limit, 10),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      total: count,
      page: parseInt(page, 10),
      totalPages: Math.ceil(count / parseInt(limit, 10)),
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getActivityLogs };

