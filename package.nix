# SPDX-License-Identifier: AGPL-3.0-or-later
# Military School. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core, libsoup_3, glib-networking
, gsettings-desktop-schemas, python3, espeak-ng, procps, piper-tts }:

stdenv.mkDerivation {
  pname = "military-school";
  version = "1.0.0";
  src = lib.cleanSource ./.;
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection ];
  buildInputs = [ gjs gtk3 at-spi2-core libsoup_3 glib-networking gsettings-desktop-schemas
    gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  installPhase = ''
    runHook preInstall
    d=$out/share/military-school
    mkdir -p $d/www $d/linux $out/bin
    cp www/emergencies.js www/school.js www/drills.js www/sounds.js www/game.js www/draw.js $d/www/
    cp linux/main.js linux/makesounds.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/military-school <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/military-school
    install -Dm644 data/org.sona.MilitarySchool.desktop $out/share/applications/org.sona.MilitarySchool.desktop
    install -Dm644 data/org.sona.MilitarySchool.svg $out/share/icons/hicolor/scalable/apps/org.sona.MilitarySchool.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs ]} --set-default BP_PIPER ${piper-tts}/bin/piper)
  '';
  meta = {
    description = "Military School: school, field training, boot camp and an emergency guide, with quizzes and exams. An accessible audio game";
    license = lib.licenses.agpl3Plus;
    mainProgram = "military-school";
    platforms = lib.platforms.linux;
  };
}
