import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

// GET /api/workouts/last-performance?exercise=ExerciseName
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { searchParams } = new URL(request.url);
  const exerciseName = searchParams.get("exercise");

  if (!exerciseName) return badRequest("Nom d'exercice requis.");

  const workout = await prisma.workout.findFirst({
    where: {
      userId: payload.id,
      exercises: { some: { name: exerciseName } },
    },
    orderBy: { date: "desc" },
    include: {
      exercises: {
        where: { name: exerciseName },
        include: { sets: { orderBy: { order: "asc" } } },
      },
    },
  });

  if (!workout) {
    return Response.json({ lastPerformance: null });
  }

  const exercise = workout.exercises[0];
  const sets = exercise.sets.map((s) => ({ reps: s.reps, weight: s.weight }));

  return Response.json({
    lastPerformance: {
      date: workout.date,
      sets,
      volume: sets.reduce((sum, s) => sum + s.reps * s.weight, 0),
      maxWeight: Math.max(...sets.map((s) => s.weight)),
    },
  });
}
