import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
    try {
        const { region, country } = req.query;

        const filter: Record<string, string> = {};
        if (region && region !== 'Any') filter.region = String(region);
        if (country && country !== 'Any') filter.country = String(country);

        const rows = await prisma.program.findMany({
            where: filter,
            orderBy: { deadline: 'asc' }
        });

        const programs = rows.map((row: Record<string, any>) => ({
            ...row,
            deadline: row.deadline instanceof Date ? row.deadline.toISOString().slice(0, 10) : row.deadline
        }));

        res.json(programs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch programs' });
    }
});

export default router;
