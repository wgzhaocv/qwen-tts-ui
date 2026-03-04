import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, readdir, unlink } from "fs/promises";
import path from "path";

const RECORDINGS_DIR = path.join(process.cwd(), "public", "recordings");

async function ensureDir() {
  await mkdir(RECORDINGS_DIR, { recursive: true });
}

export async function POST(req: NextRequest) {
  await ensureDir();

  const formData = await req.formData();
  const file = formData.get("audio") as File | null;
  const name = (formData.get("name") as string) || `rec_${Date.now()}`;

  if (!file) {
    return NextResponse.json(
      { error: "音声ファイルが必要です" },
      { status: 400 },
    );
  }

  const ext = file.name.split(".").pop() || "webm";
  const filename = `${name}.${ext}`;
  const filepath = path.join(RECORDINGS_DIR, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filepath, buffer);

  return NextResponse.json({
    ok: true,
    filename,
    path: `/recordings/${filename}`,
  });
}

export async function GET() {
  await ensureDir();
  const files = await readdir(RECORDINGS_DIR);
  const recordings = files
    .filter((f) => !f.startsWith("."))
    .map((f) => ({
      filename: f,
      path: `/recordings/${f}`,
    }));
  return NextResponse.json(recordings);
}

export async function DELETE(req: NextRequest) {
  const { filename } = await req.json();
  if (!filename) {
    return NextResponse.json({ error: "filenameが必要です" }, { status: 400 });
  }
  const filepath = path.join(RECORDINGS_DIR, path.basename(filename));
  try {
    await unlink(filepath);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "ファイルが見つかりません" },
      { status: 404 },
    );
  }
}
