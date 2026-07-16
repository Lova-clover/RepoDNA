# ADR-004: stable operational errors

Status: accepted

Handlers and services use `AppError(code, statusCode, message)` for expected
operational failures. The `code` is a stable machine-readable identifier; the
status is explicit at the throw site. Unknown programmer errors still bubble
to the global 500 handler.
