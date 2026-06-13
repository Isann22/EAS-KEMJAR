import 'dotenv/config'
import { beforeAll, afterAll, beforeEach } from 'vitest'
import prisma from '../lib/db.js'

// Clean up before each test to ensure isolation
beforeEach(async () => {
  await prisma.field.deleteMany()
  await prisma.user.deleteMany()
})

afterAll(async () => {
  await prisma.$disconnect()
})
