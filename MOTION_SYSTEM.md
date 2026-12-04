# Motion System

Motion communicates hierarchy and continuity rather than decoration.

| Token | Duration | Use |
|---|---:|---|
| Tap | 120ms | Press feedback |
| Control | 180ms | Toggle, chips, icons |
| Selection | 240ms | Tabs and filters |
| View | 320ms | Primary view transitions |
| Sheet | 360ms | Place/search/settings sheets |

Use a restrained ease-out curve, slight opacity/vertical transitions, and image-preserving detail expansion. Do not animate every content card. CSS transitions are disabled or shortened under `prefers-reduced-motion: reduce`. No haptic or hardware behavior is simulated.
