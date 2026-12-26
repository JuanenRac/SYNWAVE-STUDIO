<!-- =============================================================================
SYNWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/SYNWAVE_BANNER.svg" alt="SYNWAVE-STUDIO banner" width="100%">
</p>

# SYNWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <b>Português</b>
</p>

**A aplicação web para configurar e operar o SYNWAVE a partir de um computador.**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**Estado real:** Este repositório está numa fase inicial. Em bancada, funciona num Raspberry Pi Compute Module 5 junto ao SYNWAVE-SERVER. A parte de rádio é simulada: não há FPGA, andar de RF nem emissor, e nada é transmitido.

---

## 📋 Resumo

| | |
|---|---|
| Versão | `0.1.6` |
| Maturidade | Funcional |
| Tecnologia | React 19, TypeScript, Vite |
| Destino | Navegador web |
| Licença | GPL-3.0-or-later |
| Testes | 509 (`vitest`) |

## 📡 O que é

A aplicação web para configurar e operar o SYNWAVE a partir de um computador.

O SYNWAVE é um projeto de emissor e excitador digital FM (87-108 MHz) e DAB (174-230 MHz) com saída RF de baixo nível para amplificadores externos. São objetivos de desenho, não valores medidos.

## 🧩 Arquitetura

<p align="center">
  <img src="images/architecture.svg" alt="Arquitetura" width="100%">
</p>

Só fala com o SYNWAVE-SERVER. Não consegue ativar RF sozinha: a permissão é decidida pelo servidor e, em última instância, pelo hardware.

### Verificar as transferências

Os pacotes de cada versão publicada são assinados com Ed25519. A chave pública é [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem) e os passos para verificar uma transferência estão em [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md) (em inglês).

## 🔧 O que existe hoje

Um primeiro Studio sobre a API em rascunho do SYNWAVE-SERVER, experimentado contra o seu subsistema simulado: acesso com token ou com utilizador e palavra-passe (código de uso único opcional), utilizadores e funções, auditoria e cópias de segurança do servidor, apresentando só o que a função do utilizador pode fazer, painel com qualidade e frescura da telemetria, alarmes com reconhecimento e limpeza de avarias retidas, pedido de silêncio de RF, eventos e a transação de configuração com as suas guardas, em oito idiomas. Um cabeçalho permanente fica sempre à vista, com um painel de estado do emissor (estado, condição de RF, resumo da telemetria que avisa quando as leituras são antigas, e alarmes ativos), e o pedido de silêncio de RF está sempre à mão. Um teste de contrato verifica que cada rota, corpo e código de erro usado pelo cliente consta do contrato do SYNWAVE-CORE e do cliente TypeScript do SYNWAVE-SDK. Tem vinte temas, claros, escuros e de alto contraste (o principal com o branco, prata, vermelho e preto do logótipo), e pode seguir a definição do sistema; um tema só muda cores. O painel de estado mostra se o silêncio foi pedido, confirmado por uma leitura ou não confirmado. A um administrador, a área de Manutenção oferece a atualização dos programas a partir do GitHub ou de um pacote assinado, vias desligadas por omissão no servidor. A área Programação mostra a grelha, o que está em vigor, as próximas alterações e uma sobreposição manual. O painel de estado mostra também a referência de tempo e o bloqueio «apenas local», as atualizações confirmam-se duas vezes e podem ser agendadas, um administrador vê a informação, o registo e o diagnóstico do servidor, e há uma área de ajuda. A área Analisador mostra o que o analisador de RF recebeu, com níveis relativos e não calibrados, e a área Alarmes mostra os canais de aviso do servidor. Parte do menu continua vazia. A área RF pede o armamento e a ativação do emissor simulado, e Parar está em todas as áreas. Vão apenas para um supervisor simulado, estão desligados salvo se o servidor os ativar e pedem confirmação; nada é transmitido. Como o pôr a funcionar está em docs/USAGE.md. A área de emissão edita um multiplex DAB com a sua capacidade guarda-o num ficheiro e, com um servidor preparado, aplica-o após confirmação ao serviço simulado da cadeia DAB, podendo voltar ao anterior; as áreas de PA e alimentação mostram as leituras em direto, por agora simuladas, com medidores, gráficos e o histórico do servidor. As áreas FM e DAB mostram cada canal tal como o servidor o comunica (níveis, espetro MPX, piloto e RDS; ensemble, serviços, capacidade, ETI e EDI), e a área Definições altera todas as definições do catálogo do servidor com procura, confirmação e anulação; por agora os valores são simulados e assim marcados. A área Analisador tem também um espetro e uma cascata em direto, com zoom, dois marcadores, pausa, retenção de máximos, média, nomes de banda e exportação PNG e CSV, e lista os sinais encontrados, com a constelação e a resposta ao impulso DAB quando o analisador as dá; experimentado apenas com dados sintéticos.

As definições RDS são apresentadas em quatro níveis que cada utilizador escolhe (básico, intermédio, avançado, completo), com predefinições, horário semanal e fontes de dados; a área PA define o nível de saída conforme a hora, também em quatro níveis. A área de emissão edita o múltiplex das rádios pela internet (serviços, subcanais, saídas e funções, cada uma com o seu interruptor). Nada disto foi experimentado com um recetor ou um transmissor. O Studio aplica também as definições de rede da cadeia DAB e das rádios pela internet, onde uma estação pode receber o áudio de um codificador externo. A área Analisador desenha os espetros face às suas máscaras, enumera os emissores identificados e define os limites que dão alarme. A página Todas as saídas mostra as 8 saídas FM e as 4 DAB e liga ou desliga cada uma, sobre um servidor simulado.

## 📸 Capturas de ecrã

Obtidas do Studio em execução contra o SYNWAVE-SERVER com o seu subsistema simulado: todos os valores são simulados, não são medições de hardware. `tools/screenshots.mjs` (workflow `Screenshots`) volta a obtê-las.

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Início de sessão com um token" width="80%">
  <br>
  <sub>Início de sessão com um token</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Painel: estado do emissor e telemetria (simulados)" width="90%">
  <br>
  <sub>Painel: estado do emissor e telemetria (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="Processador de áudio: medidores de entrada e de saída, escuta e todos os andares (sinal simulado)" width="90%">
  <br>
  <sub>Processador de áudio: medidores de entrada e de saída, escuta e todos os andares (sinal simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="Grelha de horários: uma semana de programas inventados" width="90%">
  <br>
  <sub>Grelha de horários: uma semana de programas inventados</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="Espetro e cascata em direto do analisador de RF (sinal simulado, níveis não calibrados)" width="90%">
  <br>
  <sub>Espetro e cascata em direto do analisador de RF (sinal simulado, níveis não calibrados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="Painel com falhas simuladas: alarmes e RF silenciada por uma falha" width="90%">
  <br>
  <sub>Painel com falhas simuladas: alarmes e RF silenciada por uma falha</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="Alarmes e eventos (simulados)" width="90%">
  <br>
  <sub>Alarmes e eventos (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="Pedido para silenciar a RF, com confirmação" width="90%">
  <br>
  <sub>Pedido para silenciar a RF, com confirmação</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="Estações em fluxo de um multiplex DAB+: capacidade, vúmetros e o codificador de cada cartão (tons de teste, apenas software)" width="90%">
  <br>
  <sub>Estações em fluxo de um multiplex DAB+: capacidade, vúmetros e o codificador de cada cartão (tons de teste, apenas software)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="Edição de uma estação: a escolha do codificador e as opções que suporta" width="70%">
  <br>
  <sub>Edição de uma estação: a escolha do codificador e as opções que suporta</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="As estações num ecrã estreito" width="40%">
  <br>
  <sub>As estações num ecrã estreito</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="Transação de configuração, antes de confirmar" width="90%">
  <br>
  <sub>Transação de configuração, antes de confirmar</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="Transação de configuração concluída" width="90%">
  <br>
  <sub>Transação de configuração concluída</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="Editor do multiplex DAB: subcanais, serviços e capacidade" width="90%">
  <br>
  <sub>Editor do multiplex DAB: subcanais, serviços e capacidade</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="Painel FM: níveis, espetro MPX, piloto e RDS (simulado)" width="90%">
  <br>
  <sub>Painel FM: níveis, espetro MPX, piloto e RDS (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="Painel DAB: ensemble, serviços, capacidade, ETI e EDI (simulado)" width="90%">
  <br>
  <sub>Painel DAB: ensemble, serviços, capacidade, ETI e EDI (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="Definições geradas a partir do catálogo do servidor, com procura" width="90%">
  <br>
  <sub>Definições geradas a partir do catálogo do servidor, com procura</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="Configuração, separador Servidor (administrador): as definições do servidor, com a duração da sessão" width="90%">
  <br>
  <sub>Configuração, separador Servidor (administrador): as definições do servidor, com a duração da sessão</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="Validação: a verificação prévia do servidor, condição a condição (simulada)" width="90%">
  <br>
  <sub>Validação: a verificação prévia do servidor, condição a condição (simulada)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="Sincronização: a referência de tempo e o tempo restante sem ela (simulado)" width="90%">
  <br>
  <sub>Sincronização: a referência de tempo e o tempo restante sem ela (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="Rede: descoberta e emparelhamento de telemóveis, serviço de estações, destinos EDI" width="90%">
  <br>
  <sub>Rede: descoberta e emparelhamento de telemóveis, serviço de estações, destinos EDI</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="Acerca de: versões, serviços e ligações" width="90%">
  <br>
  <sub>Acerca de: versões, serviços e ligações</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="Painel do amplificador: potência, ROE, temperaturas e ventoinhas (simulados)" width="90%">
  <br>
  <sub>Painel do amplificador: potência, ROE, temperaturas e ventoinhas (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="Painel de alimentação: tensões, correntes e consumos (simulados)" width="90%">
  <br>
  <sub>Painel de alimentação: tensões, correntes e consumos (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="Painel num ecrã estreito (simulado)" width="40%">
  <br>
  <sub>Painel num ecrã estreito (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="Início de sessão com utilizador e palavra-passe" width="80%">
  <br>
  <sub>Início de sessão com utilizador e palavra-passe</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="Segurança: a própria conta, os utilizadores com as suas funções e o registo de auditoria (horas tapadas)" width="90%">
  <br>
  <sub>Segurança: a própria conta, os utilizadores com as suas funções e o registo de auditoria (horas tapadas)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Ativar a verificação em dois passos (o código QR e o segredo estão tapados)" width="90%">
  <br>
  <sub>Ativar a verificação em dois passos (o código QR e o segredo estão tapados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Códigos de recuperação, mostrados uma única vez (aqui tapados)" width="90%">
  <br>
  <sub>Códigos de recuperação, mostrados uma única vez (aqui tapados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="Manutenção: um pacote assinado, verificado e à espera (atualização simulada, pacote criado para a captura) e a cópia de segurança" width="90%">
  <br>
  <sub>Manutenção: um pacote assinado, verificado e à espera (atualização simulada, pacote criado para a captura) e a cópia de segurança</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="Painel no tema claro da marca (simulado)" width="90%">
  <br>
  <sub>Painel no tema claro da marca (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Painel no tema Midnight (simulado)" width="90%">
  <br>
  <sub>Painel no tema Midnight (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Painel no tema escuro de alto contraste (simulado)" width="90%">
  <br>
  <sub>Painel no tema escuro de alto contraste (simulado)</sub>
</p>

## 📊 Estado do projeto

| Item | Estado |
|---|---|
| Estrutura, testes e CI | 🟡 |
| Funcionalidades | 🟡 |
| Validação em hardware real | 🟡 |

🟡 iniciado, 💡 previsto, 🔴 por fazer.

## 📂 Estrutura do repositório

```text
SYNWAVE-STUDIO/
├── .github/
│       # Fluxos de trabalho e modelos
├── docs/
│       # Documentação e fontes das figuras
├── images/
│       # Banner, ícone e figuras
├── public/
│       # Ficheiros estáticos
├── src/
│       # Código-fonte
├── tools/
│       # Ferramentas e validador
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # Este documento em oito idiomas
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # Contribuição, conduta, segurança e apoio
├── .gitattributes, .gitignore
│       # Definições do Git
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # Configuração de compilação
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # Lançadores para compilar, testar e executar
├── CHANGELOG.md
│       # Histórico de alterações
├── index.html
│       # Página de entrada
├── LICENSE
│       # Texto da licença
└── synwave.project.json
        # Manifesto do projeto
```

<p align="center">
  <img src="images/repository-structure.svg" alt="Estrutura do repositório" width="100%">
</p>

## 🚀 Primeiros passos

Verifique o repositório e depois compile e teste. As compilações também correm no GitHub Actions.

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ Segurança

Nada emite por omissão. Armar é distinto de configurar, a inibição de RF por hardware, independente, tem a última palavra, e um valor desatualizado ou em falta é desconhecido, nunca bom. Emitir exige licença na maioria dos países.

## 🔗 Repositórios relacionados

**SYNWAVE** é composto por repositórios independentes. Cada um tem a sua versão, os seus testes e o seu README; esta é a família completa:

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - O modelo comum do SYNWAVE: os contratos e definições em que os outros repositórios assentam.
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - A documentação pública do SYNWAVE e as ferramentas que desenham a marca e escrevem os README de todos os repositórios.
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - O servidor do SYNWAVE: o ponto único com que os clientes falam para a API, o estado e a orquestração.
* **SYNWAVE-STUDIO** (este repositório) - A aplicação web para configurar e operar o SYNWAVE a partir de um computador.
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - A consola local do equipamento, num ecrã tátil ESP32-P4.
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - Um painel autónomo para a bancada ou a parede: um ecrã tátil ESP32-P4 de 10,1 polegadas que funciona sozinho e chega ao servidor por Ethernet ou Wi-Fi.
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - A aplicação Android para supervisionar e controlar o SYNWAVE a partir de um telemóvel ou tablet.
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - A aplicação para iPhone para supervisionar e controlar o SYNWAVE, uma adaptação da versão Android.
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - A aplicação Wear OS para alertas e um resumo breve do estado no pulso.
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - Ingestão de média: fontes, buffers, reamostragem e metadados antes da codificação.
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - Os motores de codificação do SYNWAVE, desenvolvidos pelo projeto.
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - Multiplexagem conforme a norma de difusão, para FM e DAB.
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - Planeamento e coordenação dos serviços no ar: perfis, continuidade e comutação em falha.
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - A fronteira entre os serviços e o hardware: abstração, controladores e supervisão.
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - O desenho da FPGA: a parte de tempo real do caminho do sinal e as suas proteções em hardware.
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - Controlo de RF: perfis, permissão para emitir, dados de calibração e telemetria.
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - Aquisição e medição sobre uma amostra acoplada do sinal de saída.
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - Os ficheiros de desenho da placa de suporte: conversores, relógios, RF de baixo nível e encravamento.
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - O desenho de andares de potência FM e DAB separados, com filtros e arrefecimento.
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - O desenho das fontes, da distribuição em corrente contínua, das proteções e da ordem de arranque.
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - O firmware dos controladores dos módulos: andares de potência, fontes e supervisor auxiliar.
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - A imagem Linux do módulo de computação, com serviços, atualização e recuperação.
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - Entrega: empacotamento, assinatura, listas de componentes, instalação e reversão.
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - Ferramentas de desenvolvimento: validadores, diagnóstico, análise de registos e apoios de laboratório.
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - Simuladores, vetores de conformidade e bancadas de ensaio para todo o ecossistema.
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - Bibliotecas cliente para programas que usam a API pública do SYNWAVE.
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - Encontra, instala e atualiza os repositórios SYNWAVE num computador, um projeto de cada vez, na linha de comandos ou numa janela em oito idiomas.

## 👤 Autor

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 Licença

Consulte [LICENSE](LICENSE) (GPL-3.0-or-later).
