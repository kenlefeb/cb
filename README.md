# cb
As close to having a real CB radio as possible with a cellphone.

## Repository Layout

- `specs/` – Specifications, research, and task planning for the MVP.
- `src/backend/` – ASP.NET Core backend solution (`ProximityCB.Backend.sln`).
- `src/mobile/` – .NET MAUI mobile client solution (`ProximityCBApp.sln`).
- `src/shared/` – Shared contracts and telemetry helper libraries referenced by backend and mobile.
- `infra/` – Terraform and pipeline scaffolding.

## Getting Started

### Backend API

The backend is scaffolded with layered projects (Api, Application, Domain, Infrastructure) and shared libraries.

```bash
cd src/backend
dotnet test ProximityCB.Backend.sln
```

The tests include integration smoke checks for `/api/health` and `/api/channels`.

### Mobile App

The MAUI client targets iOS/Android/macOS with tabbed navigation for Discovery, Push-To-Talk, and Safety experiences. Building requires the MAUI workloads:

```bash
cd src/mobile
dotnet workload restore
dotnet build ProximityCBApp.sln
```

Workload installation is only supported on macOS or Windows at the moment; use this repo inside a supported environment to compile the mobile client.
