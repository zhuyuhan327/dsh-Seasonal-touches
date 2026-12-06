import z from '@deepseek-ai/schemastery';

export const name = 'dsh-seasonal-touches';
export const Config = z.object({
  enabled: z.boolean().default(true).volatile(),
});

export function apply(ctx) {
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
  });
}
