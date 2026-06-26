import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDb() {
  console.log('Testing Prisma database query...');
  try {
    const docsCount = await prisma.document.count();
    console.log('Current Document count:', docsCount);

    // Try creating a test document
    console.log('Creating a test document...');
    const testDoc = await prisma.document.create({
      data: {
        name: 'Test Doc',
        fileUrl: 'https://example.com/test.pdf',
        fileType: 'pdf',
        fileSize: 1024,
        category: 'POLICY',
        uploadedBy: 'system-test',
        status: 'APPROVED',
      }
    });
    console.log('Created test document successfully:', testDoc.id);

    // Clean up
    await prisma.document.delete({ where: { id: testDoc.id } });
    console.log('Cleaned up test document.');
  } catch (error: any) {
    console.error('Database query failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDb();
