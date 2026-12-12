# Mobile_Kotlin_Android.md

Guía táctica para la App Móvil Kotlin en `mobile/`:
1. Patrón MVVM (`model`, `remote/ApiService.kt`, `viewmodel`).
2. Dependencias: `Retrofit2`, `Gson`, `OkHttp3`, `Coroutines`, `Glide`, `Room` y `FusedLocationProviderClient`.
3. Captura fotográfica con `MediaStore.ACTION_IMAGE_CAPTURE` y envío `multipart/form-data` a `POST /api/incidents`.
4. Auto-actualización leyendo `/uploads/apks/version.json` en `AutoUpdateManager.kt`.
