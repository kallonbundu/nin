const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/connection');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Get all users (Super Admin only)
router.get('/users', authenticateToken, authorizeRole(['SUPER_ADMIN']), async (req, res) => {
  try {
    const conn = await pool.getConnection();

    const [users] = await conn.query(
      'SELECT u.id, u.username, u.email, u.first_name, u.last_name, u.organization, r.name as role, u.is_active, u.created_at FROM users u JOIN roles r ON u.role_id = r.id'
    );

    conn.release();

    res.status(200).json({ message: 'Users retrieved', data: users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to retrieve users', error: error.message });
  }
});

// Create user (Super Admin only)
router.post('/users', authenticateToken, authorizeRole(['SUPER_ADMIN']), async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, organization, roleId } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const conn = await pool.getConnection();

    // Check if user exists
    const [existing] = await conn.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existing.length > 0) {
      conn.release();
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await conn.query(
      'INSERT INTO users (username, email, password_hash, first_name, last_name, organization, role_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [username, email, hashedPassword, firstName, lastName, organization, roleId || 2]
    );

    conn.release();

    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
});

// Update user (Super Admin only)
router.put('/users/:userId', authenticateToken, authorizeRole(['SUPER_ADMIN']), async (req, res) => {
  try {
    const { userId } = req.params;
    const { firstName, lastName, organization, roleId, isActive } = req.body;

    const conn = await pool.getConnection();

    await conn.query(
      'UPDATE users SET first_name = ?, last_name = ?, organization = ?, role_id = ?, is_active = ? WHERE id = ?',
      [firstName, lastName, organization, roleId, isActive, userId]
    );

    conn.release();

    res.status(200).json({ message: 'User updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update user', error: error.message });
  }
});

// Delete user (Super Admin only)
router.delete('/users/:userId', authenticateToken, authorizeRole(['SUPER_ADMIN']), async (req, res) => {
  try {
    const { userId } = req.params;

    const conn = await pool.getConnection();

    await conn.query('DELETE FROM users WHERE id = ?', [userId]);

    conn.release();

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
});

// Get all NIN records
router.get('/nin-records', authenticateToken, authorizeRole(['NCRA_ADMIN', 'SUPER_ADMIN']), async (req, res) => {
  try {
    const conn = await pool.getConnection();

    const [records] = await conn.query(
      'SELECT id, nin, first_name, last_name, date_of_birth, verified, created_at FROM nin_records ORDER BY created_at DESC'
    );

    conn.release();

    res.status(200).json({ message: 'NIN records retrieved', data: records });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to retrieve records', error: error.message });
  }
});

// Get verification statistics
router.get('/statistics', authenticateToken, authorizeRole(['NCRA_ADMIN', 'SUPER_ADMIN']), async (req, res) => {
  try {
    const conn = await pool.getConnection();

    const [userCount] = await conn.query('SELECT COUNT(*) as count FROM users');
    const [ninCount] = await conn.query('SELECT COUNT(*) as count FROM nin_records');
    const [logCount] = await conn.query('SELECT COUNT(*) as count FROM verification_logs');
    const [successCount] = await conn.query("SELECT COUNT(*) as count FROM verification_logs WHERE status = 'SUCCESS'");

    conn.release();

    res.status(200).json({
      message: 'Statistics retrieved',
      data: {
        totalUsers: userCount[0].count,
        totalNINRecords: ninCount[0].count,
        totalVerifications: logCount[0].count,
        successfulVerifications: successCount[0].count
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to retrieve statistics', error: error.message });
  }
});

module.exports = router;
