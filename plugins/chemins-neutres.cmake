# BUG-038 : lu par chaque module C++ de l'appli Android, voir chemins-neutres.js.
# CHEMINS_NEUTRES : liste « dossier=nom neutre ». CMake met lui-même les guillemets qu'il faut
# quand un dossier contient une espace ; passés par Gradle sous Windows, ils se perdent.
foreach(chemin IN LISTS CHEMINS_NEUTRES)
  add_compile_options("-ffile-prefix-map=${chemin}")
endforeach()
