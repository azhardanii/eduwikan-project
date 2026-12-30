import { verificationPage } from './verification.js';
import { randomInt } from 'node:crypto';
import { z } from 'zod';
import { db, check, id } from './common.js';

const text = z.string().trim().min(1).max(2000);
export const quizSchema = z.object({
  type: z.literal('quiz'),
  subject: z.string().trim().max(80).default(''),
  minutes: z.number().int().min(0).max(240),
  count: z.number().int().min(0).max(200),
  questions: z
    .array(
      z.object({
        s: text,
        o: z.array(text).length(4),
        correct: z.number().int().min(0).max(3),
        e: z.string().max(3000).default(''),
        diagram: z.number().int().min(0).max(29).optional(),
      }),
    )
    .min(1)
    .max(200),
});
function shuffle(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
async function accessible(userId, key) {
  const quiz = await db.material.findFirst({
    where: {
      id: key,
      type: 'quiz',
      products: { some: { product: { grants: { some: { userId, revokedAt: null } } } } },
    },
  });
  check(quiz);
  return quiz;
}
export async function startQuiz(req, res) {
  const materialId = id.parse(req.params.key),
    userId = req.user.id;
  const { title, content } = await accessible(userId, materialId);
  const name = z.string().trim().min(1).max(80).parse(req.body.name).replace(/\s+/g, ' ');
  const questions = shuffle(content.questions)
    .slice(0, content.count || undefined)
    .map((q) => {
      const order = shuffle([0, 1, 2, 3]);
      return { ...q, o: order.map((i) => q.o[i]), correct: order.indexOf(q.correct) };
    });
  const expiresAt = content.minutes ? new Date(Date.now() + content.minutes * 60000) : null;
  // A new start supersedes unfinished attempts for this member and quiz.
  await db.quizAttempt.deleteMany({ where: { userId, materialId, completedAt: null } });
  const attempt = await db.quizAttempt.create({
    data: {
      userId,
      materialId,
      title,
      name,
      questions,
      subject: content.subject || title,
      total: questions.length,
      expiresAt,
    },
  });
  res.json({
    id: attempt.id,
    expiresAt,
    questions: questions.map(({ s, o, diagram }) => ({ s, o, diagram })),
  });
}
const fields = {
  id: true,
  number: true,
  title: true,
  name: true,
  subject: true,
  total: true,
  correct: true,
  score: true,
  completedAt: true,
};
function certificate(a) {
  const date = new Date(a.completedAt.valueOf() + 7 * 3600000);
  const month = 'I II III IV V VI VII VIII IX X XI XII'.split(' ')[date.getUTCMonth()];
  const code =
    a.subject
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 12) || 'KUIS';
  return {
    id: a.id,
    title: a.title,
    subject: a.subject,
    total: a.total,
    correct: a.correct,
    nama: a.name,
    skor: a.score,
    no: `EDT/${code}/${month}/${date.getUTCFullYear()}/${String(a.number).padStart(4, '0')}`,
    tgl: a.completedAt.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long' }),
    pred: a.score >= 90 ? 'Sangat Baik' : a.score >= 80 ? 'Baik' : a.score >= 70 ? 'Cukup' : 'Perlu Latihan',
  };
}
export async function finishQuiz(req, res) {
  const where = { id: z.uuid().parse(req.params.key), userId: req.user.id };
  const attempt = await db.quizAttempt.findUnique({ where });
  check(attempt);
  if (attempt.completedAt) return res.json({ certificate: certificate(attempt) });
  await accessible(req.user.id, attempt.materialId);
  check(
    !attempt.expiresAt || Date.now() <= attempt.expiresAt.getTime() + 15000,
    409,
    'Waktu habis. Silakan mulai lagi.',
  );
  const answers = z
    .array(z.number().int().min(0).max(3).nullable())
    .length(attempt.total)
    .parse(req.body.answers);
  const correct = attempt.questions.filter((q, i) => q.correct === answers[i]).length;
  const score = Math.round((correct * 100) / attempt.total);
  const updated = await db.quizAttempt.updateMany({
    where: { ...where, completedAt: null },
    data: { correct, score, completedAt: new Date(), questions: [] },
  });
  const result = await db.quizAttempt.findUniqueOrThrow({ where, select: fields });
  res.json({
    certificate: certificate(result),
    review: updated.count
      ? attempt.questions.map(({ s, o, e, correct }, i) => ({
          s,
          e,
          answer: o[correct],
          chosen: o[answers[i]],
        }))
      : [],
  });
}
export async function certificates(req, res) {
  const rows = await db.quizAttempt.findMany({
    where: { userId: req.user.id, completedAt: { not: null } },
    orderBy: { completedAt: 'desc' },
    select: fields,
  });
  res.json(rows.map(certificate));
}
export async function verify(req, res) {
  const key = z.uuid().safeParse(req.params.key);
  if (!key.success) return verificationPage(res, 404);
  try {
    const row = await db.quizAttempt.findUnique({
      where: { id: key.data, completedAt: { not: null } },
      select: fields,
    });
    if (!row) return verificationPage(res, 404);
    return verificationPage(res, 200, certificate(row));
  } catch (error) {
    console.error('Certificate verification failed', error.code || error.name);
    return verificationPage(res, 503);
  }
}
