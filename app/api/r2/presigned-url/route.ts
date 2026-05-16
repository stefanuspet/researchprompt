import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { generatePresignedUrl, getPublicUrl } from "@/lib/r2";

const ALLOWED_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const MAX_SIZE = 500 * 1024 * 1024; // 500MB

export async function GET(request: NextRequest) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename");
  const contentType = searchParams.get("contentType") ?? "video/mp4";
  const fileSize = Number(searchParams.get("fileSize") ?? "0");

  if (!filename) {
    return NextResponse.json({ error: "filename required" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(contentType)) {
    return NextResponse.json(
      { error: "File type not allowed" },
      { status: 400 },
    );
  }

  if (fileSize > MAX_SIZE) {
    return NextResponse.json(
      { error: "File terlalu besar. Maksimal 500MB." },
      { status: 400 },
    );
  }

  const key = `videos/${user.id}/${Date.now()}-${filename}`;
  const presignedUrl = await generatePresignedUrl(key, contentType);
  const publicUrl = getPublicUrl(key);

  return NextResponse.json({ presignedUrl, publicUrl, key });
}
