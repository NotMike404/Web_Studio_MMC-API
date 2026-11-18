// Importamos la librería Express para poder construir el servidor
const express = require('express');

// Creamos la instancia de nuestra aplicación web
const servidor = express();

// Definimos el número de puerto por donde entrarán las visitas
const puerto = 3000;

// Configuramos la ruta principal ("/") para responder con un mensaje en formato JSON
servidor.get('/', (req, res) => {
    const mensajeBienvenida = {
        estudio: 'Web Studio MMC',
        saludo: '¡Bienvenido al servidor oficial de Web Studio MMC!',
        estado: 'Activo y funcionando'
    };

    res.json(mensajeBienvenida);
});

// Encendemos el servidor y lo ponemos a escuchar peticiones en el puerto elegido
servidor.listen(puerto, () => {
    console.log(`Servidor Web Studio MMC encendido en http://localhost:${puerto}`);
});