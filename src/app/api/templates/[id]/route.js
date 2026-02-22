import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

// GET /api/templates/:id
export async function GET(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;

  const template = await prisma.workoutTemplate.findUnique({
    where: { id },
    include: {
      exercises: {
        orderBy: { order: "asc" },
        include: { sets: { orderBy: { order: "asc" } } },
      },
      assignments: {
        include: { client: { select: { id: true, name: true, avatar: true } } },
      },
      creator: { select: { id: true, name: true, role: true } },
    },
  });

  if (!template) {
    return Response.json({ error: "Programme introuvable." }, { status: 404 });
  }

  // Check access: creator, admin, or assigned client
  if (payload.role !== "ADMIN" && template.creatorId !== payload.id) {
    const isAssigned = template.assignments.some((a) => a.clientId === payload.id);
    if (!isAssigned) {
      return Response.json({ error: "Accès interdit." }, { status: 403 });
    }
  }

  return Response.json({ template });
}

// PUT /api/templates/:id
export async function PUT(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;

  const existing = await prisma.workoutTemplate.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Programme introuvable." }, { status: 404 });
  }
  if (payload.role !== "ADMIN" && existing.creatorId !== payload.id) {
    return Response.json({ error: "Accès interdit." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, description, exercises } = body;

    if (!name?.trim() || !exercises?.length) {
      return badRequest("Nom et au moins un exercice requis.");
    }

    // Delete existing exercises (cascade deletes sets)
    await prisma.templateExercise.deleteMany({ where: { templateId: id } });

    const template = await prisma.workoutTemplate.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description || "",
        exercises: {
          create: exercises.map((ex, i) => ({
            name: ex.name,
            muscleGroup: ex.muscleGroup,
            order: i,
            sets: {
              create: (ex.sets || []).map((s, j) => ({
                targetReps: parseInt(s.targetReps),
                suggestedWeight: s.suggestedWeight ? parseFloat(s.suggestedWeight) : null,
                order: j,
              })),
            },
          })),
        },
      },
      include: {
        exercises: {
          orderBy: { order: "asc" },
          include: { sets: { orderBy: { order: "asc" } } },
        },
      },
    });

    return Response.json({ template });
  } catch (error) {
    console.error("Update template error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE /api/templates/:id
export async function DELETE(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;

  const existing = await prisma.workoutTemplate.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Programme introuvable." }, { status: 404 });
  }
  if (payload.role !== "ADMIN" && existing.creatorId !== payload.id) {
    return Response.json({ error: "Accès interdit." }, { status: 403 });
  }

  await prisma.workoutTemplate.delete({ where: { id } });

  return Response.json({ success: true });
}
