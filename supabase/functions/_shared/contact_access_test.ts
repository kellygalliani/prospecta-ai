import { assertEquals } from "jsr:@std/assert@1";
import { canAccessContact, onlyAccessibleContacts, splitAccessibleContacts } from "./contact_access.ts";
import { FakeDb } from "./testing/fake_supabase.ts";

const ANA = "11111111-1111-4111-8111-111111111111";
const BIA = "22222222-2222-4222-8222-222222222222";

Deno.test("dono: admin vê tudo; os demais, os próprios e os sem dono", () => {
  assertEquals(canAccessContact(BIA, { userId: ANA, isAdmin: true }), true);
  assertEquals(canAccessContact(ANA, { userId: ANA, isAdmin: false }), true);
  assertEquals(canAccessContact(null, { userId: ANA, isAdmin: false }), true);
  assertEquals(canAccessContact(BIA, { userId: ANA, isAdmin: false }), false);
  // A plataforma (cron, service role) chega com isAdmin true.
  assertEquals(canAccessContact(BIA, { userId: "service", isAdmin: true }), true);
});

Deno.test("separa os ids: lead de outra pessoa fica em denied; id inexistente segue (vira 'não encontrado')", async () => {
  const db = new FakeDb({ clock: () => new Date("2026-11-05T12:00:00Z") });
  db.seed("contacts", [
    { id: "c-ana", owner_id: ANA },
    { id: "c-bia", owner_id: BIA },
    { id: "c-livre", owner_id: null },
  ]);
  const ids = ["c-ana", "c-bia", "c-livre", "c-sumiu"];
  assertEquals(await splitAccessibleContacts(db.client, { userId: ANA, isAdmin: false }, ids), {
    allowed: ["c-ana", "c-livre", "c-sumiu"], denied: ["c-bia"],
  });
  assertEquals(await splitAccessibleContacts(db.client, { userId: ANA, isAdmin: true }, ids), { allowed: ids, denied: [] });
});

Deno.test("consulta por lista: filtro de dono só para quem não é admin, com o uuid de quem chama", () => {
  const seen: string[] = [];
  const q = { or(f: string) { seen.push(f); return this; } };
  onlyAccessibleContacts(q, { userId: ANA, isAdmin: true });
  onlyAccessibleContacts(q, { userId: ANA, isAdmin: false });
  onlyAccessibleContacts(q, { userId: "x),id.not.is.null", isAdmin: false });
  assertEquals(seen, [`owner_id.is.null,owner_id.eq.${ANA}`, "owner_id.is.null,owner_id.eq.00000000-0000-0000-0000-000000000000"]);
});
