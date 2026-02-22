import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized } from "@/lib/auth";

export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      coachId: true,
      createdAt: true,
    },
  });

  if (!user) return unauthorized("Utilisateur introuvable.");

  return Response.json({ user });
}
