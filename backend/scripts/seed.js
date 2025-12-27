import { supabase } from '../config/supabase.js';
import dotenv from 'dotenv';

dotenv.config();

async function seed() {
  console.log('🌱 Starting database seed...');

  try {
    // Seed users
    console.log('Creating users...');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .upsert(
        [
          {
            name: 'Admin User',
            email: 'admin@example.com',
            role: 'admin',
          },
          {
            name: 'John Manager',
            email: 'manager@example.com',
            role: 'manager',
          },
          {
            name: 'Tom Technician',
            email: 'technician@example.com',
            role: 'technician',
          },
          {
            name: 'Jane User',
            email: 'user@example.com',
            role: 'user',
          },
        ],
        { onConflict: 'email' }
      )
      .select();

    if (usersError) throw usersError;
    console.log(`✅ Created ${users?.length || 0} users`);

    // Seed teams
    console.log('Creating teams...');
    const { data: teams, error: teamsError } = await supabase
      .from('teams')
      .upsert(
        [
          {
            name: 'Mechanics',
            description: 'Heavy machinery and mechanical equipment maintenance',
          },
          {
            name: 'Electricians',
            description: 'Electrical systems and HVAC maintenance',
          },
          {
            name: 'IT Support',
            description: 'IT equipment and server maintenance',
          },
        ],
        { onConflict: 'name' }
      )
      .select();

    if (teamsError) throw teamsError;
    console.log(`✅ Created ${teams?.length || 0} teams`);

    // Seed equipment
    console.log('Creating equipment...');
    const { data: equipment, error: equipmentError } = await supabase
      .from('equipment')
      .upsert(
        [
          {
            name: 'Industrial Compressor',
            serial_number: 'IC-2024-001',
            purchase_date: '2024-01-15',
            warranty_info: '2 years warranty',
            location: 'Factory Floor A',
            department: 'Production',
            assigned_employee: 'John Doe',
            default_maintenance_team: teams?.[0]?.id || 1,
            category: 'Heavy Machinery',
            status: 'active',
          },
          {
            name: 'HVAC System',
            serial_number: 'HVAC-2024-002',
            purchase_date: '2024-02-20',
            warranty_info: '3 years warranty',
            location: 'Office Building',
            department: 'Facilities',
            assigned_employee: 'Jane Smith',
            default_maintenance_team: teams?.[1]?.id || 2,
            category: 'HVAC',
            status: 'active',
          },
          {
            name: 'Server Rack',
            serial_number: 'SR-2024-003',
            purchase_date: '2024-03-10',
            warranty_info: '5 years warranty',
            location: 'Data Center',
            department: 'IT',
            assigned_employee: 'Mike Johnson',
            default_maintenance_team: teams?.[2]?.id || 3,
            category: 'IT Equipment',
            status: 'active',
          },
        ],
        { onConflict: 'serial_number' }
      )
      .select();

    if (equipmentError) throw equipmentError;
    console.log(`✅ Created ${equipment?.length || 0} equipment`);

    // Seed requests
    console.log('Creating requests...');
    const { data: requests, error: requestsError } = await supabase
      .from('requests')
      .upsert(
        [
          {
            subject: 'Compressor overheating',
            equipment_id: equipment?.[0]?.id || 1,
            type: 'corrective',
            scheduled_date: '2024-12-20',
            status: 'new',
            maintenance_team: teams?.[0]?.id || 1,
          },
          {
            subject: 'Monthly HVAC inspection',
            equipment_id: equipment?.[1]?.id || 2,
            type: 'preventive',
            scheduled_date: '2024-12-25',
            status: 'new',
            maintenance_team: teams?.[1]?.id || 2,
          },
          {
            subject: 'Server maintenance',
            equipment_id: equipment?.[2]?.id || 3,
            type: 'preventive',
            scheduled_date: '2024-12-28',
            status: 'in_progress',
            maintenance_team: teams?.[2]?.id || 3,
            assigned_technician_id: users?.[1]?.id || 2,
          },
        ],
        { onConflict: 'id' }
      )
      .select();

    if (requestsError) throw requestsError;
    console.log(`✅ Created ${requests?.length || 0} requests`);

    console.log('🎉 Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();

