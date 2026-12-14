/*
 * LE MOTEUR DES BRUITAGES (2026-12-14) — l'algorithme de sfxr (DrPetter, domaine
 * public), réécrit pour le Studio. Des réglages entre 0 et 1 (ou -1 et 1) donnent
 * un son : une onde (carrée, en dents de scie, sinus, bruit), une enveloppe
 * (attaque, maintien, percussion, chute), la hauteur qui glisse, le vibrato,
 * l'arpège, deux filtres, le déphaseur, la répétition.
 *   Sfxr.defaut()            → des réglages neutres
 *   Sfxr.modele('piece')     → piece, laser, explosion, bonus, coup, saut, bip, hasard
 *   Sfxr.muter(r)            → un voisin
 *   Sfxr.echantillons(r)     → Float32Array à 44 100 Hz
 *   Sfxr.wav(r)              → un WAV 16 bits, en data:audio/wav;base64
 * Le hasard peut avoir une graine (Sfxr.graine(n)) : les bancs refont le même son.
 */
(function () {
    'use strict';
    var graine = null;
    function hasard() { if (graine === null) return Math.random(); graine = (graine * 1664525 + 1013904223) % 4294967296; return graine / 4294967296; }
    function rnd(x) { return hasard() * x; }
    function oui() { return hasard() < 0.5; }
    function defaut() {
        return { onde: 0, freq: 0.3, freqMin: 0, glisse: 0, glisse2: 0, rapport: 0, rapportGlisse: 0, vibrato: 0, vibratoVitesse: 0,
                 attaque: 0, maintien: 0.3, percussion: 0, chute: 0.4, passeBas: 1, passeBasGlisse: 0, resonance: 0, passeHaut: 0, passeHautGlisse: 0,
                 dephasage: 0, dephasageGlisse: 0, repetition: 0, arpege: 0, arpegeVitesse: 0, volume: 0.5 };
    }
    function modele(nom) {
        var r = defaut();
        switch (nom) {
            case 'piece': r.freq = 0.4 + rnd(0.5); r.maintien = rnd(0.1); r.chute = 0.1 + rnd(0.4); r.percussion = 0.3 + rnd(0.3);
                if (oui()) { r.arpegeVitesse = 0.5 + rnd(0.2); r.arpege = 0.2 + rnd(0.4); } break;
            case 'laser': r.onde = Math.floor(rnd(3)); if (r.onde === 2 && oui()) r.onde = Math.floor(rnd(2));
                r.freq = 0.5 + rnd(0.5); r.freqMin = Math.max(0.2, r.freq - 0.2 - rnd(0.6)); r.glisse = -0.15 - rnd(0.2);
                if (rnd(3) < 1) { r.freq = 0.3 + rnd(0.6); r.freqMin = rnd(0.1); r.glisse = -0.35 - rnd(0.3); }
                if (oui()) { r.rapport = rnd(0.5); r.rapportGlisse = rnd(0.2); } else { r.rapport = 0.4 + rnd(0.5); r.rapportGlisse = -rnd(0.7); }
                r.maintien = 0.1 + rnd(0.2); r.chute = rnd(0.4); if (oui()) r.percussion = rnd(0.3);
                if (rnd(3) < 1) { r.dephasage = rnd(0.2); r.dephasageGlisse = -rnd(0.2); } if (oui()) r.passeHaut = rnd(0.3); break;
            case 'explosion': r.onde = 3;
                if (oui()) { r.freq = 0.1 + rnd(0.4); r.glisse = -0.1 + rnd(0.4); } else { r.freq = 0.2 + rnd(0.7); r.glisse = -0.2 - rnd(0.2); }
                r.freq *= r.freq; if (rnd(5) < 1) r.glisse = 0; if (rnd(3) < 1) r.repetition = 0.3 + rnd(0.5);
                r.maintien = 0.1 + rnd(0.3); r.chute = rnd(0.5); if (oui()) { r.dephasage = -0.3 + rnd(0.9); r.dephasageGlisse = -rnd(0.3); }
                r.percussion = 0.2 + rnd(0.6); if (oui()) { r.vibrato = rnd(0.7); r.vibratoVitesse = rnd(0.6); }
                if (rnd(3) < 1) { r.arpegeVitesse = 0.6 + rnd(0.3); r.arpege = 0.8 - rnd(1.6); } break;
            case 'bonus': if (oui()) r.onde = 1; else r.rapport = rnd(0.6);
                if (oui()) { r.freq = 0.2 + rnd(0.3); r.glisse = 0.1 + rnd(0.4); r.repetition = 0.4 + rnd(0.4); }
                else { r.freq = 0.2 + rnd(0.3); r.glisse = 0.05 + rnd(0.2); if (oui()) { r.vibrato = rnd(0.7); r.vibratoVitesse = rnd(0.6); } }
                r.maintien = rnd(0.4); r.chute = 0.1 + rnd(0.4); break;
            case 'coup': r.onde = Math.floor(rnd(3)); if (r.onde === 2) r.onde = 3; if (r.onde === 0) r.rapport = rnd(0.6);
                r.freq = 0.2 + rnd(0.6); r.glisse = -0.3 - rnd(0.4); r.maintien = rnd(0.1); r.chute = 0.1 + rnd(0.2); if (oui()) r.passeHaut = rnd(0.3); break;
            case 'saut': r.onde = 0; r.rapport = rnd(0.6); r.freq = 0.3 + rnd(0.3); r.glisse = 0.1 + rnd(0.2);
                r.maintien = 0.1 + rnd(0.3); r.chute = 0.1 + rnd(0.2); if (oui()) r.passeHaut = rnd(0.3); if (oui()) r.passeBas = 1 - rnd(0.6); break;
            case 'bip': r.onde = Math.floor(rnd(2)); if (r.onde === 0) r.rapport = rnd(0.6);
                r.freq = 0.2 + rnd(0.4); r.maintien = 0.1 + rnd(0.1); r.chute = rnd(0.2); r.passeHaut = 0.1; break;
            default:   // le hasard
                r.onde = Math.floor(rnd(4)); r.freq = Math.pow(rnd(2) - 1, 2); if (oui()) r.freq = Math.pow(rnd(2) - 1, 3) + 0.5;
                r.freqMin = 0; r.glisse = Math.pow(rnd(2) - 1, 5); if (r.freq > 0.7 && r.glisse > 0.2) r.glisse = -r.glisse; if (r.freq < 0.2 && r.glisse < -0.05) r.glisse = -r.glisse;
                r.glisse2 = Math.pow(rnd(2) - 1, 3); r.rapport = rnd(2) - 1; r.rapportGlisse = Math.pow(rnd(2) - 1, 3);
                r.vibrato = Math.pow(rnd(2) - 1, 3); r.vibratoVitesse = rnd(2) - 1; r.attaque = Math.pow(rnd(2) - 1, 3); r.maintien = Math.pow(rnd(2) - 1, 2);
                r.chute = rnd(2) - 1; r.percussion = Math.pow(rnd(0.8), 2); if (r.attaque + r.maintien + r.chute < 0.2) { r.maintien += 0.2 + rnd(0.3); r.chute += 0.2 + rnd(0.3); }
                r.resonance = rnd(2) - 1; r.passeBas = 1 - Math.pow(rnd(1), 3); r.passeBasGlisse = Math.pow(rnd(2) - 1, 3);
                if (r.passeBas < 0.1 && r.passeBasGlisse < -0.05) r.passeBasGlisse = -r.passeBasGlisse;
                r.passeHaut = Math.pow(rnd(1), 5); r.passeHautGlisse = Math.pow(rnd(2) - 1, 5); r.dephasage = Math.pow(rnd(2) - 1, 3); r.dephasageGlisse = Math.pow(rnd(2) - 1, 3);
                r.repetition = rnd(2) - 1; r.arpegeVitesse = rnd(2) - 1; r.arpege = rnd(2) - 1;
        }
        return borner(r);
    }
    var BORNES = { freq: [0, 1], freqMin: [0, 1], glisse: [-1, 1], glisse2: [-1, 1], rapport: [0, 1], rapportGlisse: [-1, 1], vibrato: [0, 1], vibratoVitesse: [0, 1],
        attaque: [0, 1], maintien: [0, 1], percussion: [0, 1], chute: [0, 1], passeBas: [0, 1], passeBasGlisse: [-1, 1], resonance: [0, 1], passeHaut: [0, 1],
        passeHautGlisse: [-1, 1], dephasage: [-1, 1], dephasageGlisse: [-1, 1], repetition: [0, 1], arpege: [-1, 1], arpegeVitesse: [0, 1], volume: [0, 1] };
    function borner(r) { Object.keys(BORNES).forEach(function (k) { r[k] = Math.min(BORNES[k][1], Math.max(BORNES[k][0], Number(r[k]) || 0)); }); r.onde = Math.min(3, Math.max(0, Math.floor(r.onde) || 0)); return r; }
    function muter(r) {
        var m = Object.assign({}, r);
        Object.keys(BORNES).forEach(function (k) { if (k !== 'volume' && oui()) m[k] += rnd(0.1) - 0.05; });
        return borner(m);
    }

    // ── le moteur : 44 100 échantillons par seconde, 8 sous-échantillons ──
    function echantillons(p) {
        p = borner(Object.assign(defaut(), p));
        var out = [], phase = 0, fperiod, fmaxperiod, fslide, fdslide, period, squareDuty, squareSlide, arpMod, arpTime, arpLimit;
        var envVol = 0, envStage = 0, envTime = 0, envLength = [0, 0, 0], fphase, fdphase, iphase, phaserBuffer = new Float32Array(1024), ipp = 0;
        var noise = new Float32Array(32), fltp = 0, fltdp = 0, fltw, fltwD, fltdmp, fltphp = 0, flthp, flthpD, vibPhase = 0, vibSpeed, vibAmp, repTime = 0, repLimit;
        function reset(restart) {
            fperiod = 100 / (p.freq * p.freq + 0.001); period = Math.floor(fperiod); fmaxperiod = 100 / (p.freqMin * p.freqMin + 0.001);
            fslide = 1 - Math.pow(p.glisse, 3) * 0.01; fdslide = -Math.pow(p.glisse2, 3) * 0.000001;
            squareDuty = 0.5 - p.rapport * 0.5; squareSlide = -p.rapportGlisse * 0.00005;
            arpMod = p.arpege >= 0 ? 1 - p.arpege * p.arpege * 0.9 : 1 + p.arpege * p.arpege * 10;
            arpTime = 0; arpLimit = Math.floor(Math.pow(1 - p.arpegeVitesse, 2) * 20000 + 32); if (p.arpegeVitesse === 1) arpLimit = 0;
            if (!restart) {
                fltp = 0; fltdp = 0; fltw = Math.pow(p.passeBas, 3) * 0.1; fltwD = 1 + p.passeBasGlisse * 0.0001;
                fltdmp = 5 / (1 + p.resonance * p.resonance * 20) * (0.01 + fltw); if (fltdmp > 0.8) fltdmp = 0.8;
                fltphp = 0; flthp = p.passeHaut * p.passeHaut * 0.1; flthpD = 1 + p.passeHautGlisse * 0.0003;
                vibPhase = 0; vibSpeed = p.vibratoVitesse * p.vibratoVitesse * 0.01; vibAmp = p.vibrato * 0.5;
                envVol = 0; envStage = 0; envTime = 0;
                envLength = [p.attaque * p.attaque * 100000, p.maintien * p.maintien * 100000, p.chute * p.chute * 100000];
                fphase = p.dephasage * p.dephasage * 1020; if (p.dephasage < 0) fphase = -fphase;
                fdphase = p.dephasageGlisse * p.dephasageGlisse; if (p.dephasageGlisse < 0) fdphase = -fdphase;
                iphase = Math.abs(Math.floor(fphase)); ipp = 0; phaserBuffer.fill(0);
                for (var i = 0; i < 32; i++) noise[i] = hasard() * 2 - 1;
                repTime = 0; repLimit = Math.floor(Math.pow(1 - p.repetition, 2) * 20000 + 32); if (p.repetition === 0) repLimit = 0;
            }
        }
        reset(false);
        var joue = true, max = 44100 * 6;   // 6 secondes au plus
        while (joue && out.length < max) {
            repTime++; if (repLimit !== 0 && repTime >= repLimit) { repTime = 0; reset(true); }
            arpTime++; if (arpLimit !== 0 && arpTime >= arpLimit) { arpLimit = 0; fperiod *= arpMod; }
            fslide += fdslide; fperiod *= fslide;
            if (fperiod > fmaxperiod) { fperiod = fmaxperiod; if (p.freqMin > 0) joue = false; }
            var rfperiod = fperiod;
            if (vibAmp > 0) { vibPhase += vibSpeed; rfperiod = fperiod * (1 + Math.sin(vibPhase) * vibAmp); }
            period = Math.floor(rfperiod); if (period < 8) period = 8;
            squareDuty += squareSlide; if (squareDuty < 0) squareDuty = 0; if (squareDuty > 0.5) squareDuty = 0.5;
            envTime++;
            if (envTime > envLength[envStage]) { envTime = 0; envStage++; if (envStage === 3) { joue = false; break; } }
            if (envStage === 0) envVol = envLength[0] ? envTime / envLength[0] : 1;
            if (envStage === 1) envVol = 1 + Math.pow(1 - (envLength[1] ? envTime / envLength[1] : 1), 1) * 2 * p.percussion;
            if (envStage === 2) envVol = 1 - (envLength[2] ? envTime / envLength[2] : 1);
            fphase += fdphase; iphase = Math.abs(Math.floor(fphase)); if (iphase > 1023) iphase = 1023;
            if (flthpD !== 0) { flthp *= flthpD; if (flthp < 0.00001) flthp = 0.00001; if (flthp > 0.1) flthp = 0.1; }
            var ssample = 0;
            for (var si = 0; si < 8; si++) {
                var sample = 0;
                phase++;
                if (phase >= period) { phase %= period; if (p.onde === 3) for (var n = 0; n < 32; n++) noise[n] = hasard() * 2 - 1; }
                var fp = phase / period;
                if (p.onde === 0) sample = fp < squareDuty ? 0.5 : -0.5;
                else if (p.onde === 1) sample = 1 - fp * 2;
                else if (p.onde === 2) sample = Math.sin(fp * 2 * Math.PI);
                else sample = noise[Math.floor(phase * 32 / period) % 32];
                var pp = fltp;
                fltw *= fltwD; if (fltw < 0) fltw = 0; if (fltw > 0.1) fltw = 0.1;
                if (p.passeBas !== 1) { fltdp += (sample - fltp) * fltw; fltdp -= fltdp * fltdmp; } else { fltp = sample; fltdp = 0; }
                fltp += fltdp;
                fltphp += fltp - pp; fltphp -= fltphp * flthp; sample = fltphp;
                phaserBuffer[ipp & 1023] = sample; sample += phaserBuffer[(ipp - iphase + 1024) & 1023]; ipp = (ipp + 1) & 1023;
                ssample += sample * envVol;
            }
            ssample = ssample / 8 * 0.05 * 2 * p.volume * 2;
            if (ssample > 1) ssample = 1; if (ssample < -1) ssample = -1;
            out.push(ssample);
        }
        return Float32Array.from(out);
    }
    function wav(p) {
        var s = echantillons(p), n = s.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
        function ecrire(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
        ecrire(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ecrire(8, 'WAVE'); ecrire(12, 'fmt ');
        v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 44100, true); v.setUint32(28, 88200, true);
        v.setUint16(32, 2, true); v.setUint16(34, 16, true); ecrire(36, 'data'); v.setUint32(40, n * 2, true);
        for (var i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(s[i] * 32767), true);
        var octets = new Uint8Array(b), bin = '';
        for (var k = 0; k < octets.length; k += 0x8000) bin += String.fromCharCode.apply(null, octets.subarray(k, k + 0x8000));
        return { data: 'data:audio/wav;base64,' + btoa(bin), echantillons: s, duree: n / 44100 };
    }
    window.Sfxr = { defaut: defaut, modele: modele, muter: muter, borner: borner, echantillons: echantillons, wav: wav, BORNES: BORNES,
                    graine: function (g) { graine = g === undefined || g === null ? null : (g >>> 0); } };
})();
