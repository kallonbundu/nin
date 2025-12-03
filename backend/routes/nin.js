const express = require('express');
const pool = require('../db/connection');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Search NIN
router.get('/search/:nin', authenticateToken, async (req, res) => {
  try {
    const { nin } = req.params;

    const conn = await pool.getConnection();

    const [ninRecords] = await conn.query(
      'SELECT id, nin, first_name, middle_name, last_name, date_of_birth, gender, phone_number, email, address, photo_path, verified FROM nin_records WHERE nin = ?',
      [nin]
    );

    // Log verification request
    await conn.query(
      'INSERT INTO verification_logs (user_id, nin, verification_type, status, ip_address) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, nin, 'SEARCH', ninRecords.length > 0 ? 'SUCCESS' : 'NOT_FOUND', req.ip]
    );

    conn.release();

    if (ninRecords.length === 0) {
      return res.status(404).json({ message: 'NIN not found' });
    }

    res.status(200).json({
      message: 'NIN found',
      data: ninRecords[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
});

// Verify NIN
router.post('/verify', authenticateToken, async (req, res) => {
  try {
    const { nin, firstName, lastName, dateOfBirth } = req.body;

    if (!nin || !firstName || !lastName || !dateOfBirth) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const conn = await pool.getConnection();

    const [ninRecords] = await conn.query(
      'SELECT id FROM nin_records WHERE nin = ? AND first_name = ? AND last_name = ? AND date_of_birth = ?',
      [nin, firstName, lastName, dateOfBirth]
    );

    const isVerified = ninRecords.length > 0;

    // Log verification attempt
    await conn.query(
      'INSERT INTO verification_logs (user_id, nin, verification_type, status, ip_address) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, nin, 'VERIFICATION', isVerified ? 'SUCCESS' : 'FAILED', req.ip]
    );

    conn.release();

    res.status(200).json({
      message: isVerified ? 'NIN verified successfully' : 'NIN verification failed',
      verified: isVerified,
      data: isVerified ? ninRecords[0] : null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Verification failed', error: error.message });
  }
});

// Get verification logs
router.get('/logs', authenticateToken, async (req, res) => {
  try {
    const conn = await pool.getConnection();

    const [logs] = await conn.query(
      'SELECT id, nin, verification_type, status, timestamp FROM verification_logs WHERE user_id = ? ORDER BY timestamp DESC LIMIT 100',
      [req.user.id]
    );

    conn.release();

    res.status(200).json({
      message: 'Logs retrieved successfully',
      data: logs
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to retrieve logs', error: error.message });
  }
});

// Add NIN record (NCRA Admin only)
router.post('/add', authenticateToken, authorizeRole(['NCRA_ADMIN', 'SUPER_ADMIN']), async (req, res) => {
  try {
    const { nin, firstName, middleName, lastName, dateOfBirth, gender, phone, email, address, photoPath } = req.body;

    if (!nin || !firstName || !lastName || !dateOfBirth) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const conn = await pool.getConnection();

    // Check if NIN already exists
    const [existing] = await conn.query('SELECT id FROM nin_records WHERE nin = ?', [nin]);

    if (existing.length > 0) {
      conn.release();
      return res.status(409).json({ message: 'NIN already exists' });
    }

    await conn.query(
      'INSERT INTO nin_records (nin, first_name, middle_name, last_name, date_of_birth, gender, phone_number, email, address, photo_path) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [nin, firstName, middleName, lastName, dateOfBirth, gender, phone, email, address, photoPath]
    );

    conn.release();

    res.status(201).json({ message: 'NIN record added successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to add NIN', error: error.message });
  }
});

module.exports = router;
