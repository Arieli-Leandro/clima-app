# 🌦️ Clima App

Aplicativo móvel de previsão do tempo desenvolvido em **React Native com Expo**, criado na disciplina de **Oficina de Integração 1** da Universidade Tecnológica Federal do Paraná (UTFPR), câmpus Apucarana.

O projeto parte da **engenharia reversa** de uma solução de referência do mercado (Simepar): as funcionalidades observadas foram transformadas em requisitos e reimplementadas com tecnologias abertas.

## ✨ Funcionalidades

- **Condições atuais:** cidade, país, ícone, temperatura, descrição do clima, sensação térmica, umidade e velocidade do vento.
- **Previsão por hora:** próximas 24 horas, com horário, ícone, probabilidade de chuva e temperatura.
- **Previsão de 7 dias:** nome do dia, ícone, probabilidade de chuva, temperatura máxima e mínima.
- **Busca de cidades:** pesquisa por nome, com até 8 resultados.
- **Localização do dispositivo:** botão "Usar minha localização" com permissão e leitura do GPS.
- **Atualização:** puxar a tela para recarregar e botão "Tentar novamente" em caso de erro.
- **Tema escuro** com identidade visual consistente entre as telas.
- **Aviso de risco:** a tela inicial avisa quando a previsão das próximas 24 horas mostra tempestade, rajadas ou chuva forte, usando as faixas de aviso do INMET.
- **Preparar (funciona sem internet):** checklist "Se prepare" com barra de progresso, modo "Alerta chegou" com ações rápidas, telefones úteis com botão de ligar e instrução para receber alertas por SMS (CEP para 40199).

## 📱 Telas

| Tela inicial | Por hora | Próximos dias | Cidades |
|:---:|:---:|:---:|:---:|
| ![Tela inicial](https://github.com/Arieli-Leandro/clima-app/blob/master/img_aplicativo/Tela%201%20-%20clima%20app.png) | ![Por hora](https://github.com/Arieli-Leandro/clima-app/blob/master/img_aplicativo/Tela%202%20-%20clima%20app.png) | ![Próximos dias](https://github.com/Arieli-Leandro/clima-app/blob/master/img_aplicativo/Tela%203%20-%20clima%20app.png) | ![Cidades](https://github.com/Arieli-Leandro/clima-app/blob/master/img_aplicativo/Tela%204%20-%20clima%20app.png) |

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| JavaScript, React Native e Expo | Desenvolvimento do aplicativo multiplataforma |
| Expo Router | Navegação entre as telas |
| Expo Location | Permissão de localização, coordenadas do dispositivo e geocodificação reversa |
| React Context API | Estado global (`WeatherContext` e hook `useWeather()`) |
| Open-Meteo (previsão e geocodificação) | Dados meteorológicos e busca de cidades, sem chave de API |
| Ionicons (`@expo/vector-icons`) | Ícones das condições do tempo |
| react-native-safe-area-context | Respeito às áreas seguras do dispositivo |
| Jest | Testes de unidade |

## 🗂️ Arquitetura

O código é organizado em camadas, separando interface, estado, acesso a serviços externos e funções utilitárias:

```
src/
├── screens/     # HomeScreen, HourlyScreen, DailyScreen, SearchScreen
├── context/     # WeatherContext (location, weather, loading, error, refresh, load, locateMe)
├── services/    # weatherApi.js (fetchWeather e searchCities)
└── utils/       # weather.js, dayName.js (+ dayName.test.js) e theme.js
```

- **Telas:** exibem os dados e capturam as ações do usuário.
- **Contexto:** centraliza o estado e o expõe pelo hook `useWeather()`.
- **Serviços:** fazem as requisições HTTP à Open-Meteo (uma única requisição traz dados atuais, horários e diários, com `timezone=auto`).
- **Utilitários:** tradução dos códigos meteorológicos WMO em texto e ícones, nomes dos dias da semana e paleta de cores.

## 🚀 Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS) e npm
- Aplicativo **Expo Go** no celular (Android ou iOS) ou um emulador configurado
- Computador e celular na **mesma rede Wi-Fi**

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/Arieli-Leandro/clima-app.git
cd clima-app

# 2. Instale as dependências
npm install

# 3. Inicie o projeto
npx expo start
```

Depois, leia o QR Code exibido no terminal com o **Expo Go** (Android) ou com a câmera (iOS). Para usar um emulador, pressione `a` (Android) ou `i` (iOS) no terminal.

> Para usar a opção "Usar minha localização", permita o acesso à localização quando o aplicativo solicitar e mantenha o GPS ligado.

## 🧪 Testes

Os testes de unidade usam o **Jest** e cobrem a função `dayName`, a função `describeWeather`, o aviso de risco (`risco.js`), o progresso do checklist e os dados das cidades.

```bash
npm test
```

Para rodar a análise do temporal de 21/09/2026 em Apucarana (compara a previsão arquivada da Open-Meteo com o aviso do app e salva um CSV em `resultados/`):

```bash
npm run analise
```

## 🏙️ Dados das cidades

- Cada cidade tem um arquivo JSON em `src/data/cidades/` (por exemplo, `apucarana.json`) com contatos, checklist e ações de alerta.
- Para adicionar uma cidade, basta criar o JSON e registrá-lo em `src/data/cidades/index.js`.
- O campo `pontos` fica reservado para o mapa de lugares seguros da próxima versão.
- Telefones marcados com `[CONFIRMAR]` ainda precisam ser conferidos.

## 🔎 Fluxo de funcionamento

1. Ao abrir, o app carrega o clima da cidade padrão (**São Paulo**).
2. O usuário pode buscar outra cidade ou usar a própria localização.
3. `fetchWeather` consulta a Open-Meteo e devolve dados atuais, horários e dos próximos 7 dias.
4. As telas consomem os dados pelo contexto, com temperaturas arredondadas e códigos WMO traduzidos para texto e ícone.

## 🔭 Próximos passos

- Ampliar os testes de unidade (`describeWeather` e normalização dos dados da API).
- Cidades favoritas e histórico de buscas.
- Escolha de unidades de medida (°C/°F, km/h/mph).
- Cache local para consulta sem conexão.
- Novos indicadores (índice UV, pressão, nascer e pôr do sol) e alertas meteorológicos.

## 👥 Autoras

- Arieli Leandro Gutierres
- Maria Eduarda Cardoso de Oliveira
- Mayane Rye Aomoto Ioaoka

Projeto acadêmico desenvolvido na **UTFPR – Apucarana** (2026).

## 🌐 Créditos

Dados meteorológicos e de geocodificação fornecidos pela [Open-Meteo](https://open-meteo.com/).
