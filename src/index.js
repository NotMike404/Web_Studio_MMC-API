require('dotenv/config');
const express = require('express');
const serviciosRutas = require('./routes/servicios.routes');

const servidor = express();
const puerto = 3000;

servidor.use(express.json());

servidor.get('/', (req, res) => {
    res.json({
        titulo: 'Web Studio MMC',
        saludo: '¡Bienvenido al servidor oficial de Web Studio MMC!',
        estado: 'Activo y modularizado',
        version: '0.1.0'
    });
});

// Todo lo que empiece con "/servicios" lo mandamos a servicios.routes.js
servidor.use('/servicios', serviciosRutas);

servidor.listen(puerto, () => {
    console.log(`Servidor de Web Studio MMC encendido en http://localhost:${puerto}`);
});