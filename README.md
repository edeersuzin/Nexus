# NEXUS

Launcher portátil para Windows adaptado a partir de um projeto-base de glkmax, com autorização do mantenedor, para a identidade NEXUS.

O objetivo é manter a experiência e os recursos do projeto-base:

- Instalação do jogo por plano de instalação configurável, com aria2, pausa/retomada, limite de velocidade, verificação de espaço e etapas pós-download.
- Catálogo de ports com releases, changelogs, pré-lançamentos, instalação, atualização, rollback e verificação SHA-256.
- Compatibilidade com repositórios GitHub e Gitea/Forgejo.
- Detecção de GPU, recomendação de port e estatísticas do PortWatch.
- Diferentes formas de iniciar cada port.
- Backup, restauração e importação de saves.
- Perfis gráficos compartilháveis entre ports.
- Interface em inglês e português brasileiro.
- Atualização automática do próprio launcher pelas Releases do repositório NEXUS (requer que o repositório seja público).

> O launcher não hospeda, armazena nem distribui arquivos do jogo. Os links e arquivos são obtidos das fontes configuradas pelo usuário; o uso e os direitos de download são responsabilidade do usuário.

## Requisitos

- Windows 10/11
- Node.js 22 ou superior
- npm (incluído no Node.js)

## Desenvolvimento

```powershell
npm install
npm run dev
```

## Testes e compilação

```powershell
npm run typecheck
npm run test
npm run test:e2e
npm run build:dir
npm run build:win
```

O pacote portátil é gerado em `dist/`. O executável é `NEXUS.exe`.

## Configuração dos downloads do jogo

O arquivo `resources/game/install.json` é específico de cada instalação e não é incluído no pacote por padrão. Consulte `resources/game/README.md` e `resources/game/LEIA-ME.md` para configurar seu próprio plano de instalação. O projeto não fornece links de arquivos do jogo.

## Ports

A lista de providers fica em `resources/providers/providers.json`. As instruções para adicionar ou ajustar ports estão em `resources/providers/README.md`, `resources/providers/LEIA-ME.md` e `docs/PROVIDERS.md`.

## Atualizações do NEXUS

O atualizador consulta as Releases de `edeersuzin/Nexus`, configurado em `src/main/self-update/plan.ts`. **Atenção:** o repositório está privado neste momento; o atualizador atual não possui autenticação para acessar Releases privadas. Para distribuir atualizações automáticas, torne o repositório público ou implemente autenticação segura antes de publicar a versão.

## Créditos e origem

Este projeto é uma adaptação de um projeto-base criado por `glkmax`. O código-base foi fornecido pelo usuário, que informou ter autorização do mantenedor para adaptar e redistribuir esta versão. Consulte o repositório original em https://github.com/glkmax.

A marca NEXUS e as alterações desta adaptação não representam o projeto original.
