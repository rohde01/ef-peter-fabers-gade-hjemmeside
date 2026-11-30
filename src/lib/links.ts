import { getEntry, type CollectionEntry } from 'astro:content';

type Contact = CollectionEntry<'kontakter'>;
type Action = CollectionEntry<'hjaelp'>['data']['actions'][number];

// Danske numre skrives med mellemrum i teksten og som +45 i linket.
export function telHref(phone: string): string {
  return `tel:+45${phone.replace(/\s/g, '')}`;
}

export function mailHref(to: string[], subject?: string): string {
  return `mailto:${to.join(',')}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
}

export async function contact(id: string): Promise<Contact> {
  const entry = await getEntry('kontakter', id);
  if (!entry) throw new Error(`Ukendt kontakt: ${id}`);
  return entry;
}

function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Mangler ${what}`);
  return value;
}

export async function actionHref(action: Action): Promise<string> {
  if (action.url) return action.url;
  if (action.call) {
    const c = await contact(action.call.id);
    return telHref(required(c.data.phone, `telefonnummer for ${c.id}`));
  }
  const to = await Promise.all(
    (action.mail ?? []).map(async (ref) => {
      const c = await contact(ref.id);
      return required(c.data.email, `e-mail for ${c.id}`);
    }),
  );
  return mailHref(to, action.subject);
}
