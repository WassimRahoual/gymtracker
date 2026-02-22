import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

// POST /api/templates/:id/assign — assign template to clients
export async function POST(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  if (payload.role !== "COACH" && payload.role !== "ADMIN") {
    return Response.json({ error: "Réservé aux coachs." }, { status: 403 });
  }

  const { id } = await params;

  const template = await prisma.workoutTemplate.findUnique({ where: { id } });
  if (!template) {
    return Response.json({ error: "Programme introuvable." }, { status: 404 });
  }
  if (payload.role !== "ADMIN" && template.creatorId !== payload.id) {
    return Response.json({ error: "Accès interdit." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { clientIds } = body;

    if (!clientIds?.length) {
      return badRequest("Au moins un client requis.");
    }

    // Verify all clients belong to this coach (skip for admin)
    if (payload.role === "COACH") {
      const clients = await prisma.user.findMany({
        where: { id: { in: clientIds }, coachId: payload.id },
      });
      if (clients.length !== clientIds.length) {
        return Response.json({ error: "Certains clients ne vous sont pas assignés." }, { status: 403 });
      }
    }

    // Create assignments (skip duplicates)
    const results = [];
    for (const clientId of clientIds) {
      const assignment = await prisma.templateAssignment.upsert({
        where: { templateId_clientId: { templateId: id, clientId } },
        update: {},
        create: { templateId: id, clientId },
        include: { client: { select: { id: true, name: true, avatar: true } } },
      });
      results.push(assignment);
    }

    return Response.json({ assignments: results }, { status: 201 });
  } catch (error) {
    console.error("Assign template error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE /api/templates/:id/assign — remove assignment
export async function DELETE(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  if (payload.role !== "COACH" && payload.role !== "ADMIN") {
    return Response.json({ error: "Réservé aux coachs." }, { status: 403 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const { clientId } = body;

    if (!clientId) return badRequest("Client requis.");

    await prisma.templateAssignment.delete({
      where: { templateId_clientId: { templateId: id, clientId } },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Unassign template error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
