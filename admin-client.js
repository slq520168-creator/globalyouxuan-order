(() => {
  "use strict";
  const config = Object.freeze({
    url: "https://afzcohtnljnmucrkgcaz.supabase.co",
    publishableKey: "sb_publishable_EqF-kTNRsSZWhUE8LWB8DQ_UNkTjImv",
  });

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("Supabase client library failed to load.");
    return;
  }

  const client = window.supabase.createClient(
    config.url,
    config.publishableKey,
    {
      auth: {
        storageKey: "gyx_admin_auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "implicit",
      },
    },
  );

  async function getVerifiedUser() {
    try {
      const { data: sessionData } = await client.auth.getSession();
      const sessionUser = sessionData?.session?.user || null;
      if (!sessionUser) return null;
      const { data, error } = await client.auth.getUser();
      if (!error && data?.user) return data.user;
      return sessionUser;
    } catch {
      return null;
    }
  }

  async function invokeFunction(name, body) {
    const { data, error } = await client.functions.invoke(name, { body });
    if (!error) return data;
    let code = "";
    try {
      const payload = await error.context?.clone?.().json();
      code = payload?.error || payload?.message || "";
    } catch (e) { window.gyxWarn?.(e); }
    const wrapped = new Error(
      code || error.message || "FUNCTION_REQUEST_FAILED",
    );
    wrapped.code = code || "FUNCTION_REQUEST_FAILED";
    throw wrapped;
  }

  window.gyxSupabase = client;
  window.gyxGetVerifiedUser = getVerifiedUser;
  window.gyxInvokeFunction = invokeFunction;
  window.GYX_ADMIN_AUTH_STORAGE = "gyx_admin_auth";
})();
