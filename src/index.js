// 1. Cargamos las variables secretas del archivo .env (como DATABASE_URL)
require('dotenv/config');

const express = require('express');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('./generated/prisma/client.ts');

// 2. Creamos la conexión de Prisma 7 con PostgreSQL usando el adaptador
const adaptador = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter: adaptador });

const servidor = express();
const puerto = 3000;

// Le enseñamos a Express a leer JSON (lo usaremos pronto en rutas POST)
servidor.use(express.json());

// Ruta raíz ("/")
servidor.get('/', (req, res) => {
    res.json({
        estudio: 'Web Studio MMC',
        saludo: '¡Bienvenido al servidor oficial de Web Studio MMC!',
        estado: 'Activo y conectado a PostgreSQL'
    });
});

// Ruta para obtener todos los paquetes/servicios de Web Studio MMC
servidor.get('/servicios', async (req, res) => {
    try {
        // Equivale en SQL a: SELECT * FROM servicios;
        const listaServicios = await prisma.servicio.findMany();
        res.json(listaServicios);
    } catch (error) {
        console.error('Error al consultar servicios:', error);
        res.status(500).json({
            error: 'No se pudieron obtener los servicios de la base de datos'
        });
    }
});

servidor.post('/servicios', async (req, res) => {
    try {
        // 1. Saca nombre, tipo, descripcion, precio, esDesde, mostrarPrecio y diasEntrega de req.body
        const { nombre, tipo, descripcion, precio, esDesde, mostrarPrecio, diasEntrega } = req.body;

        // 2. Valida con un if que nombre, tipo y descripcion NO vengan vacíos.
        if (!nombre || !tipo || !descripcion) {
            return res.status(400).json({ error: 'Los campos nombre, tipo y descripcion son obligatorios' });
        }

        // 3. Guarda el servicio en Postgres con await prisma.servicio.create({ data: { ... } })
        const nuevoServicio = await prisma.servicio.create({
            data: {
                nombre,
                tipo,
                descripcion,
                precio,
                esDesde,
                mostrarPrecio,
                diasEntrega
            }
        });

        // 4. Responde con status 201 y el nuevo servicio guardado en JSON
        res.status(201).json({ nuevoServicio });
    } catch (error) {
        console.error('Error al crear servicio:', error);
        res.status(500).json({
            error: 'No se pudo crear el servicio'
        });
    }
});

servidor.listen(puerto, () => {
    console.log(`Servidor de Web Studio MMC encendido en http://localhost:${puerto}`);
});

