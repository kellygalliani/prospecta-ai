import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, requireUserOrService, serviceClient } from "../_shared/auth.ts";


serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Só usuário logado ou a própria plataforma (service role: cron e outras functions). A chave pública sozinha não passa.
  const gate = await requireUserOrService(req, serviceClient());
  if (!gate.ok) {
    return new Response(JSON.stringify({ success: false, error: gate.message }), { status: gate.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    const { data: instances, error: instancesError } = await supabase
      .from('whatsapp_instances')
      .select('id, instance_name, instance_id_external, provider_type, status')
      .in('provider_type', ['evolution_self_hosted', 'evolution_cloud'])
      .eq('is_active', true);

    if (instancesError) throw instancesError;

    const results = [];

    for (const instance of instances || []) {
      try {
        const { data: secrets } = await supabase
          .from('whatsapp_instance_secrets').select('api_url, api_key').eq('instance_id', instance.id).single();

        if (!secrets) { results.push({ id: instance.id, status: 'error', error: 'No secrets' }); continue; }

        const identifier = instance.provider_type === 'evolution_cloud' && instance.instance_id_external
          ? instance.instance_id_external : instance.instance_name;

        const response = await fetch(
          `${secrets.api_url.replace(/\/$/, '')}/instance/connectionState/${identifier}`,
          { method: 'GET', headers: { 'Content-Type': 'application/json', 'apikey': secrets.api_key } }
        );

        let newStatus = 'disconnected';
        if (response.ok) {
          const data = await response.json();
          const state = data?.state || data?.instance?.state || data?.connection;
          switch (state) {
            case 'open': case 'connected': newStatus = 'connected'; break;
            case 'connecting': newStatus = 'connecting'; break;
            default: newStatus = 'disconnected';
          }
        }

        if (newStatus !== instance.status) {
          await supabase.from('whatsapp_instances')
            .update({ status: newStatus, updated_at: new Date().toISOString() })
            .eq('id', instance.id);
        }

        results.push({ id: instance.id, status: newStatus });
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        results.push({ id: instance.id, status: 'error', error: errMsg });
      }
    }

    return new Response(JSON.stringify({ success: true, checked: results.length, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});