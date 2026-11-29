@echo off
chcp 65001 >nul
title Divino Presente - Publicar no Firebase
cd /d "%~dp0"
echo.
echo  ==============================================
echo    Divino Presente - publicando no Firebase
echo  ==============================================
echo.
where npx >nul 2>nul
if errorlevel 1 (
  echo  [ERRO] Node.js nao encontrado. Instale em https://nodejs.org e rode de novo.
  pause
  exit /b 1
)
echo  0/3  Baixando a versao de PRODUCAO (ramo main) do GitHub...
git fetch
git checkout main
git pull
echo.
echo  1/3  Entrando na conta Google (vai abrir o navegador)...
echo       Escolha a conta lincolncorp@gmail.com e clique em Permitir.
echo.
call npx --yes firebase-tools@13 login
if errorlevel 1 goto erro
echo.
echo  2/3  Publicando regras de seguranca do banco e o app...
call npx --yes firebase-tools@13 deploy --only hosting:prod,firestore --project divino-presente
if errorlevel 1 goto erro
echo.
echo  3/3  Pronto! O app esta no ar em:
echo       https://divino-presente.web.app
echo.
start "" "https://divino-presente.web.app"
pause
exit /b 0
:erro
echo.
echo  [ERRO] Algo deu errado. Copie a mensagem acima e mande para o Claude.
pause
exit /b 1
