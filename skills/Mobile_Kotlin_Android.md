# Mobile_Kotlin_Android.md

Guía de línea móvil (`mobile/`):
1. Arquitectura Kotlin Nativo MVVM estricto (la vista no invoca directamente Retrofit).
2. Almacenamiento de tokens en `EncryptedSharedPreferences` y corrutinas en `viewModelScope`.
3. Consumo del contrato REST en puerto `18516` (`points-of-interest`, `heritage-houses`, `tour-routes`, `reports`, `guide/chat`).
4. Ver `mobile/README.md` y `memory/mobile.md`.
