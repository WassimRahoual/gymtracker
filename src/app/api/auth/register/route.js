import { prisma } from "@/lib/prisma";
import { hashPassword, signToken, badRequest } from "@/lib/auth";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!name?.trim() || !email?.trim() || !password) {
      return badRequest("Tous les champs sont obligatoires.");
    }

    if (password.length < 6) {
      return badRequest("Le mot de passe doit contenir au moins 6 caractères.");
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return badRequest("Cet email est déjà utilisé.");
    }

    const avatar = name
      .trim()
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashPassword(password),
        role: "USER",
        avatar,
      },
    });

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return Response.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
