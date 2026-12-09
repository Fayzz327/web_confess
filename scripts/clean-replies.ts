// Bersihkan balasan dummy hasil verifikasi browser
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const deleted = await db.reply.deleteMany({});
  console.log(`balasan tes terhapus: ${deleted.count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
