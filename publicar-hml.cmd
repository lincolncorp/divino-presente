@echo off
chcp 65001 >nul
title Divino Presente - Publicar HOMOLOGACAO
cd /d "%~dp0"
echo.
echo  ==============================================
echo    Divino Presente - HOMOLOGACAO (teste)
echo  ==============================================
echo.
where npx >nul 2>nul
if errorlevel 1 (
  echo  [ERRO] Node.js nao encontrado. Instale em https://nodejs.org e rode de novo.
  pause
  exit /b 1
)
echo  0/3  Baixando a versao de TESTE (ramo homologacao, nesta pasta) do GitHub...
git pull
echo.
echo  1/3  Entrando na conta Google (vai abrir o navegador)...
echo       Escolha a conta lincolncorp@gmail.com e clique em Permitir.
echo.
call npx --yes firebase-tools@13 login
if errorlevel 1 goto erro
echo.
echo  2/3  Publicando SO o site de teste (producao e banco nao sao tocados)...
call npx --yes firebase-tools@13 hosting:sites:create divino-presente-hml --project divino-presente >nul 2>nul
call npx --yes firebase-tools@13 deploy --only hosting:hml --project divino-presente
if errorlevel 1 goto erro
echo.
echo  3/3  Pronto! O site de TESTE esta em:
echo       https://divino-presente-hml.web.app
echo.
start "" "https://divino-presente-hml.web.app"
pause
exit /b 0
:erro
echo.
echo  [ERRO] Algo deu errado. Copie a mensagem acima e mande para o Claude.
pause
exit /b 1
