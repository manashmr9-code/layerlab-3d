/* Public browser configuration. Never put a service_role or secret key here. */
window.LL_CONFIG = Object.freeze({url:'https://wgpcitvixczgfwotncwu.supabase.co',key:'sb_publishable_vL3fOUGf-0Y5tPwKZC4Rwg_3NYUmjj5'});
if(window.supabase){window.LL_DB=window.supabase.createClient(LL_CONFIG.url,LL_CONFIG.key,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}});}
