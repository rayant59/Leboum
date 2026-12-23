# Moteurs de Boum Échecs (licence GPL 3)

- `stockfish-11/` : source de Stockfish 11 (github.com/official-stockfish/Stockfish, tag sf_11).
  Compilé par `Dockerfile.server`, c'est lui qui tourne en ligne : ~20 Mo de mémoire.
  Deux modifications pour la mémoire : table des pions 131072 → 8192 (`pawns.h`) et Hash 4 Mo
  par défaut (`ucioption.cpp`).
- `stockfish-19-lite-single.*` : version WebAssembly (~100 Mo), utilisée en secours quand
  le binaire `stockfish` n'est pas compilé (développement sur ton PC).
