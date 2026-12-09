# Run AgriStore

Run these PowerShell commands from the repository root. Local development uses Node.js 22.18 or newer, JDK 21, and Maven.

## Local development

Build and start the API in the first terminal.

```powershell
mvn.cmd -f agristore-backend/pom.xml -DskipTests package
.\agristore-backend\Start-Firebase.ps1
```

Use `agristore-backend/data/firebase-service-account.json` for the local service account, or set `GOOGLE_APPLICATION_CREDENTIALS` to its absolute path before starting the API.

Start Vite in a second terminal.

```powershell
npm.cmd --prefix "AgriStore Frontend" ci
npm.cmd --prefix "AgriStore Frontend" run dev -- --port 5173 --strictPort
```

Set these values in `AgriStore Frontend/.env.local` using the Firebase Web App configuration.

```dotenv
VITE_API_BASE_URL=/api/v1
VITE_AUTH_MODE=firebase
VITE_FIREBASE_PROJECT_ID=agristore-dev
VITE_FIREBASE_AUTH_DOMAIN=agristore-dev.firebaseapp.com
VITE_FIREBASE_API_KEY=<Firebase Web API key>
VITE_FIREBASE_APP_ID=<Firebase Web App ID>
```

[Storefront](http://127.0.0.1:5173/) · [Admin](http://127.0.0.1:5173/admin/login)

## Run the Docker image locally

Start Docker Desktop in Linux container mode. These commands read the public Firebase Web App settings from your existing frontend configuration and mount the service account at runtime.

```powershell
Get-Content '.\AgriStore Frontend\.env.local' | ForEach-Object {
    if ($_ -match '^(VITE_FIREBASE_(API_KEY|AUTH_DOMAIN|PROJECT_ID|APP_ID))=(.+)$') {
        [Environment]::SetEnvironmentVariable($Matches[1], $Matches[3].Trim())
    }
}
docker build --build-arg VITE_FIREBASE_API_KEY --build-arg VITE_FIREBASE_APP_ID --build-arg VITE_FIREBASE_AUTH_DOMAIN --build-arg VITE_FIREBASE_PROJECT_ID -t agristore .
$credential = (Resolve-Path .\agristore-backend\data\firebase-service-account.json).Path
docker run --rm -p 127.0.0.1:10000:10000 --mount "type=bind,source=$credential,target=/etc/secrets/firebase-service-account.json,readonly" -e GOOGLE_APPLICATION_CREDENTIALS=/etc/secrets/firebase-service-account.json agristore
```

[Docker storefront](http://127.0.0.1:10000/) · [Health endpoint](http://127.0.0.1:10000/api/v1/health)

## Update the existing Render service

1. In your existing Render service, check **Settings** for the connected GitHub repository and branch. From the repository root, commit the updated frontend, backend, Dockerfile, and deployment configuration. Push to that connected branch. The original ZIP preview and local credentials are excluded from Git.
2. For an existing Docker web service, use the repository root as the root directory and Docker build context, `./Dockerfile` as the Dockerfile path, and `/api/v1/health` as the health check path. Leave the Docker command override empty. If the existing service uses a different runtime that cannot be changed in Settings, create a Docker web service connected to the same GitHub repo and move the custom domain after validation.
3. In **Environment**, keep the Firebase project, database, bucket, and store ID used by the existing service. Set `VITE_FIREBASE_API_KEY` and `VITE_FIREBASE_APP_ID` from the Firebase web app configuration. If your project differs from `agristore-dev`, set the corresponding `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_AUTH_DOMAIN`, and server-side Firebase project and bucket values as well.
4. Under **Secret Files**, keep or upload the Firebase service-account JSON as `firebase-service-account.json`. Set `GOOGLE_APPLICATION_CREDENTIALS=/etc/secrets/firebase-service-account.json`. The private service-account file belongs in Render Secret Files.
5. If auto-deploy is disabled, select **Manual Deploy → Deploy latest commit**. When it goes live, check `/api/v1/health`, the homepage, a product with a Cloud Storage image, and `/admin/login`. Add the deployed hostname to Firebase Authentication’s authorized domains if needed for your sign-in providers.

[Render Docker documentation](https://render.com/docs/docker) · [Render secret files](https://render.com/docs/configure-environment-variables#secret-files) · [Render deploys](https://render.com/docs/deploys)
