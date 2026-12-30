/** Client abort timeout for PATCH /api/manage (includes slow networks). */
export const MANAGE_SAVE_TIMEOUT_MS = 45_000;

/** Client abort timeout for reconcile GET after an uncertain PATCH. */
export const MANAGE_RECONCILE_TIMEOUT_MS = 20_000;