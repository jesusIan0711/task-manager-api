const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();

// Configuración CORS - Permitir todas las peticiones
app.use(cors());
app.options('*', cors());

app.use(express.json());

const authRoutes = require('./src/routes/auth.routes');
const taskRoutes = require('./src/routes/task.routes');

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Task Manager API funcionando 🚀' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
