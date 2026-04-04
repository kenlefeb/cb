---
apply: by file patterns
patterns: **/*.test.tsx, **/*.test.ts
---

## Testing Rules
- Use React Native Testing Library with accessible queries
- Mock Expo modules via `jest-expo` preset
- Don't test implementation details — test what the user sees and does
- Prefer `screen.getByRole` and `screen.getByText` over test IDs
