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

## Next Steps

- Flesh out channel discovery by integrating Azure Maps + ACS clients inside `ProximityCB.Infrastructure` and expanding `ChannelsController` endpoints.
- Replace seeded MAUI pages with real view models and service calls that consume the shared contracts.
- Configure the devcontainer on macOS for MAUI iOS builds so you can compile from VS Code:
	- On the Mac host, install Xcode + Command Line Tools and accept the license with `sudo xcodebuild -license accept` (required before Docker can use the toolchain).
	- Edit `.devcontainer/devcontainer.json` to add a bind mount for Xcode and persist the MAUI workloads:
		```jsonc
		"mounts": [
			"type=bind,source=/Applications/Xcode.app,target=/Applications/Xcode.app,consistency=cached"
		],
		"postCreateCommand": [
			// ...existing commands...
			"bash -lc \"dotnet workload install maui-ios maui-maccatalyst\""
		]
		```
		After editing, rebuild the container (`Dev Containers: Rebuild Container`) so the new mount and workloads are applied.
	- Verify the toolchain once the container restarts: `dotnet workload list` should report `maui-ios` and `maui-maccatalyst`, and `dotnet build ProximityCBApp.sln -f net8.0-ios` should succeed.
- Stand up Terraform modules and initial CI pipeline definitions under `infra/` once Azure resources are provisioned.
- Extend shared contracts/telemetry with DTOs and OpenTelemetry wiring as backend features land.

### When you're ready to resume

Ask me with something like:

> "Resume implementation from README next steps: start with backend channel discovery integration, then update MAUI pages to call the new API."

That will re-contextualize the current backlog and let me pick up the work in order.
