import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Database seeding will be implemented when models are added.
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
