# Guia de Transformação: PWA e APK

Este guia explica como transformar o **Logística Pro** em um aplicativo instalável (PWA) e como gerar um APK (Android) a partir dele.

## 1. Transformando em Progressive Web App (PWA)

Um PWA permite que seu site seja instalado no celular como um app nativo, funcione offline e tenha ícone na tela inicial.

### Passo 1: Instalar Dependências
Abra o terminal e execute:
```bash
npm install vite-plugin-pwa workbox-window
npm install -D @types/web-bluetooth
```
*(O web-bluetooth é opcional, mas útil para impressão futura).*

### Passo 2: Configuração (Já realizada)
Eu atualizei o arquivo `vite.config.ts` para incluir a configuração do PWA. Isso gera automaticamente o `manifest.json` e o `service-worker.js` durante o build.

### Passo 3: Ícones
Para que o app seja "instalável", ele precisa de ícones.
1. Crie uma pasta `public/pwa`.
2. Adicione dois arquivos de ícone (pode usar o logo da Safrasul):
   - `pwa-192x192.png` (Mínimo 192x192 pixels)
   - `pwa-512x512.png` (Mínimo 512x512 pixels)

### Passo 4: Testar
Rode o projeto:
```bash
npm run build
npm run preview
```
O navegador deve mostrar um ícone de "Instalar" na barra de endereços.

---

## 2. Gerando um APK (Android)

Para criar um arquivo `.apk` real para instalar via USB ou Play Store, usaremos o **Capacitor**.

### Passo 1: Inicializar Capacitor
No terminal do projeto:

```bash
# Instalar o núcleo do Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android

# Inicializar o Capacitor (Nome do App, ID do pacote)
npx cap init "Logística Pro" com.safrasul.logistica
```

### Passo 2: Configurar Build
O Capacitor usa a pasta `dist` (gerada pelo vite).
No arquivo `capacitor.config.json` (criado acima), garanta que `webDir` seja `"dist"`.

### Passo 3: Adicionar Plataforma Android
```bash
# Buildar o projeto web primeiro
npm run build

# Adicionar plataforma Android
npx cap add android
```

### Passo 4: Gerar o APK
Agora você tem uma pasta `android/` no seu projeto que é um projeto Android Studio completo.

**Opção A: Via Linha de Comando (Requer SDK Android instalado)**
```bash
npx cap run android
```

**Opção B: Via Android Studio (Recomendado)**
1. Abra o Android Studio.
2. Selecione "Open" e escolha a pasta `c:\logística-pro\android`.
3. Aguarde o Gradle sincronizar.
4. Vá em **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
5. O arquivo `.apk` será gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.

### Dicas Importantes
- **Permissões**: Para Geolocation e Câmera funcionarem no APK, verifique o arquivo `AndroidManifest.xml` (dentro da pasta Android) e garanta as permissões:
  ```xml
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.CAMERA" />
  <uses-permission android:name="android.permission.INTERNET" />
  ```
