import { z } from 'zod';

export const companySchema = z.object({
  name: z.string().min(2, 'Name is required'),
  slogan: z.string().optional(),
  address: z.string().min(2, 'Address is required'),
  logo: z.instanceof(File).optional().or(z.null()),
});

export type CompanyFormValues = z.infer<typeof companySchema>;

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
