import path from "path";
import { writeFile, mkdir, unlink } from "fs/promises";
import { existsSync } from "fs";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads");
const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE ?? 10485760); // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type UploadResult = {
  url: string;
  thumbUrl: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
  width: number;
  height: number;
};

async function ensureDir(dirPath: string) {
  if (!existsSync(dirPath)) {
    await mkdir(dirPath, { recursive: true });
  }
}

export async function uploadImage(
  file: File,
  subDir = "products"
): Promise<UploadResult> {
  // Tip kontrolü
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Desteklenmeyen dosya tipi: ${file.type}. Kabul edilen: JPEG, PNG, WebP, GIF`);
  }

  // Boyut kontrolü
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`Dosya boyutu çok büyük. Maksimum: ${MAX_FILE_SIZE / 1024 / 1024}MB`);
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Magic bytes kontrolü (gerçek format doğrulama)
  if (!isValidImageBuffer(buffer)) {
    throw new Error("Geçersiz görsel dosyası");
  }

  const ext = "webp"; // Her görseli WebP'ye dönüştür
  const uniqueName = `${uuidv4()}.${ext}`;
  const thumbName = `thumb_${uniqueName}`;

  const uploadPath = path.join(UPLOAD_DIR, subDir);
  const thumbPath = path.join(UPLOAD_DIR, subDir, "thumbs");

  await ensureDir(uploadPath);
  await ensureDir(thumbPath);

  // Orijinal görsel — WebP dönüşümü + max genişlik
  const { width, height } = await sharp(buffer)
    .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toFile(path.join(uploadPath, uniqueName));

  // Thumbnail
  await sharp(buffer)
    .resize(400, 400, { fit: "cover" })
    .webp({ quality: 75 })
    .toFile(path.join(thumbPath, thumbName));

  const fileUrl = `/uploads/${subDir}/${uniqueName}`;
  const thumbUrl = `/uploads/${subDir}/thumbs/${thumbName}`;

  return {
    url: fileUrl,
    thumbUrl,
    fileName: uniqueName,
    originalName: file.name,
    mimeType: "image/webp",
    size: file.size,
    width: width ?? 0,
    height: height ?? 0,
  };
}

export async function deleteFile(url: string): Promise<void> {
  if (!url || url.startsWith("http")) return;

  const relativePath = url.startsWith("/uploads/")
    ? url.slice("/uploads/".length)
    : url;

  const filePath = path.join(UPLOAD_DIR, relativePath);

  try {
    await unlink(filePath);
  } catch {
    // Dosya zaten silinmiş olabilir
    console.warn(`Dosya silinemedi: ${filePath}`);
  }
}

function isValidImageBuffer(buffer: Buffer): boolean {
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)
    return true;
  // PNG: 89 50 4E 47
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  )
    return true;
  // WebP: 52 49 46 46 ... 57 45 42 50
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  )
    return true;
  // GIF: 47 49 46 38
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  )
    return true;

  return false;
}
