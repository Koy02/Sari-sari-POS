
// =========================
// SUPABASE CONFIGURATION
// =========================

const SUPABASE_URL = "https://esvgvkbuqolksfrdrtxe.supabase.co";

const SUPABASE_KEY = "sb_publishable_1jnKJ2sXobZoutWI0baiHw_LpLhjEcY";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase client initialized.");
