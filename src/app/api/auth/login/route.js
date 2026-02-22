import { prisma } from "@/lib/prisma";
import { comparePassword, signToken, badRequest, unauthorized } from "@/lib/auth";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return badRequest("Email et mot de passe requis.");
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || !comparePassword(password, user.password)) {
      return unauthorized("Email ou mot de passe incorrect.");
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return Response.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        coachId: user.coachId,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
