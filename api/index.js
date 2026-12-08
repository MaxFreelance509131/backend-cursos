const express = require('express');

const app = express();

app.use(express.json());

// CORS simple: permite probar la API desde un navegador o un front web.
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

// Datos de prueba en memoria. Al ser una función serverless, este array se
// reinicia cuando Vercel arranca una instancia nueva (cold start).
let cursos = [
    {
        codigo: 1,
        nombre: 'Kotlin desde Cero',
        categoria: 'Programación',
        precio: 49.9,
        descripcion: 'Aprende Kotlin y Jetpack Compose construyendo aplicaciones Android reales.',
        instructor: 'Juan Pérez',
        duracionHoras: 24,
        imagenUrl: null
    },
    {
        codigo: 2,
        nombre: 'Inteligencia Artificial Aplicada',
        categoria: 'Inteligencia Artificial',
        precio: 79.9,
        descripcion: 'Fundamentos de machine learning y su integración en aplicaciones móviles.',
        instructor: 'María Gómez',
        duracionHoras: 30,
        imagenUrl: null
    },
    {
        codigo: 3,
        nombre: 'Diseño de Interfaces con Figma',
        categoria: 'Diseño',
        precio: 39.9,
        descripcion: 'Diseña prototipos y sistemas de diseño listos para desarrollo.',
        instructor: 'Carlos Ruiz',
        duracionHoras: 18,
        imagenUrl: null
    }
];

// Código que se asignará al siguiente curso que llegue sin código válido.
let siguienteCodigo = 4;

const CAMPOS_OBLIGATORIOS = [
    'nombre',
    'categoria',
    'precio',
    'descripcion',
    'instructor',
    'duracionHoras'
];

app.get('/', (req, res) => {
    res.status(200).json({
        estado: 'ok',
        endpoints: ['GET /cursos/lista', 'POST /cursos/registrar']
    });
});

app.get('/cursos/lista', (req, res) => {
    res.status(200).json(cursos);
});

app.post('/cursos/registrar', (req, res) => {
    const body = req.body || {};

    const faltantes = CAMPOS_OBLIGATORIOS.filter(
        (campo) => body[campo] === undefined || body[campo] === null || body[campo] === ''
    );

    if (faltantes.length > 0) {
        return res.status(400).json({
            error: `Faltan campos obligatorios: ${faltantes.join(', ')}`
        });
    }

    const precio = Number(body.precio);
    const duracionHoras = Number(body.duracionHoras);

    if (!Number.isFinite(precio) || precio < 0) {
        return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0' });
    }

    if (!Number.isInteger(duracionHoras) || duracionHoras < 0) {
        return res.status(400).json({
            error: 'La duración en horas debe ser un número entero mayor o igual a 0'
        });
    }

    const codigoSolicitado = Number(body.codigo);
    const codigo =
        Number.isInteger(codigoSolicitado) && codigoSolicitado > 0
            ? codigoSolicitado
            : siguienteCodigo;

    if (cursos.some((curso) => curso.codigo === codigo)) {
        return res.status(409).json({ error: `Ya existe un curso con el código ${codigo}` });
    }

    const curso = {
        codigo,
        nombre: String(body.nombre),
        categoria: String(body.categoria),
        precio,
        descripcion: String(body.descripcion),
        instructor: String(body.instructor),
        duracionHoras,
        imagenUrl: body.imagenUrl ? String(body.imagenUrl) : null
    };

    cursos.push(curso);

    if (codigo >= siguienteCodigo) {
        siguienteCodigo = codigo + 1;
    }

    res.status(201).json(curso);
});

// 404 en JSON para cualquier ruta no definida.
app.use((req, res) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// Vercel usa la app exportada como handler; no se llama a app.listen().
module.exports = app;
