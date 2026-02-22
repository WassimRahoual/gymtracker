import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, forbidden, badRequest } from "@/lib/auth";

// GET /api/admin/users — list all users (ADMIN only)
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();
  if (payload.role !== "ADMIN") return forbidden();

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      coachId: true,
      createdAt: true,
      coach: { select: { id: true, name: true } },
      _count: { select: { workouts: true, clients: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({ users });
}

// PATCH /api/admin/users — update a user's role or coachId (ADMIN only)
export async function PATCH(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();
  if (payload.role !== "ADMIN") return forbidden();

  try {
    const { userId, role, coachId } = await request.json();

    if (!userId) return badRequest("userId requis.");

    const data = {};
    if (role && ["ADMIN", "USER", "COACH"].includes(role)) {
      data.role = role;
      // If changing to non-USER, remove coach assignment
      if (role !== "USER") data.coachId = null;
    }
    if (coachId !== undefined) {
      data.coachId = coachId || null;
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true, name: true, email: true, role: true, avatar: true, coachId: true,
      },
    });

    return Response.json({ user });
  } catch (error) {
    console.error("Admin update user error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE /api/admin/users — delete a user (ADMIN only)
export async function DELETE(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();
  if (payload.role !== "ADMIN") return forbidden();

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) return badRequest("userId requis.");
  if (userId === payload.id) return badRequest("Vous ne pouvez pas supprimer votre propre compte.");

  await prisma.user.delete({ where: { id: userId } });

  return Response.json({ success: true });
}
