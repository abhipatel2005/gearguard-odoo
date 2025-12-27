import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { requireManager } from '../middleware/rbac.js';
import { supabase } from '../supabase.js';

const router = express.Router();

// Get all technicians with their assigned requests for a date
router.get('/technicians', authenticateToken, requireManager, async (req, res) => {
    const { date } = req.query;
    // Get all technicians
    const { data: technicians, error: techError } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('role', 'technician');
    if (techError) return res.status(500).json({ error: techError.message });

    // Get all requests for the date
    const { data: requests, error: reqError } = await supabase
        .from('requests')
        .select('id, assigned_technician_id, scheduled_date')
        .eq('scheduled_date', date);
    if (reqError) return res.status(500).json({ error: reqError.message });

    // Map technician id to assigned requests
    const assignments = {};
    for (const tech of technicians) {
        assignments[tech.id] = requests.filter(r => r.assigned_technician_id === tech.id);
    }

    res.json(
        technicians.map(tech => ({
            ...tech,
            assignedRequests: assignments[tech.id] || [],
        }))
    );
});

export default router;
