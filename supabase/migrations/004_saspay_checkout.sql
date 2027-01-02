-- ============================================================================
-- 004_saspay_checkout.sql
-- Branchement des paiements SaSPay :
--  - Aucune nouvelle table : le tunnel de checkout et la réconciliation
--    utilisent billing_events (checkout_created / webhook_processed /
--    payment_reconciled), billing_subscriptions, billing_invoices,
--    billing_payments et billing_transactions.
--  - Aligne les prix de la base sur le catalogue applicatif (-50 % appliqués
--    au 2027-01-01) : Individual 9,50 €/95 €, Professional 29,50 €/295 €,
--    Business 89,50 €/895 €, Business Plus 124,75 €/1 247,50 €
--    (ancien prix barré 249,50 €).
-- Ré-exécutable (UPDATE idempotent).
-- ============================================================================

UPDATE billing_plans
SET price_monthly = 9.50,
    price_annual  = 95.00,
    old_price_monthly = NULL,
    updated_at = NOW()
WHERE code = 'individual';

UPDATE billing_plans
SET price_monthly = 29.50,
    price_annual  = 295.00,
    old_price_monthly = NULL,
    updated_at = NOW()
WHERE code = 'professional';

UPDATE billing_plans
SET price_monthly = 89.50,
    price_annual  = 895.00,
    old_price_monthly = NULL,
    updated_at = NOW()
WHERE code = 'business';

UPDATE billing_plans
SET price_monthly = 124.75,
    price_annual  = 1247.50,
    old_price_monthly = 249.50,
    updated_at = NOW()
WHERE code = 'business_plus';
