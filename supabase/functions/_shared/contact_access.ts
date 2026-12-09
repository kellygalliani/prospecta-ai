import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

// Dono do lead dentro das functions. As functions usam a service role, que passa por cima da RLS; sem esta
// conferência, quem não é admin agia sobre leads de outra pessoa do time só mandando o id.
// Mesma regra da policy "Contacts read by owner" (migrations/20261021180000_ciclo_da_conversa.sql) e do
// can_see_contact() (20261021190000_dono_funil_cron.sql): admin vê tudo; os demais, os próprios e os sem dono.
// A plataforma (service role ou chave do cron, userId "service") chega aqui com isAdmin true.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface Caller { userId: string; isAdmin: boolean }

export const CONTATO_DE_OUTRA_PESSOA = "Este lead é de outra pessoa do time. Nada foi feito com ele.";

export function canAccessContact(ownerId: unknown, caller: Caller): boolean {
  return caller.isAdmin || ownerId === null || ownerId === undefined || ownerId === caller.userId;
}

// Separa os ids que quem chama pode usar dos que são de outra pessoa. Id que não existe fica em `allowed`:
// a function já responde "Contato não encontrado" para ele.
export async function splitAccessibleContacts(
  db: SupabaseClient, caller: Caller, ids: string[],
): Promise<{ allowed: string[]; denied: string[] }> {
  if (caller.isAdmin || !ids.length) return { allowed: [...ids], denied: [] };
  const { data, error } = await db.from("contacts").select("id, owner_id").in("id", ids);
  if (error) throw new Error(`Não deu para conferir o dono dos contatos: ${error.message}`);
  const blocked = new Set(
    ((data || []) as { id: string; owner_id: string | null }[]).filter((c) => !canAccessContact(c.owner_id, caller)).map((c) => c.id),
  );
  return { allowed: ids.filter((id) => !blocked.has(id)), denied: ids.filter((id) => blocked.has(id)) };
}

// Para consultas por lista (sem ids): restringe na própria consulta, antes do limit.
// O userId vem do auth.getUser (uuid), nunca do corpo da requisição.
// deno-lint-ignore no-explicit-any
export function onlyAccessibleContacts<Q extends { or: (filters: string) => any }>(query: Q, caller: Caller): Q {
  if (caller.isAdmin) return query;
  const uid = UUID.test(caller.userId) ? caller.userId : "00000000-0000-0000-0000-000000000000";
  return query.or(`owner_id.is.null,owner_id.eq.${uid}`) as Q;
}
