# .githooks

Hooks de git versionados. Se activan una sola vez por clon con:

    git config core.hooksPath .githooks

- **pre-commit** (todos los repos): bloquea commitear `.env` y secretos evidentes.
- **pre-push** (solo backends): corre la suite de seguridad listada en
  `security-tests.txt`. Si falla, no se pushea. NO usar `--no-verify`.

Ver "Pruebas anti-exploit" en el CLAUDE.md global.
