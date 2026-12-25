-- Silikon Məhəlləsi — Canlıya çıxmazdan əvvəl bütün online test məlumatlarını sıfırlama skripti
-- Supabase SQL Editor bölməsində işə salındıqda bütün filiallar, vitrin elanları, hərraclar, oyunçular və çat mesajları təmizlənir.

truncate table
  public.trade_messages,
  public.auctions,
  public.shop_listings,
  public.branches,
  public.players
restart identity;
