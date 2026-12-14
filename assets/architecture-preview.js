export const assemblyView = {
  maglev_line: {
    name: 'workcell_maglev',
    poster: 'assets/workcells/maglev_line.webp',
    kind: 'loop',
    caption: 'arch_caption',
    direction: [0.68, 1.18, 1.52],
    fitMargin: 1.035,
    pan: [0.036, -0.224],
    distanceScale: 0.84,
  },
  dna_rail_automation: {
    name: 'workcell_dna',
    poster: 'assets/workcells/dna_rail_automation.webp',
    kind: 'loop',
    caption: 'arch_caption',
    direction: [0.62, 1.18, 1.58],
    fitMargin: 1.02,
    pan: [0.044, -0.090],
    distanceScale: 0.88,
  },
  l5_biofoundry_hall: {
    name: 'workcell_l5_hall',
    poster: 'assets/workcells/l5_biofoundry_hall.webp',
    kind: 'l5_hall',
    caption: 'hall_caption',
  },
  plate_analysis_cell: {
    name: 'workcell_analysis', kind: 'stages', caption: 'analysis_caption',
    poster: 'assets/workcells/plate_analysis_cell.webp',
    direction: [0, 1.15, 1], fitMargin: .985, pan: [0, -.06], distanceScale: 1,
  },
  screening_cell: {
    name: 'workcell_screening', kind: 'stages', caption: 'screening_note', arm: true,
    poster: 'assets/workcells/screening_cell.webp',
    direction: [.423, .554, .906], fitMargin: 1.035, pan: [0, -.125], distanceScale: 1,
  },
  chromatography_cell: {
    name: 'workcell_chromatography', kind: 'stages', caption: 'chromatography_note',
    poster: 'assets/workcells/chromatography_cell.webp',
    direction: [.515, .325, .857], fitMargin: 1.035, pan: [0, -.125], distanceScale: 1,
  },
  materials_cell: {
    name: 'workcell_materials', kind: 'stages', caption: 'materials_note',
    poster: 'assets/workcells/materials_cell.webp',
    direction: [.326, .70, .946], fitMargin: 1.035, pan: [0, -.04], distanceScale: 1,
  },
  plate_cell: {
    name: 'workcell_plate', kind: 'stages', caption: 'plate_note', arm: true,
    poster: 'assets/workcells/plate_cell.webp',
    direction: [.602, .625, .799], fitMargin: 1.035, pan: [0, -.08], distanceScale: 1,
  },
  water_cell: {
    name: 'workcell_water', kind: 'stages', caption: 'water_note',
    poster: 'assets/workcells/water_cell.webp',
    direction: [.326, .70, .946], fitMargin: 1.035, pan: [0, -.04], distanceScale: 1,
  },
  optics_cell: {
    name: 'workcell_optics', kind: 'stages', caption: 'optics_note',
    poster: 'assets/workcells/optics_cell.webp',
    direction: [.454, .577, .891], fitMargin: 1.035, pan: [0, -.08], distanceScale: 1,
  },
  dispensing_cell: {
    name: 'workcell_dispensing', kind: 'stages', caption: 'dispensing_note',
    poster: 'assets/workcells/dispensing_cell.webp',
    direction: [-.309, .625, .951], fitMargin: 1.035, pan: [0, -.08], distanceScale: 1,
  },
};

export function frameWorkcell(scene, view) {
  scene.resetView();
  const { camera, controls } = scene;
  const offset = camera.position.clone().sub(controls.target);
  const halfHeight = Math.tan(camera.fov * Math.PI / 360) * offset.length();
  camera.updateMatrixWorld();
  const shift = offset.clone().setFromMatrixColumn(camera.matrixWorld, 0)
    .multiplyScalar(view.pan[0] * halfHeight * camera.aspect);
  const up = offset.clone().setFromMatrixColumn(camera.matrixWorld, 1);
  controls.target.add(shift).addScaledVector(up, view.pan[1] * halfHeight);
  camera.position.copy(controls.target).addScaledVector(offset, view.distanceScale);
  scene.finishDefaultView();
}

function cameraAdjustment(scene) {
  if (scene.isDefaultView()) return null;
  const { position, target, zoom } = scene.defaultFrame;
  const distance = position.distanceTo(target);
  return {
    target: scene.controls.target.clone().sub(target).divideScalar(scene.size),
    offset: scene.camera.position.clone().sub(scene.controls.target).divideScalar(distance),
    zoomRatio: scene.camera.zoom / zoom,
  };
}

function restoreCamera(scene, adjustment) {
  if (!adjustment) return;
  const { position, target, zoom } = scene.defaultFrame;
  const distance = position.distanceTo(target);
  scene.controls.target.copy(target).addScaledVector(adjustment.target, scene.size);
  scene.camera.position.copy(scene.controls.target).addScaledVector(adjustment.offset, distance);
  scene.camera.zoom = zoom * adjustment.zoomRatio;
  scene.camera.updateProjectionMatrix();
  scene.controls.update();
  scene.drawSoon();
}

function addDeviceContacts(groups, surfaces, contacts, resources, shadows) {
  for (const group of groups) {
    const boxes = shadows.meshBoxes(group);
    const bottom = Math.min(...boxes.map(box => box.min.y));
    for (const surface of surfaces) {
      if (Math.abs(bottom - surface.max.y) > .004) continue;
      const base = shadows.shadowOnSupport(boxes, surface);
      if (!base) continue;
      const patch = shadows.contactShadowMesh(resources);
      patch.scale.set(base.width, base.depth, 1);
      patch.position.set(base.x, base.y, base.z);
      contacts.add(patch);
      break;
    }
  }
}

function addMapContacts(stage, contacts, resources, shadows, floor) {
  const { instances, manifest } = stage.assembly;
  const benches = manifest.instances.filter(i => i.name.endsWith('_worktop'))
    .map(i => stage.bounds.clone().setFromObject(instances.get(i.name).group));
  const devices = manifest.instances
    .filter(i => manifest.parts[i.part].type === 'model' && !i.parent &&
      (i.name === i.part || i.name.startsWith('arm_m')))
    .map(i => instances.get(i.name).group);
  addDeviceContacts(devices, benches, contacts, resources, shadows);

  // Both raised benches on the screening station cast their own floor footprint.
  const surfaces = [...benches];
  const rail = stage.bounds.clone().makeEmpty();
  for (const { name, part } of manifest.instances) {
    if (part === 'rail' || part === 'stator') rail.expandByObject(instances.get(name).group);
  }
  if (!rail.isEmpty()) surfaces.push(rail);
  floor.opacity = .21;
  for (const box of surfaces) {
    const center = box.getCenter(stage.center.clone());
    const foot = shadows.contactShadowMesh(resources);
    foot.material = floor;
    foot.scale.set((box.max.x - box.min.x) * 1.29, (box.max.z - box.min.z) * 1.48, 1);
    foot.position.set(center.x, stage.bounds.min.y - .001, center.z);
    contacts.add(foot);
  }
}

// The recorded rail layouts have raised worktops above the full-width base.
function addRecordedContacts(stage, contacts, resources, shadows) {
  const tops = stage.model.getObjectByName('rail_side_benches')?.children || [];
  const supports = tops.filter(m => m.name.endsWith('_top'));
  // Keep the white instrument shells distinct from the two support heights.
  for (const top of supports) top.material.color.setHex(0xd3dce1);
  const bench = stage.model.getObjectByName('bench');
  if (bench) {
    bench.material.color.setHex(0xc1cbd5);
    supports.push(bench);
  }
  const surfaces = supports.filter(Boolean).map(mesh => stage.bounds.clone().setFromObject(mesh));
  const devices = new Map(stage.workcellModels);
  if (stage.railWorkcell) {
    devices.delete(stage.railWorkcell.armId);
    devices.set('rail_track', stage.railWorkcell.railModel);
  }
  addDeviceContacts(devices.values(), surfaces, contacts, resources, shadows);
  if (stage.lighting.floor) {
    stage.lighting.floor.material.color.setHex(0x172738);
    stage.lighting.floor.material.opacity = .22;
    stage.lighting.floor.scale.multiplyScalar(1.25);
    stage.lighting.floor.visible = true;
  }
}

// Shared studio settings, scoped to the mounted map or recorded workcell.
export async function lightWorkcell(stage) {
  const { model, scene, renderer, lighting, assembly } = stage;
  if (!model || !(assembly || stage.workcellModels)) return;
  const [{ NeutralToneMapping, Group, DirectionalLight, PCFShadowMap }, shadows] = await Promise.all([
    import('three'), import('./workcell-3d/panel/contact_shadows.js'),
  ]);
  if (stage.model !== model) return;
  const hemi = lighting.group.children.find(light => light.isHemisphereLight);
  const { toneMapping, toneMappingExposure } = renderer;
  const { environmentIntensity } = scene;
  // A centered lens keeps the shared transfer edge parallel to the track.
  const fov = stage.camera.fov;
  if (assembly) {
    stage.camera.fov = 24;
    stage.camera.updateProjectionMatrix();
  }
  const ambient = hemi.intensity;
  const shadow = lighting.key.shadow;
  const oldSize = shadow.mapSize.x;
  const oldStrength = shadow.intensity;
  const keyIntensity = lighting.key.intensity;
  const shadowType = renderer.shadowMap.type;
  const radius = shadow.radius;
  const rim = new DirectionalLight(0xe7f5ff, .88);
  rim.position.set(-1.75, 2.15, -4);
  const front = new DirectionalLight(0xf8fbff, .46);
  front.position.set(1.1, 1, 6);
  scene.add(rim, front);
  lighting.key.intensity = 1.28;
  renderer.shadowMap.type = PCFShadowMap;
  shadow.radius = 7;
  shadow.intensity = .32;
  const resizeShadow = size => {
    if (shadow.mapSize.x === size) return;
    shadow.map?.dispose();
    shadow.map = null;
    shadow.mapSize.setScalar(size);
  };
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.01;
  hemi.intensity = .54;
  scene.environmentIntensity = .97;
  if (lighting.receiver) lighting.receiver.material.opacity = .055;
  const profile = lighting.profile;
  if (renderer.capabilities.maxTextureSize >= 2048) {
    // Keep the desktop map crisp after a narrow viewport switches back.
    if (profile.framing === 'tight') {
      lighting.profile = { ...profile, shadowSize: 2048, texelTarget: .001 };
    }
    if (!lighting.narrow) resizeShadow(2048);
  }
  const contacts = new Group();
  const resources = shadows.contactShadowResources();
  resources.material.color.setHex(0x172738);
  resources.material.opacity = .56;
  const floor = resources.material.clone();
  if (assembly) addMapContacts(stage, contacts, resources, shadows, floor);
  else addRecordedContacts(stage, contacts, resources, shadows);
  scene.add(contacts);
  lighting.invalidate();
  function release() {
    model.removeEventListener('removed', release);
    scene.remove(contacts);
    resources.geometry.dispose();
    resources.material.map.dispose();
    resources.material.dispose();
    floor.dispose();
    if (assembly) {
      stage.camera.fov = fov;
      stage.camera.updateProjectionMatrix();
    }
    scene.remove(rim, front);
    lighting.key.intensity = keyIntensity;
    renderer.shadowMap.type = shadowType;
    shadow.radius = radius;
    hemi.intensity = ambient;
    scene.environmentIntensity = environmentIntensity;
    Object.assign(renderer, { toneMapping, toneMappingExposure });
    shadow.intensity = oldStrength;
    lighting.profile = profile;
    resizeShadow(oldSize);
  }
  model.addEventListener('removed', release);
}

export async function loadWorkcellAssembly(Assembly, loader, id, signal) {
  const { kind } = assemblyView[id];
  const source = new URL(`./workcell-3d/assemblies/${id}.json`, import.meta.url);
  const response = await fetch(source, { signal });
  if (!response.ok) throw new Error('Assembly manifest unavailable');
  const manifest = await response.json();
  if (signal?.aborted) throw new DOMException('Assembly request superseded', 'AbortError');
  if (manifest.id !== id || manifest.kind !== kind) throw new Error('Unexpected assembly manifest');
  if (kind === 'stages' && [manifest.stages, manifest.tracks, manifest.holds].some(list => list.length)) {
    throw new Error('Unexpected motion in a static preview');
  }
  return Assembly.build(manifest, loader);
}

export function initArchitecturePreview(translate) {
  const viewer = document.getElementById('workcell-inspection');
  if (!viewer) return;
  const gallery = document.getElementById('workcell-gallery');
  const covers = gallery.querySelectorAll('[data-open-assembly]');
  const caption = viewer.querySelector('[data-i18n="arch_caption"]');
  const inventory = viewer.querySelector('#workcell-inventory');
  const armControl = viewer.querySelector('#workcell-arm');
  const dockButton = viewer.querySelector('#analysis-docks');
  const dockLabels = viewer.querySelector('#dock-labels');
  const angle = armControl.querySelector('input');
  const angleLabel = armControl.querySelector('output');
  let shoulder;
  // The PF400 GLB has local Z up. Only the raised, unloaded J2 pose is interactive.
  function sweepArm(degrees) {
    if (!shoulder) return;
    angle.value = String(degrees);
    angleLabel.value = degrees + '°';
    shoulder.rotation.z = degrees * Math.PI / 180;
    stage.lighting.invalidate();
    stage.drawSoon();
  }
  angle.addEventListener('input', () => sweepArm(angle.valueAsNumber));
  let opener;
  let openerTop;
  const viewport = viewer.querySelector('.workcell-viewport');
  const canvas = viewer.querySelector('#workcell-canvas');
  const l5Canvas = viewer.querySelector('#workcell-l5-canvas');
  const poster = viewer.querySelector('img');
  const action = viewer.querySelector('#workcell-play');
  const close = viewer.querySelector('#workcell-close');
  const analysisReplays = viewer.querySelector('#analysis-replays');
  const screeningReplayLink = viewer.querySelector('#screening-replay-link');
  const replayLink = viewer.querySelector('#workcell-replay-link');
  const foundryDispatchLink = viewer.querySelector('#workcell-dispatch-link');
  const replayNote = viewer.querySelector('#workcell-replay-note');
  const status = viewer.querySelector('#workcell-status');
  const selectors = viewer.querySelectorAll('[data-assembly-choice]');
  const geometryControls = viewer.querySelectorAll('[data-view-action]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selection = 'maglev_line';
  let active = false;
  let playback = false;
  let complete = false;
  let lostContext = false;
  let stage;
  let l5Stage;
  let dependencies;
  let l5Dependencies;
  let generation = 0;
  let adjustment = null;
  let fetchController = null;

  function activeCanvas() {
    return selection === 'l5_biofoundry_hall' && l5Canvas ? l5Canvas : canvas;
  }

  function currentLang() {
    return document.documentElement.lang?.startsWith('zh') ? 'zh' : 'en';
  }

  function translateContent(element, key) {
    if (element.dataset.i18n === key && element.textContent) return;
    element.dataset.i18n = key;
    element.textContent = translate(key);
  }

  function showState(state) {
    const isL5 = selection === 'l5_biofoundry_hall';
    const isAnalysis = selection === 'plate_analysis_cell';
    const isScreening = selection === 'screening_cell';
    const staticView = assemblyView[selection].kind === 'stages';
    action.hidden = staticView && state !== 'blocked';
    viewer.dataset.viewState = state;
    viewer.hidden = state === 'idle';
    gallery.hidden = state !== 'idle';
    const ready = state === 'ready';
    armControl.hidden = !ready || !shoulder;
    poster.hidden = ready;
    close.hidden = state === 'idle';
    dockButton.hidden = !isAnalysis || !ready;
    if (dockButton.hidden) hideDocks();
    if (analysisReplays) analysisReplays.hidden = !isAnalysis || state === 'idle';
    if (screeningReplayLink) screeningReplayLink.hidden = !isScreening || state === 'idle';
    if (replayLink) replayLink.hidden = !isL5 || state === 'idle';
    if (foundryDispatchLink) foundryDispatchLink.hidden = !isL5 || state === 'idle';
    if (replayNote) replayNote.hidden = !(isAnalysis || isScreening) || state === 'idle';
    if (canvas) {
      canvas.hidden = isL5;
      canvas.tabIndex = !isL5 && ready ? 0 : -1;
    }
    if (l5Canvas) {
      l5Canvas.hidden = !isL5;
      l5Canvas.tabIndex = isL5 && ready ? 0 : -1;
    }
    for (const button of geometryControls) button.disabled = !ready;
    action.setAttribute('aria-disabled', String(state === 'loading' || lostContext));
    const label = ready
      ? (playback ? 'maglev_pause' : complete ? 'workcell_replay' : 'maglev_play')
      : ({ idle: 'workcell_open', loading: 'maglev_loading', blocked: 'maglev_retry' })[state];
    translateContent(action, label);
    if (ready && !staticView) action.setAttribute('aria-pressed', String(playback));
    else action.removeAttribute('aria-pressed');
  }

  function updateSelection(id) {
    selection = id;
    viewer.dataset.selection = id;
    const { name, poster: source } = assemblyView[id];
    if (poster.getAttribute('src') !== source) poster.src = source;
    poster.dataset.i18nAlt = name;
    poster.alt = translate(name);
    translateContent(caption, assemblyView[id].caption);
    const models = gallery.querySelector(`[data-open-assembly="${id}"] .workcell-models`);
    if (models?.dataset.i18n) translateContent(inventory, models.dataset.i18n);
    else {
      delete inventory.dataset.i18n;
      inventory.textContent = models?.textContent || '';
    }
    inventory.hidden = !inventory.textContent;
    const targetCanvas = activeCanvas();
    targetCanvas.dataset.i18nLabel = name;
    targetCanvas.setAttribute('aria-label', translate(name));
    for (const button of selectors) {
      button.setAttribute('aria-pressed', String(button.dataset.assemblyChoice === id));
    }
  }

  function clearAssembly() {
    hideDocks();
    shoulder = null;
    ++generation;
    fetchController?.abort();
    fetchController = null;
    stage?.clear();
    if (l5Stage) {
      l5Stage.dispose();
      l5Stage = null;
    }
    delete viewer.dataset.loadedAssembly;
    playback = false;
    complete = false;
  }

  function closeAssembly() {
    active = false;
    adjustment = null;
    clearAssembly();
    showState('idle');
    delete status.dataset.i18n;
    status.textContent = '';
    // A language switch can rebuild the catalog while its viewer is open.
    if (opener && !opener.isConnected && opener.dataset.asset) {
      opener = document.querySelector(`.inst-tile[data-asset="${CSS.escape(opener.dataset.asset)}"]`);
    }
    if (opener?.isConnected) {
      opener.focus({ preventScroll: true });
      window.scrollBy({ top: opener.getBoundingClientRect().top - openerTop, behavior: 'instant' });
    }
    opener = null;
  }

  async function loadAssembly() {
    const id = selection;
    const view = assemblyView[id];
    if (!view) return;
    const prevLoaded = viewer.dataset.loadedAssembly;
    if (prevLoaded && prevLoaded !== 'l5_biofoundry_hall' && id !== 'l5_biofoundry_hall' && stage) {
      adjustment = cameraAdjustment(stage);
    } else {
      adjustment = null;
    }
    clearAssembly();
    const revision = generation;
    const controller = new AbortController();
    fetchController = controller;
    showState('loading');
    translateContent(status, 'workcell_status_loading');
    let statusOnError = 'workcell_support_error';
    try {
      if (id === 'l5_biofoundry_hall') {
        l5Dependencies ??= import('./workcell-3d/panel/l5_hall_replay.js').catch(error => {
          l5Dependencies = null;
          throw error;
        });
        const { L5HallReplayStage } = await l5Dependencies;
        if (generation !== revision) return;
        statusOnError = 'workcell_load_error';
        const hallStage = new L5HallReplayStage(l5Canvas, {
          overlayRoot: viewport,
          lang: currentLang(),
        });
        l5Stage = hallStage;
        hallStage.resize();
        await hallStage.init({
          assetsBaseUrl: 'assets/l5-hall',
          replayData: null,
          onStage1Ready: () => {
            if (generation !== revision || l5Stage !== hallStage || hallStage.disposed) return;
            hallStage.resize();
            hallStage.setCameraMode('panorama', { immediate: true, manual: false });
            hallStage.setFreeze(!playback);
            hallStage.setPlaying(playback);
            viewer.dataset.loadedAssembly = id;
            showState('ready');
            translateContent(status, 'workcell_status_ready');
          },
        });
        if (generation !== revision || l5Stage !== hallStage || hallStage.disposed) return;
        hallStage.setLang(currentLang());
        hallStage.resize();
        hallStage.setFreeze(!playback);
        hallStage.setPlaying(playback);
        hallStage.renderFrame();
        viewer.dataset.loadedAssembly = id;
        showState('ready');
        translateContent(status, 'workcell_status_ready');
        return;
      }

      dependencies ??= Promise.all([
        import('./workcell-3d/panel/scene.js'),
        import('./workcell-3d/panel/assembly.js'),
      ]).catch(error => {
        dependencies = null;
        throw error;
      });
      const [{ Scene }, { Assembly }] = await dependencies;
      if (generation !== revision) return;
      if (!stage) {
        stage = new Scene(canvas, { contactShadows: true, lighting: 'studio' });
        // The loop profile's tier 2 keeps AgX and uses soft contact shadows without a large shadow map.
        stage.lighting.tier ??= 2;
        stage.controls.addEventListener('change', projectDocks);
      }
      statusOnError = 'workcell_load_error';
      const { kind } = view;
      const result = await stage.showAssembly(
        { playback: kind, fit_direction: view.direction },
        {
          fitMargin: view.fitMargin,
          build: loader => loadWorkcellAssembly(Assembly, loader, id, controller.signal),
          onClipFrame: kind === 'stages' ? null : (seconds, running, period) => {
            if (generation !== revision || viewer.dataset.viewState !== 'ready') return;
            const atEnd = seconds >= period;
            if (playback === running && complete === atEnd) return;
            playback = running;
            complete = atEnd;
            showState('ready');
          },
        },
      );
      if (!result || generation !== revision) return;
      if (result.missing.length) throw new Error('Assembly parts are missing');
      if (view.arm) {
        shoulder = stage.assembly.resolve('plate_mover', 'pf400__j2_shoulder');
        if (!shoulder) throw new Error('PF400 shoulder missing');
        sweepArm(0);
      }
      stage.grid.visible = false;
      if (id === 'plate_analysis_cell') {
        await lightWorkcell(stage);
        if (generation !== revision) return;
      } else if (kind === 'stages') {
        stage.renderer.toneMappingExposure = 2.08;
        if (stage.lighting.receiver) stage.lighting.receiver.material.opacity = .075;
      }
      frameWorkcell(stage, view);
      restoreCamera(stage, adjustment);
      stage.drawSoon();
      viewer.dataset.loadedAssembly = id;
      showState('ready');
      translateContent(status, 'workcell_status_ready');
    } catch {
      if (generation !== revision) return;
      stage?.clear();
      if (l5Stage) {
        l5Stage.dispose();
        l5Stage = null;
      }
      showState('blocked');
      translateContent(status, statusOnError);
    } finally {
      if (fetchController === controller) fetchController = null;
    }
  }

  function pause() {
    if (!playback) return;
    if (selection === 'l5_biofoundry_hall') {
      l5Stage?.setFreeze(true);
      l5Stage?.setPlaying(false);
    } else {
      stage?.pauseClip();
    }
    playback = false;
    showState('ready');
  }

  function hideDocks() {
    dockButton.setAttribute('aria-pressed', 'false');
    dockLabels.hidden = true;
    dockLabels.replaceChildren();
  }

  function projectDocks() {
    if (dockLabels.hidden || !stage?.assembly) return;
    stage.camera.updateMatrixWorld();
    for (const label of dockLabels.children) {
      const group = stage.assembly.instances.get(label.dataset.dock).group;
      const p = group.localToWorld(stage.center.clone().set(0, .085, 0)).project(stage.camera);
      label.style.left = `${50 + p.x * 50}%`;
      label.style.top = `${50 - p.y * 50}%`;
      label.hidden = Math.abs(p.z) > 1;
    }
  }

  function showDocks() {
    const names = {
      dock_liquid_handler: 'Flex', dock_plate_sealer: 'a4S', dock_incubated_shaker: 'KS 4000',
      dock_plate_incubator: translate('analysis_incubator'), dock_centrifuge: '5910 Ri', dock_plate_shaker: 'BioShake',
      dock_plate_peeler: 'XPeel', dock_absorbance_reader: 'CLARIOstar',
      wait_west: 'P1', wait_east: 'P2',
    };
    for (const [dock, name] of Object.entries(names)) {
      const label = document.createElement('span');
      label.dataset.dock = dock;
      label.textContent = name;
      if (dock === 'dock_plate_incubator') label.dataset.i18n = 'analysis_incubator';
      if (dock.startsWith('wait_')) label.className = 'waiting-bay';
      dockLabels.append(label);
    }
    dockButton.setAttribute('aria-pressed', 'true');
    dockLabels.hidden = false;
    projectDocks();
  }

  function changeView(control) {
    if (!viewer.dataset.loadedAssembly) return;
    if (selection === 'l5_biofoundry_hall' && l5Stage) {
      if (control === 'reset') {
        l5Stage.setCameraMode('panorama', { immediate: false, manual: false });
        return;
      }
      const offset = l5Stage.camera.position.clone().sub(l5Stage.controls.target);
      const factor = control === 'zoom-in' ? .82 : 1 / .82;
      const minD = Math.max(l5Stage.controls.minDistance || 3.0, 3.0);
      const maxD = Math.min(l5Stage.controls.maxDistance || 42.0, 42.0);
      const distance = Math.max(minD, Math.min(maxD, offset.length() * factor));
      offset.setLength(distance);
      l5Stage.camera.position.copy(l5Stage.controls.target).add(offset);
      l5Stage.controls.update();
      l5Stage.renderFrame();
      return;
    }
    if (control === 'docks' && dockLabels.hidden) {
      stage.resetView();
      const offset = stage.camera.position.clone().sub(stage.controls.target);
      stage.camera.position.copy(stage.controls.target).addScaledVector(offset.set(0, 1, .21).normalize(),
        stage.defaultFrame.position.distanceTo(stage.defaultFrame.target));
      stage.controls.update();
      stage.drawSoon();
      showDocks();
      return;
    }
    if (control === 'reset' || control === 'docks') {
      hideDocks();
      sweepArm(0);
      frameWorkcell(stage, assemblyView[selection]);
      return;
    }
    const offset = stage.camera.position.clone().sub(stage.controls.target);
    const factor = control === 'zoom-in' ? .82 : 1 / .82;
    const distance = Math.max(stage.controls.minDistance,
      Math.min(stage.controls.maxDistance, offset.length() * factor));
    offset.setLength(distance);
    stage.camera.position.copy(stage.controls.target).add(offset);
    stage.controls.update();
    stage.drawSoon();
  }

  function canOpen(id) {
    return Object.hasOwn(assemblyView, id) &&
      [...covers].some(cover => cover.isConnected && cover.dataset.openAssembly === id);
  }

  function open(id, trigger) {
    if (!canOpen(id)) return;
    opener = trigger;
    openerTop = trigger.getBoundingClientRect().top;
    if (!active || selection !== id || viewer.dataset.viewState === 'blocked') {
      updateSelection(id);
      active = true;
      if (lostContext) {
        showState('blocked');
        translateContent(status, 'workcell_context_lost');
      } else {
        loadAssembly();
      }
    }
    close.focus({ preventScroll: true });
    viewer.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  for (const cover of covers) {
    cover.addEventListener('click', () => open(cover.dataset.openAssembly, cover));
  }
  for (const button of selectors) {
    button.addEventListener('click', () => {
      const targetId = button.dataset.assemblyChoice;
      if (!assemblyView[targetId] || targetId === selection) return;
      updateSelection(targetId);
      if (active && !lostContext) {
        loadAssembly();
      } else if (active && lostContext) {
        showState('blocked');
        translateContent(status, 'workcell_context_lost');
      }
    });
  }
  action.addEventListener('click', () => {
    if (action.getAttribute('aria-disabled') === 'true') return;
    if (viewer.dataset.viewState !== 'ready') {
      active = true;
      loadAssembly();
    } else if (assemblyView[selection].kind === 'stages') {
      return;
    } else if (playback) pause();
    else {
      if (selection === 'l5_biofoundry_hall' && l5Stage) {
        l5Stage.setFreeze(false);
        l5Stage.setPlaying(true);
      } else {
        stage.playClip({ restart: complete });
      }
      playback = true;
      complete = false;
      showState('ready');
    }
  });
  close.addEventListener('click', closeAssembly);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !active || event.defaultPrevented) return;
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    closeAssembly();
  });
  for (const button of geometryControls) {
    button.addEventListener('click', () => changeView(button.dataset.viewAction));
  }
  const onCanvasKeydown = event => {
    const control = { '+': 'zoom-in', '=': 'zoom-in', '-': 'zoom-out', Home: 'reset' }[event.key];
    if (!control) return;
    event.preventDefault();
    changeView(control);
  };
  const onContextLost = event => {
    event.preventDefault();
    lostContext = true;
    clearAssembly();
    showState(active ? 'blocked' : 'idle');
    if (active) translateContent(status, 'workcell_context_lost');
  };
  const onContextRestored = () => {
    lostContext = false;
    showState(active ? 'blocked' : 'idle');
  };
  for (const c of [canvas, l5Canvas]) {
    if (!c) continue;
    c.addEventListener('keydown', onCanvasKeydown);
    c.addEventListener('webglcontextlost', onContextLost);
    c.addEventListener('webglcontextrestored', onContextRestored);
  }
  if (typeof ResizeObserver === 'function' && viewport) {
    new ResizeObserver(() => {
      if (!dockLabels.hidden) projectDocks();
      if (selection === 'l5_biofoundry_hall' && !viewer.hidden && l5Stage) {
        l5Stage.resize();
      }
    }).observe(viewport);
  }
  reduced.addEventListener('change', event => { if (event.matches) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  updateSelection(selection);
  showState('idle');
  return { canOpen, open };
}
