import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { fail } from './response.js';

const uploadsRoot = fileURLToPath(new URL('../uploads/', import.meta.url));

const ALLOWED_IMAGE_EXTENSIONS = new Map([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp']
]);

export class ImageUploadError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ImageUploadError';
  }
}

function prepareImages(files, folder) {
  if (!files) return [];
  const list = Array.isArray(files) ? files : [files];
  return list.map((file) => {
    const extension = path.extname(file.name || '').toLowerCase();
    if (!ALLOWED_IMAGE_EXTENSIONS.has(extension)) {
      throw new ImageUploadError(
        `Extensión no permitida en ${file.name || 'la imagen'}. Usa jpg, jpeg, png o webp`
      );
    }
    if (file.truncated) {
      throw new ImageUploadError(`La imagen ${file.name} supera el tamaño máximo permitido`);
    }
    const expectedMime = ALLOWED_IMAGE_EXTENSIONS.get(extension);
    if (file.mimetype && file.mimetype !== expectedMime) {
      throw new ImageUploadError(`El contenido de ${file.name} no coincide con su extensión`);
    }
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extension}`;
    return {
      file,
      folder,
      destination: path.join(uploadsRoot, folder, filename),
      url: `/uploads/${folder}/${filename}`
    };
  });
}

async function moveUploadedFile(file, destination) {
  if (!file.tempFilePath) return file.mv(destination);
  try {
    await fs.rename(file.tempFilePath, destination);
  } catch (error) {
    if (error.code !== 'EXDEV') throw error;
    await fs.copyFile(file.tempFilePath, destination);
    await fs.unlink(file.tempFilePath).catch(() => {});
  }
}

async function saveUploadedFiles(prepared) {
  if (!prepared.length) return [];
  await fs.mkdir(path.dirname(prepared[0].destination), { recursive: true });
  const saved = [];
  try {
    for (const item of prepared) {
      await moveUploadedFile(item.file, item.destination);
      saved.push(item.destination);
    }
    return prepared.map((item) => item.url);
  } catch (error) {
    await Promise.allSettled(saved.map((file) => fs.unlink(file).catch(() => {})));
    throw error;
  }
}

/**
 * Procesa `req.files.images`. Devuelve las URLs guardadas, `[]` si no hay
 * archivos o `null` si la respuesta HTTP de error ya fue enviada.
 */
export async function processImages(req, res, folder = 'images') {
  try {
    const prepared = prepareImages(req.files?.images, folder);
    return await saveUploadedFiles(prepared);
  } catch (error) {
    if (!(error instanceof ImageUploadError)) throw error;
    fail(res, 400, 'VALIDATION_ERROR', error.message);
    return null;
  }
}

export function removeImages(urls = []) {
  const files = urls.map((url) => path.join(uploadsRoot, url.replace(/^\/uploads\//, '')));
  return Promise.allSettled(files.map((file) => fs.unlink(file).catch(() => {})));
}
