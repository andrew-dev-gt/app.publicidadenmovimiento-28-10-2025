import { S3Client } from "@aws-sdk/client-s3";

// Configuración de Digital Ocean Spaces
const REGION = "sfo2"; // San Francisco 2
export const s3Client = new S3Client({
  region: REGION, // Por ejemplo: nyc3, ams3, sgp1, etc.
  endpoint: `https://${process.env.DO_SPACES_ENDPOINT}`,
  credentials: {
    accessKeyId: process.env.DO_SPACES_KEY || "",
    secretAccessKey: process.env.DO_SPACES_SECRET || "",
  },
});
