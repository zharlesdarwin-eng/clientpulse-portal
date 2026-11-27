import { z } from 'zod';

export const projectIntakeSchema = z.object({
  title: z
    .string({ required_error: 'Projecttitel is verplicht' })
    .trim()
    .min(5, 'Projecttitel moet minimaal 5 tekens bevatten')
    .max(100, 'Projecttitel mag maximaal 100 tekens bevatten'),
  description: z
    .string({ required_error: 'Projectomschrijving is verplicht' })
    .trim()
    .min(20, 'Geef een duidelijke omschrijving van minimaal 20 tekens'),
  budget_eur: z.coerce
    .number({
      required_error: 'Budget is verplicht',
      invalid_type_error: 'Voer een geldig bedrag in',
    })
    .min(250, 'Het minimale projectbudget bedraagt € 250,00'),
  deadline: z
    .string()
    .optional()
    .nullable()
    .transform((val) => (val && val.trim() !== '' ? val.trim() : null))
    .refine(
      (val) => {
        if (!val) return true;
        const parsed = new Date(val);
        if (isNaN(parsed.getTime())) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return parsed >= today;
      },
      {
        message: 'De gewenste deadline moet een geldige toekomstige datum zijn',
      }
    ),
});

export const projectStatusUpdateSchema = z.object({
  status: z.enum(
    ['intake', 'in_voorbereiding', 'in_uitvoering', 'review', 'opgeleverd'],
    {
      required_error: 'Status is verplicht',
    }
  ),
});

export const projectUpdateMessageSchema = z.object({
  body: z
    .string({ required_error: 'Bericht mag niet leeg zijn' })
    .trim()
    .min(2, 'Bericht moet minimaal 2 tekens bevatten')
    .max(2000, 'Bericht mag maximaal 2000 tekens bevatten'),
});

export const milestoneCreateSchema = z.object({
  title: z
    .string({ required_error: 'Milestone titel is verplicht' })
    .trim()
    .min(2, 'Titel moet minimaal 2 tekens bevatten')
    .max(120, 'Titel mag maximaal 120 tekens bevatten'),
  description: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
  sort_order: z.coerce.number().int().min(0).default(0),
  due_date: z
    .string()
    .optional()
    .nullable()
    .transform((val) => (val && val.trim() !== '' ? val.trim() : null))
    .refine((val) => !val || !isNaN(Date.parse(val)), {
      message: 'Ongeldige vervaldatum',
    }),
});

export type ProjectIntakeInput = z.infer<typeof projectIntakeSchema>;
export type ProjectStatusUpdateInput = z.infer<typeof projectStatusUpdateSchema>;
export type ProjectUpdateMessageInput = z.infer<typeof projectUpdateMessageSchema>;
export type MilestoneCreateInput = z.infer<typeof milestoneCreateSchema>;
