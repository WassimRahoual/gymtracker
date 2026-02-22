import { PrismaClient } from "../src/generated/prisma/client.ts";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

const EXERCISE_LIBRARY = {
  Pectoraux: ["Développé couché", "Développé incliné", "Écarté haltères"],
  Dos: ["Tractions", "Rowing barre", "Soulevé de terre"],
  Épaules: ["Développé militaire", "Élévations latérales", "Face pull"],
  Biceps: ["Curl barre", "Curl haltères", "Curl marteau"],
  Triceps: ["Extensions poulie", "Barre au front", "Dips triceps"],
  Jambes: ["Squat", "Presse à cuisses", "Fentes"],
};

function findMuscleGroup(exerciseName) {
  for (const [group, exercises] of Object.entries(EXERCISE_LIBRARY)) {
    if (exercises.includes(exerciseName)) return group;
  }
  return "Autre";
}

function generateWorkouts(userId, count = 25) {
  const workouts = [];
  const allExercises = Object.values(EXERCISE_LIBRARY).flat();
  const now = new Date();

  for (let i = count; i >= 0; i -= Math.floor(Math.random() * 3) + 1) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const numEx = Math.floor(Math.random() * 3) + 2;
    const shuffled = [...allExercises].sort(() => Math.random() - 0.5).slice(0, numEx);

    const exercises = shuffled.map((name, order) => {
      const numSets = Math.floor(Math.random() * 2) + 3;
      const baseWeight = 30 + Math.floor(Math.random() * 50) + (count - i) * 0.4;
      const sets = Array.from({ length: numSets }, (_, si) => ({
        reps: Math.floor(Math.random() * 5) + 6,
        weight: Math.round(baseWeight + (Math.random() * 10 - 5)),
        order: si,
      }));
      return { name, muscleGroup: findMuscleGroup(name), order, sets };
    });

    workouts.push({
      userId,
      date: date.toISOString().split("T")[0],
      duration: Math.floor(Math.random() * 30) + 45,
      notes: i % 10 === 0 ? "Bonne séance, progression notable" : "",
      exercises,
    });
  }
  return workouts;
}

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.set.deleteMany();
  await prisma.exercise.deleteMany();
  await prisma.workout.deleteMany();
  await prisma.user.deleteMany();

  const hash = (pwd) => bcrypt.hashSync(pwd, 10);

  // Create users
  const admin = await prisma.user.create({
    data: { name: "Admin", email: "admin@gymtracker.fr", password: hash("admin123"), role: "ADMIN", avatar: "AD" },
  });

  const coach = await prisma.user.create({
    data: { name: "Coach Martin", email: "coach@gymtracker.fr", password: hash("coach123"), role: "COACH", avatar: "CM" },
  });

  const sophie = await prisma.user.create({
    data: { name: "Sophie Dupont", email: "sophie@email.fr", password: hash("user123"), role: "USER", avatar: "SD", coachId: coach.id },
  });

  const lucas = await prisma.user.create({
    data: { name: "Lucas Bernard", email: "lucas@email.fr", password: hash("user123"), role: "USER", avatar: "LB", coachId: coach.id },
  });

  const emma = await prisma.user.create({
    data: { name: "Emma Petit", email: "emma@email.fr", password: hash("user123"), role: "USER", avatar: "EP" },
  });

  console.log("✅ Users created");

  // Generate workouts for each user with workouts
  for (const user of [sophie, lucas, emma]) {
    const workoutsData = generateWorkouts(user.id, 40);
    for (const w of workoutsData) {
      await prisma.workout.create({
        data: {
          userId: w.userId,
          date: w.date,
          duration: w.duration,
          notes: w.notes,
          exercises: {
            create: w.exercises.map((ex) => ({
              name: ex.name,
              muscleGroup: ex.muscleGroup,
              order: ex.order,
              sets: {
                create: ex.sets.map((s) => ({
                  reps: s.reps,
                  weight: s.weight,
                  order: s.order,
                })),
              },
            })),
          },
        },
      });
    }
    console.log(`✅ Workouts created for ${user.name}`);
  }

  console.log("\n🎉 Seed complete!");
  console.log("\n📋 Demo accounts:");
  console.log("   Admin:  admin@gymtracker.fr / admin123");
  console.log("   Coach:  coach@gymtracker.fr / coach123");
  console.log("   User:   sophie@email.fr / user123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
