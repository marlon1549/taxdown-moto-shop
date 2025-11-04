import express from 'express';
import customerRoutes from './customer/infrastructure/api/customer.routes';
import healthRoutes from './shared/health.routes';
import authRoutes from './auth/auth.routes';
import userRoutes from '../src/user/infraestructure/api/UserRoutes';

const app = express();

app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/health', healthRoutes);

app.get('/', (req, res) => {
    res.send('API de Gestión de Clientes de Moto Shop');
});

export default app;