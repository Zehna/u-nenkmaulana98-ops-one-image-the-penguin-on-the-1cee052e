import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1_048_576;
const REQUIRED_SIZE = 1024;

function validatePng(buf: Buffer): void {
  if (buf.length === 0 || buf.length > MAX_BYTES) {
    throw new Error(`Invalid PNG size: ${buf.length} bytes (max ${MAX_BYTES})`);
  }
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error('Source asset is not a valid PNG file');
  }
  const chunkType = buf.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') {
    throw new Error(`Expected IHDR chunk first, got ${chunkType}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== REQUIRED_SIZE || height !== REQUIRED_SIZE) {
    throw new Error(`Expected ${REQUIRED_SIZE}x${REQUIRED_SIZE}, got ${width}x${height}`);
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const sourcePath = path.join(__dirname, 'assets', 'entry.png');
const targetPath = path.join(outputDir, 'entry.png');

const data = fs.readFileSync(sourcePath);
validatePng(data);
fs.writeFileSync(targetPath, data, { mode: 0o644 });
fs.chmodSync(targetPath, 0o644);
