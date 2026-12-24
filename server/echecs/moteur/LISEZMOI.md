# Moteurs de Boum Échecs (licence GPL 3)

- `stockfish-19/` : source de Stockfish 19 avec le réseau léger de stockfish.js
  (github.com/nmrugg/stockfish.js ; `uci.cpp`, `uci.h` et `main.cpp` viennent de la version officielle sf_19).
  Compilé par `Dockerfile.server`, c'est lui qui tourne en ligne : ~55 Mo de mémoire.
  À 60 ms par coup, il bat Stockfish 11 par 43 victoires, 13 nulles et 4 défaites.
- `stockfish-19-lite-single.*` : version WebAssembly (~100 Mo), utilisée en secours quand
  le binaire `stockfish` n'est pas compilé (développement sur ton PC).
