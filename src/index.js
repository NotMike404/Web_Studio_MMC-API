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
        const listaServicios = await prisma.servicio.findMany({
    where: { activo: true }
});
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

// Ruta para editar parcialmente un servicio por su ID (ej: PATCH /servicios/2)
servidor.patch('/servicios/:id', async (req, res) => {
    try {
        // 1. Convertimos el :id de la URL (texto) a número
        const idNumero = Number(req.params.id);

        if (isNaN(idNumero)) {
            return res.status(400).json({ error: 'El ID debe ser un número válido' });
        }

        // 2. Extraemos solo los campos que el usuario quiera cambiar (usamos || {} por si manda el body vacío)
        const { nombre, tipo, descripcion, precio, esDesde, mostrarPrecio, diasEntrega, activo } = req.body || {};

        // 3. Actualizamos en Postgres (SQL equivalente: UPDATE servicios SET ... WHERE id = ...)
        const servicioActualizado = await prisma.servicio.update({
            where: { id: idNumero },
            data: {
                nombre,
                tipo,
                descripcion,
                precio,
                esDesde,
                mostrarPrecio,
                diasEntrega,
                activo
            }
        });

        res.json(servicioActualizado);
    } catch (error) {
        // P2025 = Prisma avisa que no encontró ningún registro con ese ID
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Servicio no encontrado' });
        }
        console.error('Error al actualizar servicio:', error);
        res.status(500).json({ error: 'No se pudo actualizar el servicio' });
    }
});

// Ruta para desactivar (Soft Delete) un servicio por su ID (ej: DELETE /servicios/2)
servidor.delete('/servicios/:id', async (req, res) => {
    try {
        // 1. Lee req.params.id, conviértelo a número y valida con isNaN() -> si falla, status 400.
        const idNumero = Number (req.params.id);

        if (isNaN(idNumero)) {
            return res.status(400).json({ error: 'El ID debe ser un número válido' });
        }

        // 2. Haz un Soft Delete usando await prisma.servicio.update({ ... })
        const servicioDesactivado = await prisma.servicio.update({
            where: { id: idNumero },
            data: { activo: false }
        });

        // 3. Responde con res.json({ mensaje: 'Servicio desactivado', servicio: ... })
        res.json({ mensaje: 'Servicio desactivado', servicio: servicioDesactivado });
    } catch (error) {

        // 4. Si error.code === 'P2025', responde con status 404 ('Servicio no encontrado').
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Servicio no encontrado' });
        }

        console.error('Error al desactivar servicio:', error);
        res.status(500).json({ error: 'No se pudo desactivar el servicio' });
    }
});

servidor.listen(puerto, () => {
    console.log(`Servidor de Web Studio MMC encendido en http://localhost:${puerto}`);
});

