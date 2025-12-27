import express from 'express';
import { supabase } from '../supabase.js';
import { authenticateToken } from '../middleware/auth.js';
import {
  canCreateRequests,
  canUpdateRequestStatus,
  canAssignTechnician,
  canSchedulePreventive,
  requireManager,
  attachUserPermissions,
} from '../middleware/rbac.js';

const router = express.Router();

// Get all requests (filtered by role)
router.get('/', attachUserPermissions, async (req, res) => {
  try {
    const { equipment } = req.query;
    const user = req.user;

    let query = supabase
      .from('requests')
      .select(`
        *,
        equipment:equipment_id (
          id,
          name,
          serial_number,
          assigned_employee
        ),
        teams:maintenance_team (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false });

    // Role-based filtering
    if (user.role === 'user') {
      // Regular users can only see requests for equipment assigned to them
      // For now, we'll show all requests but in production, filter by assigned_employee
      // This requires equipment.assigned_employee to match user name/email
    } else if (user.role === 'technician') {
      // Technicians can see requests assigned to their team
      // Get user's team memberships
      const { data: teamMemberships } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id);

      if (teamMemberships && teamMemberships.length > 0) {
        const teamIds = teamMemberships.map((tm) => tm.team_id);
        query = query.in('maintenance_team', teamIds);
      } else {
        // No team memberships, return empty
        return res.json([]);
      }
    }
    // Managers and Admins can see all requests (no filter)

    if (equipment) {
      query = query.eq('equipment_id', equipment);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Fetch technician names separately if assigned (from users table)
    const technicianIds = data
      .map(r => r.assigned_technician_id)
      .filter(id => id !== null);

    let techniciansMap = {};
    if (technicianIds.length > 0) {
      const { data: technicians, error: techError } = await supabase
        .from('users')
        .select('id, name, email')
        .in('id', technicianIds);

      if (!techError && technicians) {
        techniciansMap = technicians.reduce((acc, tech) => {
          acc[tech.id] = tech;
          return acc;
        }, {});
      }
    }

    // Transform response to match frontend expectations
    const transformed = data.map((request) => {
      const technician = request.assigned_technician_id
        ? techniciansMap[request.assigned_technician_id]
        : null;

      return {
        id: request.id,
        subject: request.subject,
        equipment: request.equipment_id,
        equipmentName: request.equipment?.name || 'Unknown',
        type: request.type,
        scheduledDate: request.scheduled_date,
        duration: request.duration,
        status: request.status,
        maintenanceTeam: request.maintenance_team,
        teamName: request.teams?.name || 'Unknown',
        assignedTechnician: request.assigned_technician_id,
        technicianName: technician?.name || null,
        createdAt: request.created_at,
        updatedAt: request.updated_at,
      };
    });

    res.json(transformed);
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch requests' });
  }
});

// Get request by ID (with role-based access check)
router.get('/:id', attachUserPermissions, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('requests')
      .select(`
        *,
        equipment:equipment_id (
          id,
          name,
          serial_number
        ),
        teams:maintenance_team (
          id,
          name
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Fetch technician name if assigned (from users table)
    let technicianName = null;
    if (data.assigned_technician_id) {
      const { data: technician } = await supabase
        .from('users')
        .select('name')
        .eq('id', data.assigned_technician_id)
        .single();
      technicianName = technician?.name || null;
    }

    const transformed = {
      id: data.id,
      subject: data.subject,
      equipment: data.equipment_id,
      equipmentName: data.equipment?.name || 'Unknown',
      type: data.type,
      scheduledDate: data.scheduled_date,
      duration: data.duration,
      status: data.status,
      maintenanceTeam: data.maintenance_team,
      teamName: data.teams?.name || 'Unknown',
      assignedTechnician: data.assigned_technician_id,
      technicianName: technicianName,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json(transformed);
  } catch (error) {
    console.error('Error fetching request:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch request' });
  }
});

// Create new request (user, manager, admin)
router.post('/', canCreateRequests, async (req, res) => {
  try {
    const { subject, equipment, type, scheduledDate, maintenanceTeam, duration } = req.body;

    if (!subject || !equipment || !type || !scheduledDate || !maintenanceTeam) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Find all technicians in the maintenance team (must have role 'technician')
    const { data: teamMembers, error: teamError } = await supabase
      .from('team_members')
      .select('user_id, users!inner(role)')
      .eq('team_id', maintenanceTeam)
      .eq('users.role', 'technician');
    if (teamError) throw teamError;

    if (!teamMembers || teamMembers.length === 0) {
      return res.status(400).json({ error: 'No technicians in the selected team' });
    }

    // For each technician, count their requests for the scheduled date
    let minCount = Infinity;
    let selectedTech = null;
    for (const member of teamMembers) {
      const { count, error: countError } = await supabase
        .from('requests')
        .select('id', { count: 'exact' })
        .eq('assigned_technician_id', member.user_id)
        .eq('scheduled_date', scheduledDate);
      if (countError) throw countError;
      if (count < minCount) {
        minCount = count;
        selectedTech = member.user_id;
      }
    }

    const { data, error } = await supabase
      .from('requests')
      .insert([
        {
          subject,
          equipment_id: equipment,
          type,
          scheduled_date: scheduledDate,
          maintenance_team: maintenanceTeam,
          status: 'new',
          duration: duration || null,
          assigned_technician_id: selectedTech,
        },
      ])
      .select(`
        *,
        equipment:equipment_id (
          id,
          name,
          serial_number
        ),
        teams:maintenance_team (
          id,
          name
        )
      `)
      .single();

    if (error) throw error;

    const transformed = {
      id: data.id,
      subject: data.subject,
      equipment: data.equipment_id,
      equipmentName: data.equipment?.name || 'Unknown',
      type: data.type,
      scheduledDate: data.scheduled_date,
      duration: data.duration,
      status: data.status,
      maintenanceTeam: data.maintenance_team,
      teamName: data.teams?.name || 'Unknown',
      assignedTechnician: data.assigned_technician_id,
      technicianName: null, // Can be populated with a join if needed
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.status(201).json(transformed);
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({ error: error.message || 'Failed to create request' });
  }
});

// Update request (technician, manager, admin - with restrictions)
router.put('/:id', canUpdateRequestStatus, async (req, res) => {
  try {
    const { id } = req.params;
    const { subject, equipment, type, scheduledDate, maintenanceTeam, status, duration } =
      req.body;

    const updateData = {};
    if (subject !== undefined) updateData.subject = subject;
    if (equipment !== undefined) updateData.equipment_id = equipment;
    if (type !== undefined) updateData.type = type;
    if (scheduledDate !== undefined) updateData.scheduled_date = scheduledDate;
    if (maintenanceTeam !== undefined) updateData.maintenance_team = maintenanceTeam;
    if (status !== undefined) updateData.status = status;
    if (duration !== undefined) updateData.duration = duration;

    const { data, error } = await supabase
      .from('requests')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        equipment:equipment_id (
          id,
          name,
          serial_number
        ),
        teams:maintenance_team (
          id,
          name
        )
      `)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Role-based restrictions for updating
    const user = req.user;
    if (user.role === 'technician') {
      // Technicians can only update requests assigned to their team
      const { data: teamMemberships } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id);

      if (!teamMemberships || !teamMemberships.some((tm) => tm.team_id === data.maintenance_team)) {
        return res.status(403).json({ error: 'Access denied: Request not assigned to your team' });
      }

      // Technicians can only update status and duration, not assign technicians
      if (req.body.assignedTechnician !== undefined && req.body.assignedTechnician !== data.assigned_technician_id) {
        return res.status(403).json({ error: 'Permission denied: Cannot assign technicians' });
      }
    }

    // Fetch technician name if assigned
    let technicianName = null;
    if (data.assigned_technician_id) {
      const { data: technician } = await supabase
        .from('user_profiles')
        .select('name')
        .eq('id', data.assigned_technician_id)
        .single();
      technicianName = technician?.name || null;
    }

    const transformed = {
      id: data.id,
      subject: data.subject,
      equipment: data.equipment_id,
      equipmentName: data.equipment?.name || 'Unknown',
      type: data.type,
      scheduledDate: data.scheduled_date,
      duration: data.duration,
      status: data.status,
      maintenanceTeam: data.maintenance_team,
      teamName: data.teams?.name || 'Unknown',
      assignedTechnician: data.assigned_technician_id,
      technicianName: technicianName,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json(transformed);
  } catch (error) {
    console.error('Error updating request:', error);
    res.status(500).json({ error: error.message || 'Failed to update request' });
  }
});

// Assign technician to request (manager, admin only)
router.post('/:id/assign', canAssignTechnician, async (req, res) => {
  try {
    const { id } = req.params;
    const { technicianId } = req.body;

    if (!technicianId) {
      return res.status(400).json({ error: 'Technician ID is required' });
    }
    // Check that the user being assigned is a technician
    const { data: userToAssign, error: userError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', technicianId)
      .single();
    if (userError) throw userError;
    if (!userToAssign || userToAssign.role !== 'technician') {
      return res.status(400).json({ error: 'Assigned user must be a technician' });
    }

    const { data, error } = await supabase
      .from('requests')
      .update({
        assigned_technician_id: technicianId,
        status: 'in_progress',
      })
      .eq('id', id)
      .select(`
        *,
        equipment:equipment_id (
          id,
          name,
          serial_number
        ),
        teams:maintenance_team (
          id,
          name
        )
      `)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Fetch technician name if assigned
    let technicianName = null;
    if (data.assigned_technician_id) {
      const { data: technician } = await supabase
        .from('user_profiles')
        .select('name')
        .eq('id', data.assigned_technician_id)
        .single();
      technicianName = technician?.name || null;
    }

    const transformed = {
      id: data.id,
      subject: data.subject,
      equipment: data.equipment_id,
      equipmentName: data.equipment?.name || 'Unknown',
      type: data.type,
      scheduledDate: data.scheduled_date,
      duration: data.duration,
      status: data.status,
      maintenanceTeam: data.maintenance_team,
      teamName: data.teams?.name || 'Unknown',
      assignedTechnician: data.assigned_technician_id,
      technicianName: technicianName,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json(transformed);
  } catch (error) {
    console.error('Error assigning technician:', error);
    res.status(500).json({ error: error.message || 'Failed to assign technician' });
  }
});

// Delete request (manager, admin only)
router.delete('/:id', requireManager, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase.from('requests').delete().eq('id', id);

    if (error) throw error;

    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    console.error('Error deleting request:', error);
    res.status(500).json({ error: error.message || 'Failed to delete request' });
  }
});

export default router;

