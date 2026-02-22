import { prisma } from "@/lib/prisma";
import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

// PUT /api/measurements/:id — update a body measurement
export async function PUT(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;

  const existing = await prisma.bodyMeasurement.findUnique({ where: { id } });
  if (!existing || existing.userId !== payload.id) {
    return Response.json({ error: "Mesure introuvable." }, { status: 404 });
  }

  const body = await request.json();
  const { date, weight, bodyFat, chest, waist, hips, arms, thighs, notes } = body;

  const measurement = await prisma.bodyMeasurement.update({
    where: { id },
    data: {
      ...(date && { date }),
      weight: weight !== undefined ? (weight ? parseFloat(weight) : null) : existing.weight,
      bodyFat: bodyFat !== undefined ? (bodyFat ? parseFloat(bodyFat) : null) : existing.bodyFat,
      chest: chest !== undefined ? (chest ? parseFloat(chest) : null) : existing.chest,
      waist: waist !== undefined ? (waist ? parseFloat(waist) : null) : existing.waist,
      hips: hips !== undefined ? (hips ? parseFloat(hips) : null) : existing.hips,
      arms: arms !== undefined ? (arms ? parseFloat(arms) : null) : existing.arms,
      thighs: thighs !== undefined ? (thighs ? parseFloat(thighs) : null) : existing.thighs,
      ...(notes !== undefined && { notes: notes || "" }),
    },
  });

  return Response.json({ measurement });
}

// DELETE /api/measurements/:id — delete a body measurement
export async function DELETE(request, { params }) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { id } = await params;

  const existing = await prisma.bodyMeasurement.findUnique({ where: { id } });
  if (!existing || existing.userId !== payload.id) {
    return Response.json({ error: "Mesure introuvable." }, { status: 404 });
  }

  await prisma.bodyMeasurement.delete({ where: { id } });

  return Response.json({ success: true });
}
