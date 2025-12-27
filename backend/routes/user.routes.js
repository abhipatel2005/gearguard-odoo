import express from 'express';
import { canManageUsers } from '../middleware/rbac.js';
import { supabase } from '../supabase.js';

const router = express.Router();

// Get all users (admin only)
router.get('/', canManageUsers, async (req, res) => {
    const { data, error } = await supabase.from('users').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Create user (admin only)
router.post('/', canManageUsers, async (req, res) => {
    const { email, password, name, role } = req.body;
    // You may want to use Supabase Auth API for real user creation
    // Here, just insert into user_profiles for demo
    const { data, error } = await supabase.from('user_profiles').insert([{ email, name, role }]);
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data[0]);
});

// Update user role (admin only)
router.put('/:id/role', canManageUsers, async (req, res) => {
    const { role } = req.body;
    const { id } = req.params;
    const { data, error } = await supabase.from('user_profiles').update({ role }).eq('id', id).select();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data[0]);
});

// Delete user (admin only)
router.delete('/:id', canManageUsers, async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase.from('user_profiles').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
});

export default router;
