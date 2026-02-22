import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, forbidden } from "@/lib/auth";

// Helper: check if user can access this workout
async function checkAccess(workoutId, payload) {
  const workout = await prisma.workout.findUnique({
    where: { id: workoutId },
    include: { user: { select: { id: true, coachId: true } } },
  });

  if (!workout) return { error: "Séance introuvable.", status: 404 };

  if (payload.role === "ADMIN") return { workout };
  if (workout.userId === payload.id) return { workout };
  if (payload.role === "COACH" && workout.user.coachId === payload.id) return { workout, readOnly: true };

  return { error: "Accès interdit.", status: 403 };
}

// GET /api/workouts/[id]
export async function GET(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;
  const access = await checkAccess(id, payload);
  if (access.error) return Response.json({ error: access.error }, { status: access.status });

  const workout = await prisma.workout.findUnique({
    where: { id },
    include: {
      exercises: { orderBy: { order: "asc" }, include: { sets: { orderBy: { order: "asc" } } } },
    },
  });

  return Response.json({ workout });
}

// PUT /api/workouts/[id]
export async function PUT(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;
  const access = await checkAccess(id, payload);
  if (access.error) return Response.json({ error: access.error }, { status: access.status });
  if (access.readOnly) return forbidden("Les coachs ne peuvent pas modifier les séances.");

  try {
    const body = await request.json();
    const { date, duration, notes, exercises } = body;

    // Delete existing exercises & sets, then recreate
    await prisma.exercise.deleteMany({ where: { workoutId: id } });

    const workout = await prisma.workout.update({
      where: { id },
      data: {
        date: date || undefined,
        duration: duration ? parseInt(duration) : undefined,
        notes: notes ?? undefined,
        exercises: {
          create: (exercises || []).map((ex, i) => ({
            name: ex.name,
            muscleGroup: ex.muscleGroup,
            order: i,
            sets: {
              create: (ex.sets || []).map((s, j) => ({
                reps: parseInt(s.reps),
                weight: parseFloat(s.weight),
                order: j,
              })),
            },
          })),
        },
      },
      include: {
        exercises: { orderBy: { order: "asc" }, include: { sets: { orderBy: { order: "asc" } } } },
      },
    });

    return Response.json({ workout });
  } catch (error) {
    console.error("Update workout error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE /api/workouts/[id]
export async function DELETE(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;
  const access = await checkAccess(id, payload);
  if (access.error) return Response.json({ error: access.error }, { status: access.status });
  if (access.readOnly) return forbidden("Les coachs ne peuvent pas supprimer les séances.");

  await prisma.workout.delete({ where: { id } });

  return Response.json({ success: true });
}
