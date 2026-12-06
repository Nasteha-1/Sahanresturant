import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { env } from '../config/env.js';
import { supabase, hasSupabase } from '../config/supabase.js';
import ApiError from '../utils/ApiError.js';

const EXT_BY_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

const buildFileName = (file) => {
  const ext = EXT_BY_MIME[file.mimetype] || 'jpg';
  return `${Date.now()}-${randomUUID()}.${ext}`;
};

const uploadToSupabase = async (file, fileName) => {
  const { error } = await supabase.storage
    .from(env.supabase.bucket)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      cacheControl: '31536000',
      upsert: false,
    });

  if (error) throw ApiError.badRequest(`Image upload failed: ${error.message}`);

  const { data } = supabase.storage.from(env.supabase.bucket).getPublicUrl(fileName);
  return data.publicUrl;
};

const uploadToDisk = async (file, fileName) => {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, fileName), file.buffer);
  return `${env.publicApiUrl.replace(/\/$/, '')}/uploads/${fileName}`;
};

export const uploadImage = async (file) => {
  if (!file) throw ApiError.badRequest('No image file provided');
  const fileName = buildFileName(file);
  if (hasSupabase) return uploadToSupabase(file, fileName);
  return uploadToDisk(file, fileName);
};

export default { uploadImage };
