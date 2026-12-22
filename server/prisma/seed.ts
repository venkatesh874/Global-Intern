import { PrismaClient } from '@prisma/client';
import { PROGRAMS } from '@globalintern/shared';

const prisma = new PrismaClient();

async function main() {
    for (const p of PROGRAMS) {
        const data = {
            name: p.name,
            org: p.org,
            country: p.country,
            countryFlag: p.countryFlag,
            type: p.type,
            stipend: p.stipend,
            stipendMonthlyUsd: p.stipendMonthlyUsd,
            duration: p.duration,
            minCgpa: p.minCgpa,
            minYear: p.minYear,
            eligibleYears: p.eligibleYears,
            eligibleBranches: p.eligibleBranches,
            region: p.region,
            funded: p.funded,
            englishRequired: p.englishRequired,
            researchExperiencePreferred: p.researchExperiencePreferred,
            deadline: p.deadline ? new Date(p.deadline) : null,
            rolling: p.rolling,
            deadlineNote: p.deadlineNote ?? null,
            description: p.description,
            checklist: p.checklist,
            officialUrl: p.officialUrl,
            lat: p.lat,
            lng: p.lng
        };

        await prisma.program.upsert({
            where: { id: p.id },
            update: data,
            create: { id: p.id, ...data }
        });
    }
    console.log(`Seed completed successfully (${PROGRAMS.length} programs upserted).`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
