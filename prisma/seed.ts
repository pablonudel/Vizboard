import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const user1 = await prisma.user.upsert({
    where: {email: 'user1@email.com'},
    update: {},
    create: {
      name: 'Admin Vizboard',
      firstName: 'Admin',
      lastName: 'Vizboard',
      email: 'admin@email.com',
      password: 'admin1234',
    },
  })
  console.log({ user1 })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })