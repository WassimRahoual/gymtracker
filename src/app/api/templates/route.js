import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

// GET /api/templates — list templates
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  let where = {};

  if (payload.role === "ADMIN") {
    // Admin sees all templates
  } else if (payload.role === "COACH") {
    // Coach sees their own coach templates
    where = { creatorId: payload.id, isPersonal: false };
  } else {
    // User sees their own personal routines
    where = { creatorId: payload.id, isPersonal: true };
  }

  const templates = await prisma.workoutTemplate.findMany({
    where,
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
    orderBy: { updatedAt: "desc" },
  });

  return Response.json({ templates });
}

// POST /api/templates — create a template
export async function POST(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  try {
    const body = await request.json();
    const { name, description, exercises, isPersonal } = body;

    if (!name?.trim() || !exercises?.length) {
      return badRequest("Nom et au moins un exercice requis.");
    }

    // Users can only create personal routines
    const personal = payload.role === "USER" ? true : (isPersonal ?? false);

    const template = await prisma.workoutTemplate.create({
      data: {
        name: name.trim(),
        description: description || "",
        creatorId: payload.id,
        isPersonal: personal,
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

    return Response.json({ template }, { status: 201 });
  } catch (error) {
    console.error("Create template error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
