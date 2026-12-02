import { type BatchEnqueueResponse, type BatchFilesResponse, type CloudinaryDirectUploadResult, type FileMetadata, type SingleUploadResponse, type UploadSignatureResponse} from '../types/upload';
import {
  parseError,
  sendFormDataWithProgress,
  type UploadRequestOptions,
} from '../utils/uploadHelpers';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export type { UploadRequestOptions };

// uploadSingleFile
export async function uploadSingleFile(
  file: File,
  options?: UploadRequestOptions,
): Promise<FileMetadata> {
  const sigRes = await fetch(`${BASE_URL}/upload/signature`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder: 'file-uploads' }),
    signal: options?.signal,
  });

  if (!sigRes.ok) {
    throw new Error(await parseError(sigRes));
  }

  const sig: UploadSignatureResponse = await sigRes.json();

  const cloudinaryForm = new FormData();
  cloudinaryForm.append('file', file);
  cloudinaryForm.append('api_key', sig.apiKey);
  cloudinaryForm.append('timestamp', String(sig.timestamp));
  cloudinaryForm.append('signature', sig.signature);
  cloudinaryForm.append('folder', sig.folder);

  const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`;
  const cloudResult = await sendFormDataWithProgress<CloudinaryDirectUploadResult>(
    cloudinaryUrl,
    cloudinaryForm,
    options,
  );

  const metaRes = await fetch(`${BASE_URL}/upload/metadata`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      originalName: file.name,
      mimetype: file.type,
      size: file.size,
      url: cloudResult.secure_url,
      publicId: cloudResult.public_id,
      folderPath: sig.folder,
    }),
    signal: options?.signal,
  });

  if (!metaRes.ok) {
    throw new Error(await parseError(metaRes));
  }

  const saved: SingleUploadResponse = await metaRes.json();
  return saved.data;
}

// uploadMultipleFiles
export async function uploadMultipleFiles(
  files: File[],
  options?: UploadRequestOptions,
): Promise<BatchEnqueueResponse> {
  const batchId = crypto.randomUUID();
  const folder = 'file-uploads';

  const sigRes = await fetch(`${BASE_URL}/upload/signature`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder }),
    signal: options?.signal,
  });

  if (!sigRes.ok) {
    throw new Error(await parseError(sigRes));
  }

  const sig: UploadSignatureResponse = await sigRes.json();
  const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`;

  for (const file of files) {
    const cloudinaryForm = new FormData();
    cloudinaryForm.append('file', file);
    cloudinaryForm.append('api_key', sig.apiKey);
    cloudinaryForm.append('timestamp', String(sig.timestamp));
    cloudinaryForm.append('signature', sig.signature);
    cloudinaryForm.append('folder', sig.folder);

    const cloudResult = await sendFormDataWithProgress<CloudinaryDirectUploadResult>(
      cloudinaryUrl,
      cloudinaryForm,
      options,
    );

    const metaRes = await fetch(`${BASE_URL}/upload/metadata`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        originalName: file.name,
        mimetype: file.type,
        size: file.size,
        url: cloudResult.secure_url,
        publicId: cloudResult.public_id,
        folderPath: sig.folder,
        batchId,
      }),
      signal: options?.signal,
    });

    if (!metaRes.ok) {
      throw new Error(await parseError(metaRes));
    }
  }

  return {
    message: 'Batch files uploaded and saved successfully',
    batchId,
    count: files.length,
  } as BatchEnqueueResponse;
}

// fetchAllFiles
export async function fetchAllFiles(): Promise<FileMetadata[]> {
  const res = await fetch(`${BASE_URL}/upload/files`);
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}

// fetchFileById
export async function fetchFileById(id: string): Promise<FileMetadata> {
  const res = await fetch(`${BASE_URL}/upload/files/${id}`);
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}

// fetchBatchFiles
export async function fetchBatchFiles(batchId: string): Promise<BatchFilesResponse> {
  const res = await fetch(`${BASE_URL}/upload/batch/${batchId}`);
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}