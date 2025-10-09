# Quickstart – iPhone Proximity CB MVP

## Prerequisites
- .NET 8 SDK with .NET MAUI workload (`dotnet workload install maui`)
- Xcode 15+ with iOS 16 simulator/device provisioning
- Azure subscription with Communication Services, Maps, Storage, Monitor resources provisioned via Terraform modules (see `infra/terraform`)
- Apple Developer account for push and Siri Shortcut entitlements
- Git LFS installed (pre-configured in devcontainer)

## Environment Setup
1. `dotnet tool restore` to install shared CLI tools.
2. `dotnet restore src/mobile/ProximityCBApp.sln` to fetch MAUI dependencies.
3. `dotnet restore src/backend/Api/Api.csproj` for backend services.
4. Copy `infra/templates/appsettings.Development.json` to `src/backend/Api/appsettings.Development.json`, populate ACS keys, Maps key, Storage connection string.
5. Export environment variables for local development:
   ```bash
   export ACS_CONNECTION_STRING=...
   export AZURE_MAPS_CLIENT_ID=...
   export STORAGE_CONNECTION_STRING=...
   export REDIS_CONNECTION_STRING=...
   ```

## Running the Stack
1. Start backend API with hot reload: `dotnet watch --project src/backend/Api/Api.csproj`.
2. Launch Redis cache via `docker compose -f infra/docker/redis.yml up` (or use managed cache in staging).
3. Start MAUI app targeting iOS simulator: `dotnet build src/mobile/ProximityCBApp.sln -t:Run -f net8.0-ios`.
4. In the simulator, accept location permissions and enable "Driving Mode" toggle for testing voice UX.

## Testing & Validation
- **Unit tests**: `dotnet test src/backend/Tests/Tests.csproj` and `dotnet test src/mobile/Tests/UI/UI.Tests.csproj`.
- **Integration tests**: `dotnet test src/mobile/Tests/Integration/Integration.Tests.csproj` (covers discovery flows with mocked backend).
- **End-to-end smoke**: `dotnet test tests/E2E/ProximityDrive.Tests.csproj` to simulate two devices joining the same channel.
- **Telemetry check**: Run `scripts/verify-telemetry.sh` to confirm OpenTelemetry traces reach Azure Monitor with channel & handle tags.

## Field Test Procedure
1. Deploy backend to staging via `gh workflow run deploy-staging.yml`.
2. Install TestFlight build on two physical devices.
3. Perform drive test with poor connectivity (toggle airplane mode) to confirm queued transmissions sync when network returns.
4. Record latency metrics and validate they meet SC-001/SC-002.
5. Capture Siri Shortcut voice session logs and ensure safety lockouts trigger when exceeding 35 mph.

## Cleanup
- Stop `dotnet watch` and MAUI run sessions.
- Tear down Redis container: `docker compose -f infra/docker/redis.yml down`.
- Unset local secrets or rotate ephemeral keys used during testing.
