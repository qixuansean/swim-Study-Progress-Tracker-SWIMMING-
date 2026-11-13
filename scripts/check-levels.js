const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
p.level
  .findMany({ select: { id: true, order: true, animalName: true, imageUrl: true } })
  .then((r) => {
    console.log(JSON.stringify(r));
    return p.$disconnect();
  });
