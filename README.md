# NEXUS

<p align="center">
  <strong>Seu espaço para instalar, organizar e manter seus ports em um só lugar.</strong>
  <br />
  Um launcher portátil para Windows, com downloads gerenciados, catálogo de versões e atualização automática.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011-8B5CF6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows 10 e 11" />
  <img src="https://img.shields.io/badge/Electron-Desktop-06B6D4?style=for-the-badge&logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19-EC4899?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-7-6366F1?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">
  <a href="https://github.com/edeersuzin/Nexus/releases/latest">Baixar versão mais recente</a>
  ·
  <a href="https://github.com/edeersuzin/Nexus/issues">Reportar problema</a>
</p>

---

## ✦ Sobre o NEXUS

O **NEXUS** é um launcher portátil para Windows criado para centralizar o gerenciamento de instalações, ports e atualizações em uma interface simples e moderna.

A proposta é deixar as tarefas do dia a dia em um só lugar: acompanhar downloads, escolher versões, manter seus ports organizados, gerenciar saves e atualizar o próprio launcher.

## ✦ Recursos

| Recurso | Descrição |
| --- | --- |
| **Gerenciador de downloads** | Acompanhe velocidade, progresso e estado do download, com suporte a pausa e retomada. |
| **Instalação configurável** | Execute etapas de download, extração, movimentação e limpeza definidas no seu próprio plano de instalação. |
| **Catálogo de ports** | Consulte versões, changelogs e pré-lançamentos publicados nos repositórios configurados. |
| **Gerenciamento de versões** | Instale, atualize ou reverta ports, com verificação de integridade SHA-256. |
| **Múltiplas fontes** | Suporte a repositórios GitHub e Gitea/Forgejo. |
| **Detecção de hardware** | Identificação da GPU para organizar as opções compatíveis e apresentar recomendações disponíveis. |
| **Gerenciamento de saves** | Faça backups, restaure ou importe saves de outras instalações. |
| **Perfis gráficos** | Salve configurações em perfis e aplique opções compatíveis entre ports. |
| **Atualização automática** | Verifique novas versões do NEXUS e atualize o launcher preservando seus dados. |
| **Dois idiomas** | Interface disponível em português brasileiro e inglês. |

## ✦ Instalação

1. Acesse a página de [Releases](https://github.com/edeersuzin/Nexus/releases/latest).
2. Baixe o arquivo portátil `NEXUS-<versão>-win-x64.zip).
3. Extraia o conteúdo para uma pasta com permissão de escrita.
4. Execute `NEXUS.exe`.

> **Dica:** evite extrair o launcher dentro de `Program Files`. Use uma pasta própria, como `D:\Apps\NEXUS`.

## ✦ Configuração

### Plano de instalação

O plano de instalação é definido localmente em:

```text
resources/
└── game/
    └── install.json
```

Esse arquivo é específico de cada instalação e não é incluído no pacote portátil por padrão. Para entender o formato e configurar seu próprio plano, consulte:

- [Guia de configuração](resources/game/README.md)
- [Guia em português](resources/game/LEIA-ME.md)

O NEXUS não fornece links nem arquivos de instalação. Cada usuário configura suas próprias fontes e é responsável por verificar a origem e os direitos de uso dos arquivos baixados.

### Catálogo de ports

As fontes do catálogo são configuradas em:

```text
resources/
└── providers/
    └── providers.json
```

Consulte a documentação para conhecer a estrutura dos providers:

- [Documentação de providers](docs/PROVIDERS.md)
- [Guia de providers](resources/providers/README.md)
- [Guia em português](resources/providers/LEIA-ME.md)

## ✦ Desenvolvimento

### Requisitos

- Windows 10 ou 11
- [Node.js 22 ou superior](https://nodejs.org/)
- npm

### Preparar o ambiente

Clone o repositório e instale as dependências:

```powershell
git clone https://github.com/edeersuzin/Nexus.git
cd Nexus
npm install
npm run dev
```

### Scripts disponíveis

| Comando | Ação |
| --- | --- |
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run typecheck` | Verifica os tipos TypeScript. |
| `npm run test` | Executa os testes unitários. |
| `npm run test:e2e` | Executa os testes end-to-end. |
| `npm run build` | Compila a aplicação. |
| `npm run build:dir` | Gera a versão portátil descompactada. |
| `npm run build:win` | Gera o pacote para Windows. |
| `npm run release:win` | Gera o pacote de release e seu checksum SHA-256. |

## ✦ Tecnologias

- **Electron** — aplicação desktop.
- **React** — interface.
- **TypeScript** — tipagem e estrutura do código.
- **electron-vite** — desenvolvimento e build.
- **Zustand** — gerenciamento de estado.
- **aria2** — mecanismo de download.

## ✦ Segurança e responsabilidade

O NEXUS funciona como uma ferramenta de organização e automação. Ele **não hospeda, armazena ou distribui arquivos de terceiros**. Os downloads são realizados a partir das fontes configuradas pelo usuário.

O usuário é responsável por verificar a procedência dos arquivos, respeitar os direitos aplicáveis e utilizar apenas conteúdos que tenha autorização para baixar.

## ✦ Créditos

O NEXUS foi desenvolvido por **Edeer**, a partir de uma base de projeto utilizada com autorização de seu mantenedor. A identidade visual, as adaptações e a evolução desta versão são mantidas separadamente.

---

<p align="center">
  <strong>NEXUS</strong>
  <br />
  <sub>Organize. Instale. Atualize.</sub>
</p>
