-- Hand-written SQL migration per SCHEMA.md §2 and CONVENTIONS.md §1.
-- Blocks UPDATE and DELETE on audit_logs so audit entries remain append-only and immutable.
-- Note: Dual database role grants (SEC-P6) and Supabase RLS policies (SEC-P5) are pending owner approval.

CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only: % is not allowed', TG_OP;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON audit_logs;

CREATE TRIGGER trg_audit_logs_immutable
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_log_mutation();
