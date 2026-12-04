/* IUN Rent-Holiday — public runtime config.
   Supabase URL and the anon key are public and safe to ship to the browser.
   NEVER put the service_role key here. */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  IUN.config = {
    supabaseUrl: "https://oakujkabnxhrffwxytqy.supabase.co",
    supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ha3Vqa2FibnhocmZmd3h5dHF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDU1NDcsImV4cCI6MjExMTg4MTU0N30.2nH71WBBBlZBD0woEFuYWNuLIm9MS1Zd2BEVKcMqUW4",
    // Yandex Metrika counter ID (e.g. 12345678). Leave empty to disable analytics.
    metrikaId: "",
  };
})();