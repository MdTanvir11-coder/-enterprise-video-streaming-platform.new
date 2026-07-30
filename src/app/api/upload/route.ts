import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

const MAX_SIZE = 300 * 1024 * 1024; // 300MB

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const formData = await req.formData().catch(() => null);
  if (!formData) return badRequest("Invalid form data");

  const file = formData.get("file");
  const kind = (formData.get("kind") as string) || "video";
  if (!(file instanceof File)) return badRequest("No file provided");
  if (file.size > MAX_SIZE) return badRequest("File too large");

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name) || (kind === "image" ? ".jpg" : ".mp4");
  const fileName = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), bytes);

  return Response.json({ url: `/uploads/${fileName}` });
}
