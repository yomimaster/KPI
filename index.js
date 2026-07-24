const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io'); 
const fs = require('fs'); // Importado para validar la carpeta física

const app = express();
app.use(cors());

// 1. CARPETAS ESTÁTICAS DE ARCHIVOS REALES (El orden estricto evita el error MIME)
app.use('/images', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'www'))); // Sirve los chunks de JS/CSS de Ionic

// VALIDACIÓN: Si no existe la carpeta 'uploads', la crea automáticamente para evitar el error 500
const dir = './uploads';
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir);
}

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const dept = req.params.dept;
        cb(null, `${dept}.jpg`); 
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // Límite de 2MB
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) return cb(null, true);
        cb(new Error("solo se permiten imagenes (jpg/png)"));
    }
});

// Monitoreo de conexiones WebSocket (Útil para saber cuántas TVs están activas)
io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`);
    
    socket.on('disconnect', () => {
        console.log(`Cliente desconectado: ${socket.id}`);
    });
});

// RUTA PARA POSTEAR: cada departamento publica aquí desde Ionic
app.post('/upload/:dept', upload.single('kpi'), (req, res) => {
    const departamento = req.params.dept;
    console.log(`Imagen de ${departamento} actualizada.`);
    
    // EMITIR EVENTO EN TIEMPO REAL A TODOS LOS CONECTADOS
    io.emit('kpi_actualizado', { 
        dept: departamento, 
        url: `/images/${departamento}.jpg?t=${Date.now()}`
    });

    return res.json({ status: 'OK', message: 'Imagen actualizada y notificada' });
});

// COMODÍN SPA PARA ANGULAR/IONIC: Resuelve las rutas de navegación internas de la app
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, 'www', 'index.html'));
});

// Manejador global de errores (Multer y archivos corruptos)
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === `LIMIT_FILE_SIZE`) {
            return res.status(400).json({ status: `Error`, message: "La imagen es muy pesada (Maximo 2MB)" });
        }
    }
    if (err.message == "solo se permiten imagenes (jpg/png)") {
        return res.status(400).json({ status: `Error`, message: err.message });
    }
    res.status(500).json({ status: `Error`, message: `Error en el servidor` });
});

// ARRANCAR EL SERVIDOR COMPLETO
server.listen(3000, '0.0.0.0', () => {
    console.log('Servidor KPI con WebSockets corriendo en el puerto 3000');
});