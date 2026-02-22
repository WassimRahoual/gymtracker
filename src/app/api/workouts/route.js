import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

// GET /api/workouts — get user's workouts (or all for admin)
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  let where = {};

  if (payload.role === "ADMIN") {
    // Admin can see all, or filter by userId
    if (userId) where.userId = userId;
  } else if (payload.role === "COACH") {
    if (userId) {
      // Coach can only see their clients' workouts
      const client = await prisma.user.findFirst({
        where: { id: userId, coachId: payload.id },
      });
      if (!client) {
        // Or their own
        if (userId !== payload.id) {
          return Response.json({ error: "Accès interdit à cet utilisateur." }, { status: 403 });
        }
      }
      where.userId = userId;
    } else {
      where.userId = payload.id;
    }
  } else {
    // Regular user sees only their own
    where.userId = payload.id;
  }

  const workouts = await prisma.workout.findMany({
    where,
    include: {
      exercises: {
        orderBy: { order: "asc" },
        include: {
          sets: { orderBy: { order: "asc" } },
        },
      },
    },
    orderBy: { date: "desc" },
  });

  return Response.json({ workouts });
}

// POST /api/workouts — create a new workout
export async function POST(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  try {
    const body = await request.json();
    const { date, duration, notes, exercises } = body;

    if (!date || !duration || !exercises?.length) {
      return badRequest("Date, durée et au moins un exercice requis.");
    }

    const workout = await prisma.workout.create({
      data: {
        userId: payload.id,
        date,
        duration: parseInt(duration),
        notes: notes || "",
        exercises: {
          create: exercises.map((ex, i) => ({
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
        exercises: {
          include: { sets: true },
          orderBy: { order: "asc" },
        },
      },
    });

    return Response.json({ workout }, { status: 201 });
  } catch (error) {
    console.error("Create workout error:", error);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
