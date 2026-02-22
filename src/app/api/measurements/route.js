import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

// GET /api/measurements — get user's body measurements
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const measurements = await prisma.bodyMeasurement.findMany({
    where: { userId: payload.id },
    orderBy: { date: "desc" },
  });

  return Response.json({ measurements });
}

// POST /api/measurements — create a new body measurement
export async function POST(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const body = await request.json();
  const { date, weight, bodyFat, chest, waist, hips, arms, thighs, notes } = body;

  if (!date) return badRequest("La date est obligatoire.");

  const hasValue = weight || bodyFat || chest || waist || hips || arms || thighs;
  if (!hasValue) return badRequest("Au moins une mesure est requise.");

  const measurement = await prisma.bodyMeasurement.create({
    data: {
      date,
      weight: weight ? parseFloat(weight) : null,
      bodyFat: bodyFat ? parseFloat(bodyFat) : null,
      chest: chest ? parseFloat(chest) : null,
      waist: waist ? parseFloat(waist) : null,
      hips: hips ? parseFloat(hips) : null,
      arms: arms ? parseFloat(arms) : null,
      thighs: thighs ? parseFloat(thighs) : null,
      notes: notes || "",
      userId: payload.id,
    },
  });

  return Response.json({ measurement }, { status: 201 });
}
