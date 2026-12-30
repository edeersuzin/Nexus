# Edeer Launcher

Launcher portátil para Windows baseado no projeto **Ignite**, adaptado com autorização do mantenedor para a identidade Edeer Launcher.

O objetivo é manter a experiência e os recursos do projeto-base:

- Instalação do jogo por plano de instalação configurável, com aria2, pausa/retomada, limite de velocidade, verificação de espaço e etapas pós-download.
- Catálogo de ports com releases, changelogs, pré-lançamentos, instalação, atualização, rollback e verificação SHA-256.
- Compatibilidade com repositórios GitHub e Gitea/Forgejo.
- Detecção de GPU, recomendação de port e estatísticas do PortWatch.
- Diferentes formas de iniciar cada port.
- Backup, restauração e importação de saves.
- Perfis gráficos compartilháveis entre ports.
- Interface em inglês e português brasileiro.
- Atualização automática do próprio launcher (fica desativada até configurar o repositório de releases do Edeer Launcher).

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

O pacote portátil é gerado em `dist/`. O executável é `EdeerLauncher.exe`.

## Configuração dos downloads do jogo

O arquivo `resources/game/install.json` é específico de cada instalação e não é incluído no pacote por padrão. Consulte `resources/game/README.md` e `resources/game/LEIA-ME.md` para configurar seu próprio plano de instalação. O projeto não fornece links de arquivos do jogo.

## Ports

A lista de providers fica em `resources/providers/providers.json`. As instruções para adicionar ou ajustar ports estão em `resources/providers/README.md`, `resources/providers/LEIA-ME.md` e `docs/PROVIDERS.md`.

## Atualizações do Edeer Launcher

Antes de publicar uma versão, substitua `SEU-USUARIO/EdeerLauncher` em `src/main/self-update/plan.ts` com o repositório GitHub do Edeer Launcher. Até isso ser feito, o app não consulta nem baixa releases do repositório original do Ignite.

## Créditos e origem

Este projeto é uma adaptação do **Ignite**, criado por `glkmax`. O código-base foi fornecido pelo usuário, que informou ter autorização do mantenedor para adaptar e redistribuir esta versão. Consulte o repositório original em https://github.com/glkmax/Ignite.

A marca Edeer Launcher e as alterações desta adaptação não representam o projeto original.
