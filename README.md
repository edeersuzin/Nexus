# NEXUS

<p align="center">
  <strong>Your hub to install, organize, and manage your ports in one place.</strong>
  <br />
  A portable Windows launcher with managed downloads, version browsing, and automatic updates.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011-8B5CF6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows 10 and 11" />
  <img src="https://img.shields.io/badge/Electron-Desktop-06B6D4?style=for-the-badge&logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19-EC4899?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-7-6366F1?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">
  <a href="https://github.com/edeersuzin/Nexus/releases/latest">Download the latest version</a>
  ·
  <a href="https://github.com/edeersuzin/Nexus/issues">Report an issue</a>
</p>

---

## ✦ About NEXUS

**NEXUS** is a portable Windows launcher designed to bring installation, port management, and updates together in one clean, modern interface.

Its goal is to make everyday tasks easier: monitor downloads, browse versions, keep ports organized, manage save files, and keep the launcher itself up to date.

## ✦ Features

| Feature | Description |
| --- | --- |
| **Download manager** | Monitor download speed, progress, and status, with pause and resume support. |
| **Custom installation workflow** | Run download, extraction, file-moving, and cleanup steps defined in your own installation plan. |
| **Ports catalog** | Browse versions, changelogs, and pre-releases published by configured repositories. |
| **Version management** | Install, update, or roll back ports, with SHA-256 integrity checks. |
| **Multiple sources** | Supports GitHub and Gitea/Forgejo repositories. |
| **Hardware detection** | Detects your GPU to organize compatible options and display available recommendations. |
| **Save management** | Back up, restore, and import saves from other installations. |
| **Graphics profiles** | Save settings in profiles and apply supported options across ports. |
| **Automatic updates** | Check for new NEXUS releases and update the launcher while preserving your data. |
| **Two languages** | Interface available in English and Brazilian Portuguese. |

## ✦ Installation

1. Visit the [Releases](https://github.com/edeersuzin/Nexus/releases/latest) page.
2. Download the portable `NEXUS-<version>-win-x64.zip` package.
3. Extract it to a folder where you have write permissions.
4. Run `NEXUS.exe`.

> **Tip:** Avoid extracting the launcher into `Program Files`. Use a dedicated folder, such as `D:\\Apps\\NEXUS`.

## ✦ Configuration

### Installation plan

The installation plan is configured locally at:

```text
resources/
└── game/
    └── install.json
```

This file is specific to each installation and is not included in the portable package by default. To learn how to configure your own plan, see:

- [Configuration guide](resources/game/README.md)
- [Portuguese guide](resources/game/LEIA-ME.md)

NEXUS does not provide download links or installation files. Each user configures their own sources and is responsible for verifying the origin of downloaded files and the rights to use them.

### Ports catalog

Catalog sources are configured in:

```text
resources/
└── providers/
    └── providers.json
```

For details about provider configuration, see:

- [Provider documentation](docs/PROVIDERS.md)
- [Provider guide](resources/providers/README.md)
- [Portuguese guide](resources/providers/LEIA-ME.md)

## ✦ Development

### Requirements

- Windows 10 or 11
- [Node.js 22 or later](https://nodejs.org/)
- npm

### Getting started

Clone the repository and install its dependencies:

```powershell
git clone https://github.com/edeersuzin/Nexus.git
cd Nexus
npm install
npm run dev
```

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development environment. |
| `npm run typecheck` | Checks TypeScript types. |
| `npm run test` | Runs unit tests. |
| `npm run test:e2e` | Runs end-to-end tests. |
| `npm run build` | Builds the application. |
| `npm run build:dir` | Creates an unpacked portable build. |
| `npm run build:win` | Builds the Windows package. |
| `npm run release:win` | Creates the release package and its SHA-256 checksum. |

## ✦ Technologies

- **Electron** — desktop application framework.
- **React** — user interface.
- **TypeScript** — application structure and type safety.
- **electron-vite** — development and build tooling.
- **Zustand** — state management.
- **aria2** — download engine.

## ✦ Safety and responsibility

NEXUS is an organization and automation tool. It **does not host, store, or distribute third-party files**. Downloads are performed from sources configured by the user.

Users are responsible for verifying file sources, respecting applicable rights, and downloading only content they are authorized to access.

## ✦ Credits

NEXUS is developed and maintained by **Edeer**.

The project builds upon the original launcher foundation created by **[glkmax](https://github.com/glkmax)**. Credit and appreciation go to the original author for the work that helped make NEXUS possible.

---

<p align="center">
  <strong>NEXUS</strong>
  <br />
  <sub>Organize. Install. Update.</sub>
</p>
