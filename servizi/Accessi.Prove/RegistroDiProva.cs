using System.Collections.Concurrent;
using Microsoft.Extensions.Logging;

// Raccoglie le righe che il servizio scrive nel suo registro, così le prove possono leggerle.
public class RegistroDiProva : ILoggerProvider, ILogger
{
    public ConcurrentQueue<string> Righe { get; } = [];

    public ILogger CreateLogger(string categoria) => this;
    public IDisposable? BeginScope<T>(T stato) where T : notnull => null;
    public bool IsEnabled(LogLevel livello) => true;
    public void Dispose() { }

    public void Log<T>(LogLevel livello, EventId id, T stato, Exception? errore, Func<T, Exception?, string> scrivi) =>
        Righe.Enqueue($"{scrivi(stato, errore)} {errore}");
}
