import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, forbidden } from "@/lib/auth";

// GET /api/coach/clients — get coach's clients with stats
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();
  if (payload.role !== "COACH" && payload.role !== "ADMIN") return forbidden();

  const coachId = payload.role === "ADMIN"
    ? new URL(request.url).searchParams.get("coachId") || payload.id
    : payload.id;

  const clients = await prisma.user.findMany({
    where: { coachId },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      createdAt: true,
      workouts: {
        select: {
          id: true,
          date: true,
          duration: true,
          exercises: {
            select: {
              name: true,
              muscleGroup: true,
              sets: { select: { reps: true, weight: true } },
            },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  // Compute stats per client
  const clientsWithStats = clients.map((client) => {
    const totalSessions = client.workouts.length;
    const totalVolume = client.workouts.reduce(
      (sum, w) => sum + w.exercises.reduce((s, e) => s + e.sets.reduce((ss, set) => ss + set.reps * set.weight, 0), 0),
      0
    );

    const now = new Date();
    const last7Days = client.workouts.filter(
      (w) => (now - new Date(w.date + "T00:00:00")) / 86400000 <= 7
    ).length;

    const lastWorkout = client.workouts[0]?.date || null;

    return {
      id: client.id,
      name: client.name,
      email: client.email,
      avatar: client.avatar,
      stats: { totalSessions, totalVolume, last7Days, lastWorkout },
      recentWorkouts: client.workouts.slice(0, 15),
    };
  });

  return Response.json({ clients: clientsWithStats });
}
