# Costruisce il servizio con gli strumenti completi di .NET, poi copia solo il risultato in un'immagine più piccola.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS costruzione
WORKDIR /app

# Prima solo l'elenco delle librerie: se non cambia, Docker non le riscarica.
COPY Accessi.csproj .
RUN dotnet restore

COPY . .
RUN dotnet publish --no-restore --output /pubblicato

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=costruzione /pubblicato .
# L'utente senza privilegi già pronto nell'immagine. Il servizio risponde sulla porta 8080.
USER $APP_UID
CMD ["dotnet", "Accessi.dll"]
