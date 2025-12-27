import express from 'express';
import { supabase } from '../supabase.js';
import { authenticateToken } from '../middleware/auth.js';
import { canManageEquipment, attachUserPermissions } from '../middleware/rbac.js';

const router = express.Router();

// Get all equipment (all authenticated users can view)
router.get('/', attachUserPermissions, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Map all equipment to camelCase keys for frontend compatibility
    const mapped = data.map((eq) => ({
      id: eq.id,
      name: eq.name,
      serialNumber: eq.serial_number,
      purchaseDate: eq.purchase_date,
      warrantyInfo: eq.warranty_info,
      location: eq.location,
      department: eq.department,
      assignedEmployee: eq.assigned_employee,
      defaultMaintenanceTeam: eq.default_maintenance_team,
      category: eq.category,
      status: eq.status,
      createdAt: eq.created_at,
      updatedAt: eq.updated_at,
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Error fetching equipment:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch equipment' });
  }
});

// Get equipment by ID (all authenticated users can view)
router.get('/:id', attachUserPermissions, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching equipment:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch equipment' });
  }
});

// Create new equipment (admin only)
router.post('/', canManageEquipment, async (req, res) => {
  try {
    const {
      name,
      serialNumber,
      purchaseDate,
      warrantyInfo,
      location,
      department,
      assignedEmployee,
      defaultMaintenanceTeam,
      category,
    } = req.body;

    if (!name || !serialNumber || !location || !defaultMaintenanceTeam) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data, error } = await supabase
      .from('equipment')
      .insert([
        {
          name,
          serial_number: serialNumber,
          purchase_date: purchaseDate,
          warranty_info: warrantyInfo,
          location,
          department,
          assigned_employee: assignedEmployee,
          default_maintenance_team: defaultMaintenanceTeam,
          category,
          status: 'active',
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // Transform response to match frontend expectations
    const transformed = {
      id: data.id,
      name: data.name,
      serialNumber: data.serial_number,
      purchaseDate: data.purchase_date,
      warrantyInfo: data.warranty_info,
      location: data.location,
      department: data.department,
      assignedEmployee: data.assigned_employee,
      defaultMaintenanceTeam: data.default_maintenance_team,
      category: data.category,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.status(201).json(transformed);
  } catch (error) {
    console.error('Error creating equipment:', error);
    res.status(500).json({ error: error.message || 'Failed to create equipment' });
  }
});

// Update equipment (admin only)
router.put('/:id', canManageEquipment, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      serialNumber,
      purchaseDate,
      warrantyInfo,
      location,
      department,
      assignedEmployee,
      defaultMaintenanceTeam,
      category,
      status,
    } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (serialNumber !== undefined) updateData.serial_number = serialNumber;
    if (purchaseDate !== undefined) updateData.purchase_date = purchaseDate;
    if (warrantyInfo !== undefined) updateData.warranty_info = warrantyInfo;
    if (location !== undefined) updateData.location = location;
    if (department !== undefined) updateData.department = department;
    if (assignedEmployee !== undefined) updateData.assigned_employee = assignedEmployee;
    if (defaultMaintenanceTeam !== undefined)
      updateData.default_maintenance_team = defaultMaintenanceTeam;
    if (category !== undefined) updateData.category = category;
    if (status !== undefined) updateData.status = status;

    const { data, error } = await supabase
      .from('equipment')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    // Transform response
    const transformed = {
      id: data.id,
      name: data.name,
      serialNumber: data.serial_number,
      purchaseDate: data.purchase_date,
      warrantyInfo: data.warranty_info,
      location: data.location,
      department: data.department,
      assignedEmployee: data.assigned_employee,
      defaultMaintenanceTeam: data.default_maintenance_team,
      category: data.category,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json(transformed);
  } catch (error) {
    console.error('Error updating equipment:', error);
    res.status(500).json({ error: error.message || 'Failed to update equipment' });
  }
});

// Delete equipment (admin only)
router.delete('/:id', canManageEquipment, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase.from('equipment').delete().eq('id', id);

    if (error) throw error;

    res.json({ message: 'Equipment deleted successfully' });
  } catch (error) {
    console.error('Error deleting equipment:', error);
    res.status(500).json({ error: error.message || 'Failed to delete equipment' });
  }
});

export default router;

