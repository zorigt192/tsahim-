import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe,
  MapPin,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DOCUMENTARY_FILMS, DocumentaryFilmId } from '../data/storyboard';
import { createAtmosphereSystem } from '../three/atmosphereParticles';
import { buildCityWorld } from '../three/cityBuilder';
import { DocumentaryAudioController } from '../three/DocumentaryAudio';
import { createEarthModel } from '../three/earthModel';
import { createRespiratoryModel } from '../three/respiratoryModel';

// Pre-allocated math helpers outside render loop (Zero-GC policy)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 96, 0);
const _bgSpace = new THREE.Color(0x030814);
const _bgSmog = new THREE.Color(0x283344);
const _bgDark = new THREE.Color(0x06101f);
const _bgClean = new THREE.Color(0x0c345c);
const _bgCurrent = new THREE.Color(0x030814);
const _treePos = new THREE.Vector3();
const _treeQuat = new THREE.Quaternion();
const _treeScale = new THREE.Vector3();
const _treeMat4 = new THREE.Matrix4();

function formatTimeSec(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const DocumentaryAnimationView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<DocumentaryAudioController | null>(null);

  const [filmId, setFilmId] = useState<DocumentaryFilmId>('global');
  const [isPlaying, setIsPlaying] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [musicOn, setMusicOn] = useState(true);
  const [narrationOn, setNarrationOn] = useState(true);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [transitionVeil, setTransitionVeil] = useState(false);

  const activeFilm = DOCUMENTARY_FILMS[filmId];
  const scenes = activeFilm.scenes;
  const currentScene = scenes[Math.min(sceneIdx, scenes.length - 1)];

  const playStateRef = useRef({
    filmId: 'global' as DocumentaryFilmId,
    isPlaying: false,
    sceneIdx: 0,
    sceneTime: 0,
    userOrbiting: false,
  });

  useEffect(() => {
    playStateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    playStateRef.current.filmId = filmId;
  }, [filmId]);

  const elapsedGlobalSec = useMemo(() => {
    let acc = 0;
    for (let i = 0; i < sceneIdx && i < scenes.length; i++) {
      acc += scenes[i].durationSec;
    }
    return acc + sceneProgress * currentScene.durationSec;
  }, [scenes, sceneIdx, sceneProgress, currentScene.durationSec]);

  const activeSubtitle = useMemo(() => {
    if (!currentScene.cues.length) return '';
    let chosen = currentScene.cues[0].text;
    for (const cue of currentScene.cues) {
      if (sceneProgress >= cue.offsetRatio) {
        chosen = cue.text;
      }
    }
    return chosen;
  }, [currentScene, sceneProgress]);

  // Pre-fetch Mongolian TTS narration for current & next scene
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new DocumentaryAudioController();
    }
    const ctrl = audioRef.current;
    ctrl.prefetchNarration(currentScene.id, currentScene.narration);
    const next = scenes[sceneIdx + 1];
    if (next) {
      ctrl.prefetchNarration(next.id, next.narration);
    }
  }, [scenes, sceneIdx, currentScene]);

  // Trigger orchestral score, environmental SFX & narration cleanly in one effect
  useEffect(() => {
    const ctrl = audioRef.current;
    if (!ctrl) return;
    ctrl.setNarrationEnabled(narrationOn);

    const isCleanMode =
      currentScene.mode === 'solutions' ||
      currentScene.mode === 'city-clean' ||
      currentScene.mode === 'earth-clean';
    const isRainy = currentScene.mode === 'consequences';
    ctrl.setMood(isCleanMode ? 1 : 0, isRainy);

    if (isPlaying) {
      ctrl.startMusic();
      if (narrationOn) {
        ctrl.playSceneNarration(currentScene.id, currentScene.narration);
      } else {
        ctrl.stopNarration();
      }
    } else {
      ctrl.pauseMusic();
    }
  }, [isPlaying, sceneIdx, currentScene, narrationOn]);

  useEffect(() => {
    audioRef.current?.setMusicEnabled(musicOn);
  }, [musicOn]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  // Three.js WebGL Lifecycle
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(mount.clientWidth || 1280, mount.clientHeight || 720);

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = _bgSpace.clone();
    scene.fog = new THREE.FogExp2(0x030814, 0.002);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const initialScene = DOCUMENTARY_FILMS.global.scenes[0];
    const camera = new THREE.PerspectiveCamera(
      45,
      (mount.clientWidth || 1280) / (mount.clientHeight || 720),
      0.2,
      280
    );
    camera.position.set(...initialScene.cameraStart);
    _currentLook.set(...initialScene.lookAtStart);
    camera.lookAt(_currentLook);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 5.5;
    controls.maxDistance = 68;
    controls.target.copy(_currentLook);

    const onControlStart = () => {
      playStateRef.current.userOrbiting = true;
    };
    controls.addEventListener('start', onControlStart);

    // Balanced Documentary Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffedd5, 1.8);
    sunLight.position.set(28, 36, 22);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      const d = 38;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 110;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
    rimLight.position.set(-24, 18, -26);
    scene.add(rimLight);

    const lungLight = new THREE.PointLight(0xe0f2fe, 2.8, 32, 1.3);
    lungLight.position.set(57, 7, 9);
    scene.add(lungLight);

    const microLight = new THREE.PointLight(0xfef3c7, 2.4, 34, 1.4);
    microLight.position.set(3, 33, 9);
    scene.add(microLight);

    // Mount Worlds
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const cityWorld = buildCityWorld(maxAnisotropy);
    scene.add(cityWorld.root);

    const earthModel = createEarthModel();
    scene.add(earthModel.group);

    const atmosphere = createAtmosphereSystem(cityWorld);
    scene.add(atmosphere.smokePoints);
    scene.add(atmosphere.dustPoints);
    scene.add(atmosphere.wildfirePoints);
    scene.add(atmosphere.acidRainPoints);
    scene.add(atmosphere.volumetricCanopy);
    scene.add(atmosphere.greenhouseDome);
    scene.add(atmosphere.microCutaway);

    const respiratory = createRespiratoryModel(isSoftwareGl);
    scene.add(respiratory.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 1280;
      const h = mount.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastUiSync = 0;
    let smogFactor = 0.78;
    let cleanReveal = 0.0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.1);
      const elapsed = clock.getElapsedTime();

      const st = playStateRef.current;
      const activeList = DOCUMENTARY_FILMS[st.filmId].scenes;
      if (st.sceneIdx >= activeList.length) st.sceneIdx = 0;
      const activeScene = activeList[st.sceneIdx];

      if (st.isPlaying) {
        st.sceneTime += dt;
        if (st.sceneTime >= activeScene.durationSec) {
          if (st.sceneIdx < activeList.length - 1) {
            const nextIdx = st.sceneIdx + 1;
            st.sceneIdx = nextIdx;
            st.sceneTime = 0;
            st.userOrbiting = false;
            setTransitionVeil(true);
            window.setTimeout(() => setTransitionVeil(false), 340);
            setSceneIdx(nextIdx);
            setSceneProgress(0);
          } else {
            st.isPlaying = false;
            st.sceneTime = activeScene.durationSec;
            audioRef.current?.pauseMusic();
            setIsPlaying(false);
            setSceneProgress(1);
          }
        }
      }

      const curScene = activeList[st.sceneIdx];
      const tNorm = Math.min(1, st.sceneTime / curScene.durationSec);

      if (elapsed - lastUiSync > 0.12) {
        lastUiSync = elapsed;
        setSceneProgress(tNorm);
      }

      const mode = curScene.mode;
      const isEarthMode = mode === 'earth-polluted' || mode === 'earth-clean';
      const isMicroMode = mode === 'micro-global' || mode === 'micro-pm';
      const isBodyMode = mode === 'body';

      let targetSmog = 0.0;
      let targetDust = 0.0;
      let targetClean = 0.0;
      let targetWildfire = 0.0;
      let targetRain = 0.0;
      let targetGreenhouse = 0.0;
      let targetFogDensity = 0.002;
      let targetBg = _bgSpace;

      if (mode === 'earth-polluted' || mode === 'earth-clean') {
        targetSmog = 0.0;
        targetFogDensity = 0.0015;
        targetBg = _bgSpace;
      } else if (mode === 'city-intro') {
        targetSmog = 0.55 + tNorm * 0.42;
        targetFogDensity = 0.012 + tNorm * 0.01;
        targetBg = _bgSmog;
      } else if (mode === 'city-sources') {
        targetSmog = 0.92;
        targetDust = 0.88;
        targetWildfire = st.filmId === 'global' ? 0.9 : 0.0;
        targetFogDensity = 0.017;
        targetBg = _bgSmog;
      } else if (mode === 'micro-global' || mode === 'micro-pm') {
        targetSmog = 0.15;
        targetFogDensity = 0.004;
        targetBg = _bgDark;
      } else if (mode === 'body') {
        targetSmog = 0.0;
        targetFogDensity = 0.004;
        targetBg = _bgDark;
      } else if (mode === 'consequences') {
        targetSmog = 0.85;
        targetWildfire = 0.85;
        targetRain = 0.95;
        targetGreenhouse = 0.85;
        targetFogDensity = 0.018;
        targetBg = _bgSmog;
      } else if (mode === 'solutions') {
        targetSmog = Math.max(0.04, 0.85 - tNorm * 0.81);
        targetClean = Math.min(1, tNorm * 1.25);
        targetFogDensity = 0.016 - tNorm * 0.011;
        targetBg = _bgClean;
      } else if (mode === 'city-clean') {
        targetSmog = 0.03;
        targetClean = 1.0;
        targetFogDensity = 0.0055;
        targetBg = _bgClean;
      }

      smogFactor = THREE.MathUtils.damp(smogFactor, targetSmog, 2.2, dt);
      cleanReveal = THREE.MathUtils.damp(cleanReveal, targetClean, 2.0, dt);

      _bgCurrent.lerp(targetBg, 1 - Math.exp(-2.5 * dt));
      (scene.background as THREE.Color).copy(_bgCurrent);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_bgCurrent);
        scene.fog.density = THREE.MathUtils.damp(scene.fog.density, targetFogDensity, 2.4, dt);
      }

      sunLight.intensity = THREE.MathUtils.damp(
        sunLight.intensity,
        targetClean > 0.3 ? 2.35 : 1.55,
        2.0,
        dt
      );

      cityWorld.root.visible = !isEarthMode && !isMicroMode && !isBodyMode;
      cityWorld.cleanGroup.visible = cleanReveal > 0.04;
      if (cityWorld.cleanGroup.visible) {
        for (const rotor of cityWorld.windRotors) {
          rotor.rotation.z -= dt * 1.9;
        }
        const growth = THREE.MathUtils.clamp(cleanReveal, 0.01, 1);
        for (let i = 0; i < cityWorld.treeBaseMatrices.length; i++) {
          cityWorld.treeBaseMatrices[i].decompose(_treePos, _treeQuat, _treeScale);
          _treeScale.multiplyScalar(growth);
          _treeMat4.compose(_treePos, _treeQuat, _treeScale);
          cityWorld.treesInstanced.setMatrixAt(i, _treeMat4);
        }
        cityWorld.treesInstanced.instanceMatrix.needsUpdate = true;
      }

      for (const v of cityWorld.vehicles) {
        v.group.position.x += v.dir * v.speed * dt;
        if (v.group.position.x > 38) v.group.position.x = -38;
        if (v.group.position.x < -38) v.group.position.x = 38;
        v.bodyMat.color.copy(v.baseColor).lerp(v.evColor, cleanReveal);
      }

      earthModel.update(dt, elapsed, isEarthMode, mode === 'earth-clean');
      atmosphere.update(
        dt,
        elapsed,
        smogFactor,
        targetDust,
        isMicroMode,
        mode === 'micro-global',
        targetWildfire,
        targetRain,
        targetGreenhouse
      );
      respiratory.update(dt, elapsed, isBodyMode);

      if (!st.userOrbiting) {
        _camTargetPos.set(
          THREE.MathUtils.lerp(curScene.cameraStart[0], curScene.cameraEnd[0], tNorm),
          THREE.MathUtils.lerp(curScene.cameraStart[1], curScene.cameraEnd[1], tNorm),
          THREE.MathUtils.lerp(curScene.cameraStart[2], curScene.cameraEnd[2], tNorm)
        );
        _camTargetLook.set(
          THREE.MathUtils.lerp(curScene.lookAtStart[0], curScene.lookAtEnd[0], tNorm),
          THREE.MathUtils.lerp(curScene.lookAtStart[1], curScene.lookAtEnd[1], tNorm),
          THREE.MathUtils.lerp(curScene.lookAtStart[2], curScene.lookAtEnd[2], tNorm)
        );

        const dampRate = isSoftwareGl ? 6.0 : 3.2;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, dampRate, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, dampRate, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, dampRate, dt);

        _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _camTargetLook.x, dampRate, dt);
        _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _camTargetLook.y, dampRate, dt);
        _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _camTargetLook.z, dampRate, dt);
        controls.target.copy(_currentLook);
      }
      controls.update();

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      cityWorld.dispose();
      earthModel.dispose();
      atmosphere.dispose();
      respiratory.dispose();
      renderer.dispose();
    };
  }, []);

  const jumpToScene = (idx: number, autoPlay = true, overrideFilmId?: DocumentaryFilmId) => {
    const targetFilm = DOCUMENTARY_FILMS[overrideFilmId || filmId];
    const safeIdx = Math.max(0, Math.min(targetFilm.scenes.length - 1, idx));

    setTransitionVeil(true);
    window.setTimeout(() => setTransitionVeil(false), 320);

    audioRef.current?.stopNarration();
    if (!autoPlay) {
      audioRef.current?.pauseMusic();
    }

    playStateRef.current.filmId = targetFilm.id;
    playStateRef.current.sceneIdx = safeIdx;
    playStateRef.current.sceneTime = 0;
    playStateRef.current.userOrbiting = false;
    playStateRef.current.isPlaying = autoPlay;

    setSceneIdx(safeIdx);
    setSceneProgress(0);
    setIsPlaying(autoPlay);
  };

  const handleSwitchFilm = (nextFilmId: DocumentaryFilmId) => {
    if (nextFilmId === filmId) return;
    setFilmId(nextFilmId);
    jumpToScene(0, false, nextFilmId);
  };

  const handlePlayPause = () => {
    const next = !isPlaying;
    if (next && sceneIdx === scenes.length - 1 && sceneProgress >= 0.98) {
      jumpToScene(0, true);
      return;
    }
    if (!next) {
      playStateRef.current.isPlaying = false;
      audioRef.current?.pauseMusic();
    } else {
      playStateRef.current.userOrbiting = false;
    }
    setIsPlaying(next);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const showIntroReveal =
    isPlaying &&
    (currentScene.mode === 'earth-polluted' || currentScene.mode === 'city-intro') &&
    sceneProgress >= 0.16 &&
    sceneProgress <= 0.92;

  const showFinalBanner =
    (currentScene.mode === 'earth-clean' || currentScene.mode === 'city-clean') &&
    (sceneProgress >= 0.12 || !isPlaying);

  return (
    <section
      ref={containerRef}
      aria-label="Агаарын бохирдлын 3D баримтат кино"
      className="relative w-full min-h-[calc(100vh-4rem)] bg-[#040914] flex flex-col items-center justify-center p-2 sm:p-4 gap-3 overflow-hidden select-none"
    >
      {/* Top Film Switcher Strip (100% Mongolian) */}
      <div className="w-full max-w-[1440px] flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider text-sky-400">
            Шинжлэх ухааны 3D баримтат бүтээл
          </p>
          <p className="font-editorial text-sm sm:text-base font-bold text-white truncate">
            {activeFilm.mainTopic}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSwitchFilm('global')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filmId === 'global'
                ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                : 'bg-[#081326] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Дэлхийн баримтат кино (120с)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchFilm('ulaanbaatar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filmId === 'ulaanbaatar'
                ? 'bg-orange-500 text-slate-950 border-orange-400 font-bold'
                : 'bg-[#081326] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Улаанбаатар хот (90с)</span>
          </button>
        </div>
      </div>

      {/* 16:9 Cinema Stage */}
      <div className="relative w-full max-w-[1440px] aspect-video max-h-[calc(100vh-9rem)] rounded-xl overflow-hidden border border-slate-800 bg-[#030814] shadow-2xl">
        <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

        {/* Smooth Transition Veil */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-[#040B16] transition-opacity duration-300 z-10 ${
            transitionVeil ? 'opacity-75' : 'opacity-0'
          }`}
        />

        {webglError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-8 text-center bg-[#06101F] text-white">
            <p className="font-editorial text-2xl font-bold mb-2">
              3D график хурдасгуур идэвхгүй байна
            </p>
            <p className="text-sm text-slate-300 max-w-md">
              Та хөтчийнхөө график дэмжлэгийг шалгах эсвэл «Номын бүлгүүд» хэсгээс судалгааг үргэлжлүүлнэ үү.
            </p>
          </div>
        )}

        {/* Top-Left Scene Badge & Top-Right Fullscreen Button */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-20 flex items-start justify-between gap-4">
          <div className="max-w-lg rounded-lg bg-[#06101F]/84 border border-slate-700/70 px-3.5 py-2.5 text-white">
            <div className="flex items-center gap-2 text-[11px] font-mono-data text-orange-400">
              <span>
                ҮЗЭГДЭЛ {currentScene.roman} / {scenes.length === 7 ? 'VII' : 'VI'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">{currentScene.timeRangeLabel}</span>
            </div>
            <h1 className="font-editorial text-lg sm:text-xl font-bold tracking-tight text-white mt-0.5">
              {currentScene.title}
            </h1>
            <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">{currentScene.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Жижигрүүлэх' : 'Дэлгэц дүүргэх'}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#06101F]/84 hover:bg-[#0B1D36] border border-slate-700/70 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Буцаах</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Дэлгэц дүүргэх</span>
              </>
            )}
          </button>
        </div>

        {/* Left Educational Callouts */}
        {!dockCollapsed && currentScene.callouts.length > 0 && (
          <div className="pointer-events-none absolute top-24 left-4 z-20 max-w-xs space-y-1.5 hidden md:block">
            {currentScene.callouts.map((c) => (
              <div
                key={c.id}
                className="rounded-md bg-[#06101F]/82 border border-slate-700/60 px-3 py-1.5 text-white"
              >
                <p className="text-xs font-semibold text-white">{c.label}</p>
                {c.sublabel && <p className="text-[11px] text-slate-300 mt-0.5">{c.sublabel}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Right Highlight Explanation Card */}
        {currentScene.highlightExplanation && (
          <div className="pointer-events-none absolute top-24 right-4 z-20 max-w-sm rounded-lg bg-[#06101F]/88 border border-orange-500/60 px-4 py-3 text-white hidden sm:block">
            <p className="text-[11px] font-semibold text-orange-400 mb-1">
              Шинжлэх ухааны тайлбар
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-100">
              {currentScene.highlightExplanation}
            </p>
          </div>
        )}

        {/* Scene 1 Gradual Title Reveal */}
        {showIntroReveal && (
          <div className="pointer-events-none absolute inset-x-0 top-1/3 -translate-y-1/2 z-20 flex flex-col items-center text-center px-4">
            <div className="rounded-xl bg-[#06101F]/76 border border-slate-600/50 px-7 py-5 text-white max-w-2xl">
              <h2 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-white">
                {currentScene.title}
              </h2>
              <p className="font-editorial text-base sm:text-xl italic text-sky-200 mt-2">
                {currentScene.subtitle}
              </p>
            </div>
          </div>
        )}

        {/* Final Message Banner */}
        {showFinalBanner && (
          <div className="pointer-events-none absolute inset-x-0 top-1/3 -translate-y-1/2 z-20 flex flex-col items-center text-center px-4">
            <div className="rounded-xl bg-[#06101F]/80 border border-sky-400/55 px-8 py-6 text-white max-w-2xl shadow-2xl">
              {filmId === 'global' ? (
                <>
                  <h2 className="font-editorial text-2xl sm:text-4xl font-bold tracking-tight text-white">
                    ЦЭВЭР АГААР БОЛ ХҮН БҮРИЙН ЭРХ.
                  </h2>
                  <p className="font-editorial text-lg sm:text-2xl font-semibold text-emerald-300 mt-3 leading-snug">
                    ДЭЛХИЙГЭЭ ХАМГААЛЪЯ.
                    <br />
                    ИРЭЭДҮЙГЭЭ ХАМГААЛЪЯ.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-emerald-300 tracking-wider">
                    Улаанбаатар хот · Цэлмэг ирээдүй
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-4xl font-bold tracking-tight text-white mt-1.5">
                    ЦЭВЭР АГААР — ЭРҮҮЛ ИРЭЭДҮЙ
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-200 mt-2">
                    Цэвэр агаарыг бүтээх нь бидний хамтын үүрэг юм.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Initial Play Overlay */}
        {!isPlaying && sceneIdx === 0 && sceneProgress === 0 && (
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-4">
            <div className="pointer-events-auto max-w-lg text-center rounded-xl bg-[#06101F]/90 border border-slate-700/80 p-6 sm:p-7 text-white shadow-2xl">
              <p className="text-xs font-semibold text-sky-400">
                {filmId === 'global'
                  ? 'Олон улсын баримтат кино · 120 секунд'
                  : 'Монгол Улс · Улаанбаатар хот · 90 секунд'}
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold mt-2">
                {currentScene.title}
              </h2>
              <p className="font-editorial italic text-base text-sky-200 mt-1.5">
                {activeFilm.subtitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
                {filmId === 'global'
                  ? 'Сансрын тойрог замаас эхлэн дэлхийн бохирдлын эх үүсвэр, зургаан гол бохирдуулагчийн бичил бүтэц, хүний эрүүл мэнд, байгаль орчны үр дагавар болон дэлхийн шийдлийг харуулах 3D баримтат кино.'
                  : 'Өвлийн утаанаас эхлэн эх үүсвэр, PM2.5 ба PM10 тоосонцрын бүтэц, хүний уушгинд нэвтрэх явц болон цэвэр ирээдүйг харуулах 3D баримтат кино.'}
              </p>
              <button
                type="button"
                onClick={handlePlayPause}
                className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-md bg-orange-500 hover:bg-orange-400 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Баримтат кино эхлүүлэх</span>
              </button>
            </div>
          </div>
        )}

        {/* Synchronized Mongolian Subtitles */}
        {subtitlesOn && (
          <div
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 w-[min(820px,92%)] text-center transition-all duration-300 ${
              dockCollapsed ? 'bottom-12' : 'bottom-32 sm:bottom-28'
            }`}
          >
            <div className="inline-block rounded-lg bg-[#06101F]/88 border border-slate-700/60 px-4 py-2 text-white">
              <p className="text-xs sm:text-sm leading-relaxed font-medium">{activeSubtitle}</p>
            </div>
          </div>
        )}

        {/* Collapsible Bottom Control Dock */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 w-[min(980px,96%)] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-t-md bg-[#06101F]/92 border border-b-0 border-slate-700 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Удирдлага харуулах</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Удирдлага нуух</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="w-full rounded-xl bg-[#06101F]/92 border border-slate-700/80 p-2.5 sm:p-3 text-white space-y-2.5 shadow-2xl">
              <div
                className={`grid gap-1.5 ${
                  scenes.length === 7 ? 'grid-cols-2 sm:grid-cols-7' : 'grid-cols-3 sm:grid-cols-6'
                }`}
              >
                {scenes.map((sc, idx) => {
                  const isCurrent = idx === sceneIdx;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => jumpToScene(idx, true)}
                      className={`px-2 py-1 rounded-md text-left transition-colors cursor-pointer border ${
                        isCurrent
                          ? 'bg-orange-500/20 border-orange-400 text-white'
                          : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
                      }`}
                    >
                      <div className="text-[10px] font-mono-data text-orange-400">
                        {sc.timeRangeLabel}
                      </div>
                      <div className="text-[11px] font-medium truncate">
                        {sc.index === scenes.length - 1 ? 'Эцсийн мессеж' : sc.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePlayPause}
                    aria-label={isPlaying ? 'Түр зогсоох' : 'Тоглуулах'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span>Зогсоох</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span>Тоглуулах</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToScene(Math.max(0, sceneIdx - 1), isPlaying)}
                    disabled={sceneIdx === 0}
                    aria-label="Өмнөх үзэгдэл"
                    className="p-1.5 rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      jumpToScene(Math.min(scenes.length - 1, sceneIdx + 1), isPlaying)
                    }
                    disabled={sceneIdx === scenes.length - 1}
                    aria-label="Дараагийн үзэгдэл"
                    className="p-1.5 rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToScene(0, true)}
                    aria-label="Эхнээс нь эхлүүлэх"
                    className="p-1.5 rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <span className="font-mono-data text-xs text-slate-300 ml-1 whitespace-nowrap">
                    {formatTimeSec(elapsedGlobalSec)} / {formatTimeSec(activeFilm.totalDuration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setNarrationOn((p) => !p)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      narrationOn
                        ? 'border-sky-500/70 bg-sky-950/60 text-sky-200'
                        : 'border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {narrationOn ? (
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>Өгүүлэгч</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMusicOn((p) => !p)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      musicOn
                        ? 'border-sky-500/70 bg-sky-950/60 text-sky-200'
                        : 'border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Хөгжим</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubtitlesOn((p) => !p)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      subtitlesOn
                        ? 'border-sky-500/70 bg-sky-950/60 text-sky-200'
                        : 'border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Subtitles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Хадмал</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
