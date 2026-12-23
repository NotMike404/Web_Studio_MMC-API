require('dotenv/config');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('../generated/prisma/client.ts');

const adaptador = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter: adaptador });

// Exportamos "prisma" para usarlo en cualquier archivo de rutas
module.exports = prisma;