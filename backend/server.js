require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const { getDb }   = require('./config/db');
const { initDb }  = require('./database/init');

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middlewares ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── /api/health ───────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  try {
    const db = getDb();

    const stats = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM TIPO_LABORATORIO)  AS tiposLab,
        (SELECT COUNT(*) FROM LABORATORIO)        AS laboratorios,
        (SELECT COUNT(*) FROM MATERIAL)           AS materiales,
        (SELECT COUNT(*) FROM ESTUDIANTE)         AS estudiantes,
        (SELECT COUNT(*) FROM DOCENTE)            AS docentes
    `).get();

    // Detalle de laboratorios por tipo
    const labsPorTipo = db.prepare(`
      SELECT tl.nombre AS tipo, COUNT(l.id) AS cantidad
      FROM TIPO_LABORATORIO tl
      LEFT JOIN LABORATORIO l ON l.idTipoLaboratorio = tl.id
      GROUP BY tl.id, tl.nombre
      ORDER BY tl.nombre
    `).all();

    return res.status(200).json({
      status   : 'OK',
      sistema  : 'Sistema Gestor de Laboratorios — EMI',
      motor    : 'SQLite (better-sqlite3)',
      resumen  : stats,
      laboratoriosPorTipo: labsPorTipo,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      status : 'ERROR',
      mensaje: 'Error al consultar la base de datos',
      detalle: err.message,
    });
  }
});

// ── Rutas de negocio (Fase 2+) ────────────────────────────────────────────────
// app.use('/api/auth',        require('./routes/auth'));
// app.use('/api/laboratorios',require('./routes/laboratorios'));
// app.use('/api/inventario',  require('./routes/inventario'));
// app.use('/api/reservas',    require('./routes/reservas'));
// app.use('/api/solicitudes', require('./routes/solicitudes'));

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ mensaje: `Ruta ${req.originalUrl} no encontrada` });
});

// ── Error global ──────────────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('💥', err.stack);
  res.status(500).json({ mensaje: 'Error interno del servidor', detalle: err.message });
});

// ── Arranque ──────────────────────────────────────────────────────────────────
try {
  initDb();   // Crea tablas + seed si no existen (idempotente por CREATE IF NOT EXISTS)
  app.listen(PORT, () => {
    console.log(`EMI API corriendo → http://localhost:${PORT}`);
    console.log(`Health check     → http://localhost:${PORT}/api/health`);
  });
} catch (err) {
  console.error('❌ No se pudo iniciar:', err.message);
  process.exit(1);
}
