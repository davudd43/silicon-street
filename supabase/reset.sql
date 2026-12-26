-- Silikon Məhəlləsi — Canlıya çıxmazdan əvvəl bütün online test məlumatlarını sıfırlama skripti
truncate table
  public.account_sessions,
  public.accounts,
  public.trade_messages,
  public.auctions,
  public.shop_listings,
  public.branches,
  public.players
restart identity cascade;
