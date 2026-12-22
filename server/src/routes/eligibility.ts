import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { evaluateEligibility, type Program, type ProgramRegion, type ProgramType } from '@globalintern/shared';

const router = Router();
const prisma = new PrismaClient();

const eligibilitySchema = z.object({
    year: z.string().min(1),
    branch: z.string().min(1),
    cgpa: z.number().min(0).max(10),
    english: z.boolean(),
    region: z.string().min(1),
    researchExperience: z.boolean()
});

function toSharedProgram(row: Record<string, any>): Program {
    return {
        id: row.id,
        name: row.name,
        org: row.org ?? row.name,
        country: row.country,
        countryFlag: row.countryFlag ?? '🌍',
        type: (row.type as ProgramType) ?? 'Research',
        stipend: row.stipend,
        stipendMonthlyUsd: row.stipendMonthlyUsd ?? null,
        duration: row.duration ?? 'Verify on official site',
        minCgpa: row.minCgpa,
        minYear: row.minYear ?? Math.min(...(row.eligibleYears ?? ['3']).map(Number)),
        eligibleYears: row.eligibleYears ?? [],
        eligibleBranches: row.eligibleBranches ?? ['All'],
        region: (row.region as ProgramRegion) ?? 'Global',
        funded: Boolean(row.funded),
        englishRequired: Boolean(row.englishRequired ?? true),
        researchExperiencePreferred: Boolean(row.researchExperiencePreferred ?? false),
        deadline: row.deadline instanceof Date ? row.deadline.toISOString().slice(0, 10) : (row.deadline ?? null),
        rolling: Boolean(row.rolling ?? !row.deadline),
        deadlineNote: row.deadlineNote ?? undefined,
        description: row.description,
        checklist: row.checklist ?? [],
        officialUrl: row.officialUrl ?? '#',
        lat: row.lat ?? 0,
        lng: row.lng ?? 0,
        createdAt: row.createdAt
    };
}

router.post('/', async (req, res) => {
    try {
        const data = eligibilitySchema.parse(req.body);
        const rows = await prisma.program.findMany();
        const programs = rows.map(toSharedProgram);
        const result = evaluateEligibility(data, programs);
        res.json(result);
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: 'Invalid input data', details: error.errors });
        } else {
            console.error(error);
            res.status(500).json({ error: 'Failed to assess eligibility' });
        }
    }
});

export default router;
