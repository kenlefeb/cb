---
apply: by file patterns
patterns: **/*.tsx, **/*.ts
---

## TypeScript + Expo Conventions
- Suggest NativeWind classes, never StyleSheet.create
- All component props must have explicit TypeScript interfaces
- Prefer Expo SDK APIs over bare React Native equivalents
- Navigation uses Expo Router typed routes — never string literals for routes
- Use `expo-constants` for environment config, never process.env directly
