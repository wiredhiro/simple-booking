import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { isDemoMode, demoModeResponse } from "@/lib/demo";

export async function POST(request: Request) {
  if (isDemoMode) {
    return demoModeResponse();
  }

  try {
    const { name, email, password, businessName } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "必須項目を入力してください" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "このメールアドレスは既に登録されています" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "OWNER",
      },
    });

    // Create business if businessName is provided
    if (businessName) {
      const slug = businessName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      await prisma.business.create({
        data: {
          name: businessName,
          slug: `${slug}-${user.id.slice(0, 6)}`,
          ownerId: user.id,
        },
      });
    }

    return NextResponse.json(
      { message: "ユーザーが作成されました" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "ユーザーの作成に失敗しました" },
      { status: 500 }
    );
  }
}
