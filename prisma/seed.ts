import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create default admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@patriarchate.local' },
    update: {},
    create: {
      email: 'admin@patriarchate.local',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });

  console.log('Created admin user:', adminUser.email);

  // Create default staff user
  const staffPassword = await bcrypt.hash('staff123', 10);
  const staffUser = await prisma.user.upsert({
    where: { email: 'staff@patriarchate.local' },
    update: {},
    create: {
      email: 'staff@patriarchate.local',
      password: staffPassword,
      firstName: 'Staff',
      lastName: 'User',
      role: 'STAFF',
    },
  });

  console.log('Created staff user:', staffUser.email);

  // Create sample person
  const person = await prisma.person.create({
    data: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
    },
  });

  console.log('Created sample person:', person.firstName, person.lastName);

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
