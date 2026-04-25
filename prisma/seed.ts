// NOTE:
// Before running this seed script,
// upload at least 5–10 videos using /api/upload
// and paste their Cloudinary URLs below.
// Each entry MUST describe its own single real dish / restaurant / location —
// do NOT reuse the same videoUrl with different metadata (the DB enforces
// @unique(videoUrl) too).
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcrypt";
import { env } from "process";

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = "Password123!";

const cloudName = env.CLOUDINARY_CLOUD_NAME;

interface VideoSeed {
  title: string;
  videoUrl: string;
  thumbnail?: string;
  dishName: string;
  restaurantName: string;
  location: string;
}

/**
 * Curated 1:1 dataset — one videoUrl = one dish = one restaurant = one location.
 * Replace the `public_id`s below with the IDs returned from /api/upload for
 * each specific clip, and make sure the metadata actually matches the video's
 * content before running seed.
 */
const videoSeeds: VideoSeed[] = [
  {
    title: "Pav Bhaji",
    videoUrl: `https://res.cloudinary.com/${cloudName}/video/upload/foodreels/videos/nyd9amehs2zgw3rmrq2w.mp4`,
    thumbnail: "https://picsum.photos/seed/pizza-margherita/540/960",
    dishName: "Pav Bhaji",
    restaurantName: "Sardar Pav Bhaji",
    location: "Mumbai",
  },
  {
    title: "Hyedrabadi Biryani",
    videoUrl: `https://res.cloudinary.com/${cloudName}/video/upload/foodreels/videos/ynlryq21qnjrxvkfuhlv.mp4`,
    thumbnail: "https://picsum.photos/seed/burger-smash/540/960",
    dishName: "Hyedrabadi Biryani",
    restaurantName: "Paradise Biryani",
    location: "Delhi",
  },
  {
    title: "Omlette and Puri Aaloo",
    videoUrl: `https://res.cloudinary.com/${cloudName}/video/upload/foodreels/videos/qjwbavddixfafdxyjyki.mp4`,
    thumbnail: "https://picsum.photos/seed/ramen-tonkotsu/540/960",
    dishName: "Omlette and Puri Aaloo",
    restaurantName: "Bhaiyaji Dhaba",
    location: "Delhi",
  },
  {
    title: "South Indian Curry",
    videoUrl: `https://res.cloudinary.com/${cloudName}/video/upload/foodreels/videos/tpzrtfvic6xsvd2wy99t.mp4`,
    thumbnail: "https://picsum.photos/seed/dosa-masala/540/960",
    dishName: "South Indian Curry",
    restaurantName: "Udupi Utsav",
    location: "Bangalore",
  },
];

const isValidHttpsUrl = (url: string): boolean => {
  if (!url || typeof url !== "string") return false;
  if (url.includes("undefined") || url.includes("<cloud_name>")) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:";
  } catch {
    return false;
  }
};

const assertVideoSeeds = (seeds: VideoSeed[]) => {
  if (!cloudName) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME is not set. Add it to .env before running seed.",
    );
  }
  if (seeds.length === 0) {
    throw new Error(
      "videoSeeds is empty. Add curated entries before running seed.",
    );
  }

  const seenUrls = new Set<string>();
  seeds.forEach((s, i) => {
    if (!isValidHttpsUrl(s.videoUrl)) {
      throw new Error(
        `videoSeeds[${i}].videoUrl is invalid: "${s.videoUrl}". Must be a real https:// Cloudinary URL.`,
      );
    }
    if (seenUrls.has(s.videoUrl)) {
      throw new Error(
        `videoSeeds[${i}].videoUrl is duplicated: "${s.videoUrl}". Each video must be unique (1 video = 1 dish = 1 restaurant = 1 location).`,
      );
    }
    seenUrls.add(s.videoUrl);

    const check = (field: keyof VideoSeed, min: number) => {
      const value = String(s[field] ?? "").trim();
      if (value.length < min) {
        throw new Error(
          `videoSeeds[${i}].${field} must be at least ${min} characters (got "${value}")`,
        );
      }
    };
    check("title", 3);
    check("dishName", 2);
    check("restaurantName", 2);
    check("location", 2);
  });
};

async function main() {
  assertVideoSeeds(videoSeeds);

  console.log("Cleaning existing data...");
  await prisma.watchHistory.deleteMany();
  await prisma.like.deleteMany();
  await prisma.saved.deleteMany();
  await prisma.video.deleteMany();
  await prisma.user.deleteMany();

  console.log("Seeding users...");
  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  const userData: Prisma.UserCreateManyInput[] = Array.from(
    { length: 10 },
    (_, i) => ({
      email: `user${i + 1}@foodreels.dev`,
      password: hashedPassword,
    }),
  );
  await prisma.user.createMany({ data: userData });
  const users = await prisma.user.findMany({ orderBy: { email: "asc" } });
  console.log(`  → ${users.length} users`);

  console.log("Seeding videos (curated, 1:1 metadata)...");
  const videoRows: Prisma.VideoCreateManyInput[] = videoSeeds.map((s, i) => ({
    title: s.title,
    videoUrl: s.videoUrl,
    thumbnail: s.thumbnail ?? null,
    dishName: s.dishName,
    restaurantName: s.restaurantName,
    location: s.location,
    createdById: users[i % users.length].id,
  }));
  await prisma.video.createMany({ data: videoRows });
  const videos = await prisma.video.findMany({ orderBy: { createdAt: "asc" } });
  console.log(`  → ${videos.length} videos`);

  console.log("Seeding demo interactions for realistic /feed...");
  // Demo user likes the first 2 videos so /feed has preference signal.
  const demoUser = users[0];
  const demoLikes = videos.slice(0, Math.min(2, videos.length));
  for (const v of demoLikes) {
    await prisma.like.create({ data: { userId: demoUser.id, videoId: v.id } });
  }
  if (videos.length >= 3) {
    const saved = videos[2];
    await prisma.saved.create({
      data: { userId: demoUser.id, videoId: saved.id },
    });
    await prisma.watchHistory.create({
      data: { userId: demoUser.id, videoId: saved.id, watchTime: 17 },
    });
  }
  // Sprinkle trending likes from other users so fallback ordering has signal.
  for (let i = 1; i < users.length && videos.length > 0; i++) {
    const u = users[i];
    const likedVideo = videos[i % videos.length];
    try {
      await prisma.like.create({
        data: { userId: u.id, videoId: likedVideo.id },
      });
    } catch {
      // ignore unique clashes (user already liked this video above)
    }
  }

  console.log("Seed complete ✓");
  console.log(
    `Demo login → email: ${demoUser.email}, password: ${DEFAULT_PASSWORD}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
