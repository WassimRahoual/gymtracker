import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized } from "@/lib/auth";

// GET /api/templates/assigned — get templates assigned to the current user
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const assignments = await prisma.templateAssignment.findMany({
    where: { clientId: payload.id },
    include: {
      template: {
        include: {
          exercises: {
            orderBy: { order: "asc" },
            include: { sets: { orderBy: { order: "asc" } } },
          },
          creator: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { assignedAt: "desc" },
  });

  const templates = assignments.map((a) => ({
    ...a.template,
    assignedAt: a.assignedAt,
  }));

  return Response.json({ templates });
}
