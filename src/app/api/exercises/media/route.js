import { authenticateRequest, unauthorized, badRequest } from "@/lib/auth";

const EXERCISEDB_BASE = "https://exercisedb-api.vercel.app/api/v1";

// ─── French → English exercise name mapping ──────────────────
const EXERCISE_EN_MAP = {
  // Pectoraux
  "Développé couché": "barbell bench press",
  "Développé incliné": "barbell incline bench press",
  "Écarté haltères": "dumbbell fly",
  "Pompes": "push up",
  "Dips": "chest dip",
  "Pullover": "dumbbell pullover",
  // Dos
  "Tractions": "pull up",
  "Rowing barre": "barbell bent over row",
  "Rowing haltère": "dumbbell bent over row",
  "Tirage vertical": "lat pulldown",
  "Tirage horizontal": "seated row",
  "Soulevé de terre": "barbell deadlift",
  // Épaules
  "Développé militaire": "barbell overhead press",
  "Élévations latérales": "dumbbell lateral raise",
  "Élévations frontales": "dumbbell front raise",
  "Oiseau": "dumbbell reverse fly",
  "Face pull": "face pull",
  "Shrug": "dumbbell shrug",
  // Biceps
  "Curl barre": "barbell curl",
  "Curl haltères": "dumbbell curl",
  "Curl marteau": "dumbbell hammer curl",
  "Curl concentré": "concentration curl",
  "Curl pupitre": "preacher curl",
  "Curl barre EZ": "ez barbell curl",
  // Triceps
  "Extensions poulie": "pushdown",
  "Barre au front": "skull crusher",
  "Dips triceps": "triceps dip",
  "Kickback": "dumbbell kickback",
  "Extension overhead": "overhead tricep extension",
  // Jambes
  "Squat": "barbell squat",
  "Presse à cuisses": "leg press",
  "Fentes": "dumbbell lunge",
  "Leg extension": "leg extension",
  "Leg curl": "leg curl",
  "Hack squat": "hack squat machine",
  // Abdominaux
  "Crunch": "crunch",
  "Relevé de jambes": "hanging leg raise",
  "Planche": "front plank",
  "Russian twist": "russian twist",
  "Ab wheel": "ab wheel rollout",
  "Crunch câble": "cable crunch",
  // Mollets
  "Mollets debout": "standing calf raise",
  "Mollets assis": "seated calf raise",
  "Mollets presse": "calf press leg press",
  // Avant-bras
  "Curl poignet": "wrist curl",
  "Reverse curl": "reverse curl",
  "Farmer walk": "farmer walk",
  // Fessiers
  "Hip thrust": "barbell hip thrust",
  "Fentes bulgares": "bulgarian split squat",
  "Abduction hanche": "hip abduction",
  "Kickback câble": "cable kickback glute",
};

// ─── In-memory cache (persists across requests in dev/production) ─
const mediaCache = new Map();

// GET /api/exercises/media?name=FrenchExerciseName
// GET /api/exercises/media?names=Name1,Name2,Name3  (batch mode)
export async function GET(request) {
  const payload = await authenticateRequest(request);
  if (!payload) return unauthorized();

  const { searchParams } = new URL(request.url);

  // Batch mode: fetch exercises sequentially with delay to respect rate limits
  const namesParam = searchParams.get("names");
  if (namesParam) {
    const names = namesParam.split(",").map((n) => decodeURIComponent(n.trim()));
    const results = {};

    for (const frName of names) {
      const wasCached = mediaCache.has(frName);
      results[frName] = await fetchExerciseMedia(frName);
      // Small delay between uncached requests to avoid 429
      if (!wasCached) {
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    return Response.json({ results });
  }

  // Single mode
  const name = searchParams.get("name");
  if (!name) return badRequest("Nom d'exercice requis.");

  const media = await fetchExerciseMedia(name);
  return Response.json({ media });
}

async function fetchExerciseMedia(frenchName) {
  // Check cache first
  if (mediaCache.has(frenchName)) {
    return mediaCache.get(frenchName);
  }

  const enName = EXERCISE_EN_MAP[frenchName] || frenchName;

  try {
    const res = await fetch(
      `${EXERCISEDB_BASE}/exercises/search?q=${encodeURIComponent(enName)}&limit=3`,
      { next: { revalidate: 86400 } } // Next.js cache: 24 hours
    );

    if (!res.ok) {
      console.error(`ExerciseDB API error: ${res.status}`);
      return null;
    }

    const data = await res.json();
    const exercise = data.data?.[0];

    if (!exercise) {
      mediaCache.set(frenchName, null);
      return null;
    }

    const media = {
      gifUrl: exercise.gifUrl,
      exerciseId: exercise.exerciseId,
      enName: exercise.name,
      instructions: exercise.instructions || [],
      targetMuscles: exercise.targetMuscles || [],
      secondaryMuscles: exercise.secondaryMuscles || [],
    };

    mediaCache.set(frenchName, media);
    return media;
  } catch (e) {
    console.error("ExerciseDB fetch error:", e.message);
    return null;
  }
}
