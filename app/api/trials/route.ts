import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import type { TrialStyle } from "@/lib/supabase/database.types";

export async function POST(request: NextRequest) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { prompt_text, style, product_name, video_url, notes } = body as {
    prompt_text: string;
    style: TrialStyle;
    product_name?: string;
    video_url?: string;
    notes?: string;
  };

  if (!prompt_text || !style) {
    return NextResponse.json(
      { error: "prompt_text and style are required" },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("trials")
    .insert({ user_id: user.id, prompt_text, style, product_name, video_url, notes })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
