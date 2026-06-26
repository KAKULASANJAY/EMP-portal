import 'dotenv/config';
import * as admin from 'firebase-admin';
import { PrismaClient } from '@prisma/client';

// Parse command line arguments
const args = process.argv.slice(2);
let email = '';
let password = '';
let role = 'SUPER_ADMIN';

args.forEach(arg => {
  if (arg.startsWith('--email=')) {
    email = arg.split('=')[1];
  } else if (arg.startsWith('--password=')) {
    password = arg.split('=')[1];
  } else if (arg.startsWith('--role=')) {
    role = arg.split('=')[1].toUpperCase();
  }
});

if (!email || !password) {
  console.error('Error: Please provide --email and --password arguments.');
  console.log('Usage: npx ts-node src/scripts/create-admin.ts --email=admin@mentneo.com --password=securepassword --role=HR');
  process.exit(1);
}

// Initialize Firebase Admin
const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!projectId || !clientEmail || !privateKey) {
  console.error('Error: Firebase Admin SDK credentials missing in environment variables.');
  process.exit(1);
}

try {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
  console.log('Firebase Admin SDK initialized.');
} catch (err) {
  console.error('Failed to initialize Firebase Admin SDK:', err);
  process.exit(1);
}

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    const isHR = role === 'HR';
    const displayName = isHR ? 'HR Manager' : role === 'CEO' ? 'CEO' : 'Super Admin';
    const designation = isHR ? 'HR Generalist' : role === 'CEO' ? 'Chief Executive Officer' : 'Platform Administrator';
    const deptName = isHR ? 'Human Resources' : 'Executive';

    console.log(`Attempting to create user account for ${email} with role ${role}...`);

    // 1. Create Firebase User
    const firebaseUser = await admin.auth().createUser({
      email,
      password,
      displayName,
      emailVerified: true,
    });
    console.log(`Created Firebase Auth user successfully. UID: ${firebaseUser.uid}`);

    // 2. Set Custom claims (role: role)
    await admin.auth().setCustomUserClaims(firebaseUser.uid, { role });
    console.log(`Assigned role ${role} custom claims successfully.`);

    // 3. Create relational database User record in Neon
    const userRecord = await prisma.user.create({
      data: {
        id: firebaseUser.uid,
        email,
        name: displayName,
        role: role as any,
      },
    });
    console.log(`Created PostgreSQL User profile successfully.`);

    // 4. Create Employee profile associated to it
    let dept = await prisma.department.findFirst({
      where: { name: deptName }
    });
    if (!dept) {
      dept = await prisma.department.create({
        data: {
          name: deptName,
          description: isHR ? 'Employee welfare and hiring' : 'Leadership and strategy'
        }
      });
    }

    await prisma.employee.create({
      data: {
        userId: firebaseUser.uid,
        firstName: isHR ? 'Sai' : 'Super',
        lastName: isHR ? 'HR' : 'Admin',
        email,
        departmentId: dept.id,
        designation,
        joiningDate: new Date(),
        status: 'ACTIVE',
      }
    });
    console.log(`Created employee association record successfully.`);

    console.log('\n======================================================');
    console.log(`  ACCOUNT PROVISIONED SUCCESSFULLY! (ROLE: ${role})    `);
    console.log(`  Email: ${email}                                     `);
    console.log('======================================================\n');

  } catch (err: any) {
    console.error('Failed to create account:', err.message);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

createAdmin();
