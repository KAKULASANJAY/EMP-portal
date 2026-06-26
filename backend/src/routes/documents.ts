import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const router = Router();

/**
 * Uploads a base64 Data URL to Cloudinary as a raw PDF resource
 */
async function uploadToCloudinary(fileDataUrl: string, name: string): Promise<string> {
  const isCloudinaryConfigured = !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );

  if (!isCloudinaryConfigured) {
    console.warn('[CLOUDINARY] Cloudinary credentials missing in .env. Falling back to storing Base64 directly in database.');
    return fileDataUrl; // Return the base64 URL directly as database storage fallback
  }

  try {
    const safeName = typeof name === 'string' ? name : 'document';
    const cleanName = safeName.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const uploadResult = await cloudinary.uploader.upload(fileDataUrl, {
      folder: 'mentneo_documents',
      resource_type: 'raw', // Required for PDFs and raw files in Cloudinary
      public_id: `${Date.now()}_${cleanName}`
    });
    return uploadResult.secure_url;
  } catch (error: any) {
    console.error('[CLOUDINARY] Upload execution error:', error.message);
    throw new Error(`Cloudinary upload failed: ${error.message}`);
  }
}

// GET all documents
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const isExecutive = ['SUPER_ADMIN', 'CEO', 'HR'].includes(req.user?.role || '');

    if (isExecutive) {
      const documents = await prisma.document.findMany({
        include: { versions: true },
        orderBy: { updatedAt: 'desc' }
      });
      return res.json(documents);
    }

    // Normal employees see company policies or agreements and files they uploaded
    const documents = await prisma.document.findMany({
      where: {
        OR: [
          { category: { in: ['POLICY', 'AGREEMENT'] } },
          { uploadedBy: req.user?.uid || '' },
          { uploadedBy: req.user?.email || '' }
        ]
      },
      include: { versions: true },
      orderBy: { updatedAt: 'desc' }
    });

    res.json(documents);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST upload new document
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  const { name, fileUrl, fileType, fileSize, category, status } = req.body;
  const userName = req.user?.email || 'Unknown User';

  try {
    // Upload base64 file to Cloudinary or get fallback
    const secureUrl = await uploadToCloudinary(fileUrl, name);

    const document = await prisma.document.create({
      data: {
        name,
        fileUrl: secureUrl,
        fileType,
        fileSize: parseInt(fileSize) || 0,
        category,
        uploadedBy: userName,
        status: status || 'APPROVED',
        version: 1
      }
    });

    // Create the initial DocumentVersion log record
    await prisma.documentVersion.create({
      data: {
        documentId: document.id,
        version: 1,
        fileUrl: secureUrl,
        fileSize: parseInt(fileSize) || 0,
        changelog: 'Initial upload',
        uploadedBy: userName
      }
    });

    await logActivity(
      req.user?.uid || null,
      'DOCUMENT_UPLOAD',
      `Uploaded document "${name}" (Category: ${category}) to Cloudinary`
    );

    res.status(201).json(document);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST upload new version of document
router.post('/:id/versions', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { fileUrl, fileSize, changelog } = req.body;
  const userName = req.user?.email || 'Unknown User';

  try {
    const document = await prisma.document.findUnique({
      where: { id }
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Upload base64 file revision to Cloudinary
    const secureUrl = await uploadToCloudinary(fileUrl, document.name);
    const nextVersion = document.version + 1;

    // Update document metadata
    const updatedDocument = await prisma.document.update({
      where: { id },
      data: {
        version: nextVersion,
        fileUrl: secureUrl,
        fileSize: parseInt(fileSize) || 0,
        updatedAt: new Date()
      }
    });

    // Create version log
    await prisma.documentVersion.create({
      data: {
        documentId: id,
        version: nextVersion,
        fileUrl: secureUrl,
        fileSize: parseInt(fileSize) || 0,
        changelog: changelog || `Updated to version ${nextVersion}`,
        uploadedBy: userName
      }
    });

    await logActivity(
      req.user?.uid || null,
      'DOCUMENT_VERSION_ADD',
      `Added version ${nextVersion} to document "${document.name}" on Cloudinary`
    );

    res.json(updatedDocument);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE delete document
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    const document = await prisma.document.findUnique({
      where: { id }
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete document (cascade will handle versions due to Schema onDelete: Cascade)
    await prisma.document.delete({
      where: { id }
    });

    await logActivity(
      req.user?.uid || null,
      'DOCUMENT_DELETE',
      `Deleted document "${document.name}"`
    );

    res.json({ message: 'Document and its version history deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
