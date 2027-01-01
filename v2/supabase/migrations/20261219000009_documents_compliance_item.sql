-- Links a document to a Legal Setup Checklist item (COMPLIANCE_ITEMS id); null = unlinked.
ALTER TABLE public.business_documents ADD COLUMN IF NOT EXISTS compliance_item text;
CREATE INDEX IF NOT EXISTS business_documents_item_idx ON public.business_documents (business_id, compliance_item);
