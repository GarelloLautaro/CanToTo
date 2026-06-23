# CanToTo — Plan de desarrollo (todo gratuito)

App de karaoke para fiestas: ruleta sortea participantes y les asigna una canción con letra.

---

## Estado: COMPLETO ✅

---

## Stack (100% gratuito)

| Capa | Tecnología | Por qué es gratis |
|---|---|---|
| Framework | React Native (Expo SDK 56) | Open source, free tier generoso |
| Navegación | Expo Router | Incluido en Expo |
| Estilos | StyleSheet nativo de RN | Sin dependencias de pago |
| Animaciones | React Native Reanimated v4 | Open source |
| Estado global | Zustand + persist | Open source |
| Letras | lyrics.ovh (API pública) | Gratis, sin key |
| Fallback letras | Anthropic claude-haiku-4-5 | $5 créditos iniciales gratis |
| Spotify | Spotify Web API + PKCE | Free tier sin límite para lectura |
| Storage local | AsyncStorage v3 | Incluido en Expo |
| Backend proxy | Ninguno | — |
| Build / distribución | Expo Go + EAS Free tier | Gratis para proyectos personales |

### Nota sobre la API de Anthropic
El fallback a Anthropic solo se activa si `lyrics.ovh` falla. Requiere `EXPO_PUBLIC_ANTHROPIC_API_KEY` en `.env`.
Alternativa sin backend: usar solo `lyrics.ovh` y dejar la key vacía.

### Nota sobre Spotify
OAuth PKCE sin backend con `expo-auth-session`. En modo desarrollo solo pueden usar la app usuarios agregados manualmente en el Dashboard (hasta 25). Para un cumple es más que suficiente.
El token se guarda en AsyncStorage y se refresca automáticamente.

---

## Colores de marca

Extraídos del logo `LogoApp.png`:

| Color | Hex | Uso |
|---|---|---|
| Rojo primario | `#CC1A1A` | Botones, chips, accentos |
| Dorado | `#F0AE00` | Chip dúo 2do ganador, sectores dorados de la ruleta |
| Rojo oscuro | `#A01212` | Hover / pressed states |
| Rojo claro | `#FFF0F0` | Fondos de superficie |
| Rojo muted | `#E88080` | Botones deshabilitados |

Definidos en `constants/colors.ts` como `Brand.red`, `Brand.gold`, etc.
El hook `useTheme()` devuelve colores adaptativos light/dark.

---

## Estructura de carpetas

```
cantoto/
├── app/
│   ├── _layout.tsx        # Stack navigator + splash + sound init
│   ├── index.tsx          # Pantalla setup (participantes + canciones + Spotify)
│   ├── wheel.tsx          # Ruleta + modo dúo + haptics + sonido
│   └── song.tsx           # Canción + letra (con animaciones Reanimated)
├── components/
│   ├── Wheel.tsx          # SVG ruleta animada (Reanimated v4)
│   ├── ParticipantList.tsx
│   ├── SongCard.tsx       # Card con ganadores, álbum, badge género
│   ├── LyricsBox.tsx      # Letra con scroll + loading state
│   └── SpotifyImport.tsx  # Auth PKCE + import playlist
├── store/
│   └── useGameStore.ts    # Zustand + persist (guarda participantes)
├── services/
│   ├── lyrics.ts          # lyrics.ovh → fallback Anthropic + cache
│   ├── spotify.ts         # Token AsyncStorage + fetchPlaylistTracks
│   └── sound.ts           # expo-av: carga y reproduce spin.wav
├── constants/
│   ├── defaultSongs.ts    # 10 canciones predeterminadas
│   └── colors.ts          # Brand colors + Theme light/dark
├── hooks/
│   └── useTheme.ts        # useColorScheme → Theme
├── assets/
│   ├── icon.png           # LogoApp.png (1024×1024)
│   ├── splash-icon.png    # LogoApp.png
│   ├── sounds/
│   │   └── spin.wav       # Placeholder silencioso — reemplazar con sonido real
│   └── ...
├── babel.config.js
├── eas.json               # Perfiles: development / preview / production
├── .env.example
└── .gitignore
```

---

## Fases de desarrollo

### Fase 1 — Setup del proyecto ✅
- [x] Inicializar con `npx create-expo-app cantoto`
- [x] Instalar dependencias: Zustand, Reanimated v4, Expo Router, AsyncStorage v3
- [x] Configurar ESLint + Prettier
- [x] Crear estructura de carpetas

### Fase 2 — Pantalla de Setup ✅
- [x] Componente `ParticipantList` con agregar/eliminar (chips en grilla 2 col)
- [x] Validación: mínimo 2 participantes con hint dinámico
- [x] Lista de canciones editable (título + artista)
- [x] 10 canciones predeterminadas en `defaultSongs.ts`
- [x] Botón "Ir a la ruleta" deshabilitado hasta ≥2 participantes y ≥1 canción

### Fase 3 — Ruleta ✅
- [x] Ruleta SVG con `react-native-svg` (N sectores coloreados con etiquetas)
- [x] Animación con `react-native-reanimated` v4 (`Easing.out(Easing.cubic)`, 6 giros)
- [x] Ángulo correcto: `targetMod = (360 - (i + 0.5) * segAngle) % 360`
- [x] Modo dúo: toggle → dos giros consecutivos, segundo redibuja rueda sin el 1er ganador
- [x] Chips diferenciados: rojo (1°) y dorado (2°)
- [x] Sistema de rondas: `remaining[]` se vacía → pantalla "¡Ronda completa!" → reinicia

### Fase 4 — Pantalla de canción y letras ✅
- [x] Canción sorteada aleatoriamente, index pasado como route param
- [x] `SongCard`: chips de ganadores, título, artista, álbum, badge género con color
- [x] `LyricsBox`: scroll + loading spinner + mensaje si no se encuentra
- [x] `lyrics.ovh` → fallback `claude-haiku-4-5-20251001` → cache en memoria
- [x] Botón "Próximo turno" vuelve a la ruleta

### Fase 5 — Integración real con Spotify ✅
- [ ] Crear app en Spotify Developer Dashboard ← manual del usuario
- [ ] Agregar usuarios de prueba en el Dashboard (hasta 25) ← manual del usuario
- [x] OAuth 2.0 PKCE con `expo-auth-session` (sin backend, sin client secret)
- [x] `GET /playlists/{id}/tracks` con paginación automática (50/página)
- [x] Mapear tracks a `{ title, artist, album, genre }`
- [x] Token guardado con AsyncStorage v3 + refresh automático
- [x] Errores tipados: `NOT_AUTHED`, `TOKEN_EXPIRED`, `PLAYLIST_PRIVATE`, `NOT_FOUND`
- [x] `extractPlaylistId()` acepta URL, URI `spotify:playlist:...` o ID crudo

### Fase 6 — Pulido y UX ✅
- [x] Splash screen con `LogoApp.png` (fondo `#CC1A1A`)
- [x] Haptic `Medium` al girar + `NotificationFeedbackType.Success` al revelar ganador
- [x] Sonido al girar (`expo-av`, `spin.wav` placeholder — reemplazar con sonido real)
- [x] Animación de entrada en pantalla de canción (`FadeInDown` + `FadeInUp` con spring y delays)
- [x] Modo oscuro automático (`useColorScheme` + `constants/colors.ts` + `hooks/useTheme.ts`)
- [x] Persistencia de participantes entre sesiones (Zustand `persist` + AsyncStorage)

### Fase 7 — Distribución ✅
- [x] Logo `LogoApp.png` → `icon.png`, `splash-icon.png`, `android-icon-foreground.png`, `favicon.png`
- [x] Colores de marca actualizados en toda la app (rojo + dorado del logo)
- [x] TypeScript compilando sin errores (`npx tsc --noEmit`)
- [x] Bundle identifiers: `com.cantoto.app` (iOS + Android)
- [x] `eas.json` con perfiles: `development` (simulador) / `preview` (APK) / `production`
- [x] `.env.example` con variables documentadas
- [x] `.gitignore` protege `.env`
- [ ] `npx expo start` → escanear QR con Expo Go ← manual
- [ ] `npx eas-cli init` + `npx eas-cli build --profile preview --platform android` ← manual
- [ ] Opcional: publicar en App Store ($99/año) o Play Store ($25 único) ← manual

### Soporte web (preview en navegador) ✅
- [x] Instalar `react-dom@19.2.3`, `react-native-web`, `react-native-safe-area-context`
- [x] `metro.config.js` — stub de `react-native-worklets` en web (no soportado por Reanimated v4)
- [x] `components/Wheel.web.tsx` — versión web con CSS transition (misma lógica SVG, sin Reanimated)
- [x] `app/song.web.tsx` — versión web sin animaciones Reanimated de entrada
- [x] `_layout.tsx` — splash screen condicionado a `Platform.OS !== 'web'`
- [x] Corregido: `react-dom@19.2.3` pinneado para coincidir con `react@19.2.3`
- [x] Para ver en navegador: `npx expo start --web --clear`

---

## Variables de entorno

Copiar `.env.example` a `.env` y completar:

```env
# Spotify — crear app en https://developer.spotify.com/dashboard
# Agregar la redirectUri que muestra la app en tu Dashboard de Spotify
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=

# Anthropic (opcional) — fallback de letras si lyrics.ovh no las tiene
EXPO_PUBLIC_ANTHROPIC_API_KEY=
```

---

## Comandos útiles

```bash
# Desarrollo con Expo Go (más rápido para el cumple)
npx expo start

# Build APK para Android (para compartir sin Expo Go)
npx eas-cli login
npx eas-cli init          # obtiene el projectId real
npx eas-cli build --profile preview --platform android
```

---

## Notas técnicas

- **Ruleta**: ángulo final = `EXTRA_SPINS * 360 - (winnerIndex + 0.5) * segAngle`. Funciona en giros consecutivos acumulando `rotation.value`.
- **Modo dúo**: segundo giro filtra `remaining.filter(p => p !== winner1)` y resetea `spinToIndex` a `null` → nuevo index con `setTimeout(50ms)`.
- **AsyncStorage v3**: API cambió — usar `getMany/setMany/removeMany` en lugar de `multiGet/multiSet/multiRemove`.
- **Reanimated v4**: no necesita Babel plugin. Solo `babel-preset-expo` en `babel.config.js`.
- **Spotify PKCE**: `makeRedirectUri({ scheme: 'cantoto' })` devuelve URI diferente en Expo Go vs standalone. Agregar ambas al Dashboard.
- **Sonido**: reemplazar `assets/sounds/spin.wav` (actualmente silencioso) con un mp3/wav real para el efecto de giro.
