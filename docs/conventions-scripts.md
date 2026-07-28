# Scripts

Scripts in `package.json` are sorted alphabetically by their core name, with each core script immediately followed by its own subscripts (also sorted alphabetically) — not a flat alphabetical sort of every script name.

For example:

```json
{
  "scripts": {
    "build": "...",
    "build:watch": "...",
    "lint": "...",
    "lint:fix": "...",
    "lint:watch": "...",
    "test": "...",
    "test:watch": "...",
    "typecheck": "...",
    "typecheck:watch": "..."
  }
}
```
