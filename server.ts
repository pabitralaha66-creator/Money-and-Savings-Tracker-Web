import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface CoachRequestPayload {
  goalName: string;
  goalTarget: number;
  goalTargetDate: string;
  currentBalance: number;
  totalReceived: number;
  totalSpent: number;
  monthlyBudget: number;
  monthlySpent: number;
  noSpendStreak: number;
  daysRemaining: number | null;
  dailySaveNeeded: number | null;
  thisWeekSpent: number;
  thisWeekReceived: number;
  categoryBreakdown: Array<{category: string; amount: number; sharePercent: number}>;
  recentTransactions: Array<{
    date: string;
    type: 'in' | 'out';
    category: string;
    amount: number;
    note?: string;
  }>;
  userQuestion?: string;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '1mb'}));

  app.post('/api/coach', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in environment secrets. Add GEMINI_API_KEY in Settings > Secrets to enable the AI Money Coach.',
      });
      return;
    }

    const body = req.body as CoachRequestPayload | undefined;
    if (!body || typeof body.totalReceived !== 'number' || typeof body.totalSpent !== 'number') {
      res.status(400).json({error: 'Invalid financial summary payload provided.'});
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const promptContext = {
        studentGoal: {
          name: body.goalName,
          targetAmountINR: body.goalTarget,
          targetDate: body.goalTargetDate,
          daysRemaining: body.daysRemaining,
          dailySaveNeededINR: body.dailySaveNeeded,
        },
        totalsINR: {
          currentBalance: body.currentBalance,
          totalReceived: body.totalReceived,
          totalSpent: body.totalSpent,
          monthlyBudget: body.monthlyBudget,
          monthlySpent: body.monthlySpent,
          thisWeekSpent: body.thisWeekSpent,
          thisWeekReceived: body.thisWeekReceived,
        },
        habits: {
          noSpendStreakDays: body.noSpendStreak,
        },
        spendingByCategory: body.categoryBreakdown,
        recentTransactions: body.recentTransactions.slice(0, 12),
        specificQuestion: body.userQuestion?.trim() || null,
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze this student's real pocket money and expense data and provide practical, encouraging, numbers-backed next steps in Indian Rupees (₹).\n\nStudent Data:\n${JSON.stringify(promptContext, null, 2)}`,
        config: {
          systemInstruction:
            'You are Moneywise Coach, a practical financial mentor for school and college students in India. Base every tip strictly on the numbers provided in the student data. Use ₹ for amounts. Keep recommendations realistic for student pocket money (like packed tiffins, cutting impulse snack runs, setting weekly caps, and protecting no-spend streaks). Never invent numbers that contradict the provided data. Return concise JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'A crisp 1-sentence summary of their current money position toward their goal.',
              },
              practicalSteps: {
                type: Type.ARRAY,
                description: 'Exactly 3 concrete, actionable next steps referencing their actual categories, budget, or daily savings needed.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: {type: Type.STRING},
                    detail: {type: Type.STRING},
                    impactINR: {type: Type.STRING, description: 'Estimated rupee impact, e.g. "Saves ~₹350/week"'},
                  },
                },
              },
              goalForecast: {
                type: Type.STRING,
                description: 'A realistic 1-2 sentence assessment of hitting the target date at their current pace.',
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({error: 'AI Money Coach returned an empty response. Please try again.'});
        return;
      }

      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson);
      res.json(parsed);
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : 'Failed to generate coaching advice.';
      let friendlyMessage = rawMessage;
      let status = 500;

      try {
        const parsedErr = JSON.parse(rawMessage) as {
          error?: {code?: number; message?: string; status?: string};
        };
        if (parsedErr?.error?.message) {
          friendlyMessage = parsedErr.error.message;
        }
        if (typeof parsedErr?.error?.code === 'number') {
          status = parsedErr.error.code;
        }
      } catch {
        if (rawMessage.includes('403') || rawMessage.includes('PERMISSION_DENIED')) {
          status = 403;
        } else if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
          status = 429;
        } else if (rawMessage.includes('400') || rawMessage.includes('API_KEY_INVALID')) {
          status = 400;
        }
      }

      if (status === 403 || status === 400) {
        friendlyMessage = `${friendlyMessage} You can check or update your API key in Settings > Secrets.`;
      }

      res.status(status).json({error: friendlyMessage});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Moneywise server listening on http://localhost:${port}`);
  });
}

startServer();
