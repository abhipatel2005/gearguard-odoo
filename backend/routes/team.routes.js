import express from 'express';
import { supabase } from '../supabase.js';
import { authenticateToken } from '../middleware/auth.js';
import { canManageTeams, attachUserPermissions } from '../middleware/rbac.js';

const router = express.Router();

// Get all teams (all authenticated users can view)
router.get('/', attachUserPermissions, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('teams')
      .select(`
        *,
        team_members (
          id,
          user_id,
          users (
            id,
            name,
            email,
            role
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Transform response to match frontend expectations
    const transformed = data.map((team) => ({
      id: team.id,
      name: team.name,
      description: team.description,
      members: team.team_members?.map((tm) => ({
        id: tm.users?.id || tm.user_id,
        name: tm.users?.name || 'Unknown',
        email: tm.users?.email || '',
        role: tm.users?.role || 'technician',
      })) || [],
      createdAt: team.created_at,
      updatedAt: team.updated_at,
    }));

    res.json(transformed);
  } catch (error) {
    console.error('Error fetching teams:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch teams' });
  }
});

// Get team by ID (all authenticated users can view)
router.get('/:id', attachUserPermissions, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('teams')
      .select(`
        *,
        team_members (
          id,
          user_id,
          user_profiles:user_id (
            id,
            name,
            email,
            role
          )
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Team not found' });
    }

    const transformed = {
      id: data.id,
      name: data.name,
      description: data.description,
      members: data.team_members?.map((tm) => ({
        id: tm.users?.id || tm.user_id,
        name: tm.users?.name || 'Unknown',
        email: tm.users?.email || '',
        role: tm.users?.role || 'technician',
      })) || [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json(transformed);
  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch team' });
  }
});

// Create new team (admin only)
router.post('/', canManageTeams, async (req, res) => {
  try {
    const { name, description, members = [] } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Team name is required' });
    }

    const { data, error } = await supabase
      .from('teams')
      .insert([
        {
          name,
          description,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // Add team members if provided
    if (members.length > 0) {
      const teamMembers = members.map((userId) => ({
        team_id: data.id,
        user_id: userId,
      }));
      await supabase.from('team_members').insert(teamMembers);
    }

    // Ensure DB has finished inserting members before fetching
    let fullTeam, fetchError;
    for (let i = 0; i < 5; i++) { // Try up to 5 times
      ({ data: fullTeam, error: fetchError } = await supabase
        .from('teams')
        .select(`*, team_members (id, user_id, users (id, name, email, role))`)
        .eq('id', data.id)
        .single());
      if (fetchError) throw fetchError;
      if (fullTeam && fullTeam.team_members && fullTeam.team_members.length === members.length) break;
      await new Promise((resolve) => setTimeout(resolve, 100)); // Wait 100ms
    }
    // Transform to match frontend expectations
    const transformed = {
      id: fullTeam.id,
      name: fullTeam.name,
      description: fullTeam.description,
      members: fullTeam.team_members?.map((tm) => ({
        id: tm.users?.id || tm.user_id,
        name: tm.users?.name || 'Unknown',
        email: tm.users?.email || '',
        role: tm.users?.role || 'technician',
      })) || [],
      createdAt: fullTeam.created_at,
      updatedAt: fullTeam.updated_at,
    };
    res.status(201).json(transformed);
  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({ error: error.message || 'Failed to create team' });
  }
});

// Update team (admin only)
router.put('/:id', canManageTeams, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, members } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;

    const { data, error } = await supabase
      .from('teams')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Team not found' });
    }

    // Update team members if provided
    if (members !== undefined) {
      // Delete existing members
      await supabase.from('team_members').delete().eq('team_id', id);

      // Add new members
      if (members.length > 0) {
        const teamMembers = members.map((userId) => ({
          team_id: id,
          user_id: userId,
        }));
        await supabase.from('team_members').insert(teamMembers);
      }
    }

    // Fetch the full team with members after update
    const { data: fullTeam, error: fetchError } = await supabase
      .from('teams')
      .select(`*, team_members (id, user_id, users (id, name, email, role))`)
      .eq('id', id)
      .single();
    if (fetchError) throw fetchError;
    // Transform to match frontend expectations
    const transformed = {
      id: fullTeam.id,
      name: fullTeam.name,
      description: fullTeam.description,
      members: fullTeam.team_members?.map((tm) => ({
        id: tm.users?.id || tm.user_id,
        name: tm.users?.name || 'Unknown',
        email: tm.users?.email || '',
        role: tm.users?.role || 'technician',
      })) || [],
      createdAt: fullTeam.created_at,
      updatedAt: fullTeam.updated_at,
    };
    res.json(transformed);
  } catch (error) {
    console.error('Error updating team:', error);
    res.status(500).json({ error: error.message || 'Failed to update team' });
  }
});

// Delete team (admin only)
router.delete('/:id', canManageTeams, async (req, res) => {
  try {
    const { id } = req.params;

    // Delete team members first
    await supabase.from('team_members').delete().eq('team_id', id);

    // Delete team
    const { error } = await supabase.from('teams').delete().eq('id', id);

    if (error) throw error;

    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    console.error('Error deleting team:', error);
    res.status(500).json({ error: error.message || 'Failed to delete team' });
  }
});

export default router;

