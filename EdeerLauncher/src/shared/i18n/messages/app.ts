/** Textos: área "app". `ptBR` precisa ter as mesmas chaves e parâmetros que `en`. */
export const en = {
  unconfigured: "This launcher doesn't have a game link set up yet.",
  sizeApprox: (size: string, exact: boolean) => `${exact ? '' : 'about '}${size}`,
  readyToInstallSize: (size: string) => `Ready to install: ${size} for the game alone; ports and shader cache take extra space.`,
  readyToInstall: 'Ready to install. You pick the location and folder name before the download.',
  resolving: 'Finding peers sharing the game and reading the file list.',
  downloadedOf: (done: string) => `${done} downloaded.`,
  downloading: 'Downloading.',
  paused: 'Paused. Resumes where it left off.',
  finishing: 'Finishing installation.',
  updateAvailable: (name: string, tag: string | null) => `New ${name} version: ${tag}. Update whenever you like.`,
  usingGameIn: (dir: string) => `Using the game in ${dir}`,
  installedIn: (dir: string) => `Installed in ${dir}`,
  downloadStopped: 'The download stopped.',
  repairing: (done: string | null) => (done ? `Repairing the game: ${done} checked or downloaded.` : 'Repairing the game.'),
  repairPaused: (done: string | null) => (done ? `Repair paused at ${done}.` : 'Repair paused.')
}

export const ptBR: typeof en = {
  unconfigured: 'O link do jogo ainda não foi configurado neste launcher.',
  sizeApprox: (size: string, exact: boolean) => `${exact ? '' : 'cerca de '}${size}`,
  readyToInstallSize: (size: string) => `Pronto para instalar: ${size} só do jogo; ports e cache de shaders ocupam espaço à parte.`,
  readyToInstall: 'Pronto para instalar. Você escolhe o local e o nome da pasta antes do download.',
  resolving: 'Encontrando quem compartilha o jogo e lendo a lista de arquivos.',
  downloadedOf: (done: string) => `${done} baixados.`,
  downloading: 'Baixando.',
  paused: 'Pausado. Continua de onde parou.',
  finishing: 'Finalizando a instalação.',
  updateAvailable: (name: string, tag: string | null) => `Nova versão de ${name}: ${tag}. Atualize quando quiser.`,
  usingGameIn: (dir: string) => `Usando o jogo em ${dir}`,
  installedIn: (dir: string) => `Instalado em ${dir}`,
  downloadStopped: 'O download parou.',
  repairing: (done: string | null) => (done ? `Reparando o jogo: ${done} conferidos ou baixados.` : 'Reparando o jogo.'),
  repairPaused: (done: string | null) => (done ? `Reparo pausado em ${done}.` : 'Reparo pausado.')
}
