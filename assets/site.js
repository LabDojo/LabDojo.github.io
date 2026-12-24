import { initSampleExplorer } from './sample-explorer.js';
import { setBrandText } from './brand.js';
import { instrumentMotion } from './instrument-motion.js';
import { installCatalogScale, readInstrumentScale } from './instrument-catalog.js';
import { initArchitecturePreview } from './architecture-preview.js';
import { initRecordedReplay } from './recorded-replay.js';

(() => {
  'use strict';

  const STRINGS = {
    en: {
      model_geometry: "3D geometry",
      model_geometry_note: "Dimensions, moving parts and sample loading positions.",
      model_interface: "Control interface",
      model_interface_note: "Commands, parameter ranges, units and return values.",
      model_behavior: "Operational behavior",
      model_behavior_note: "State changes, job timing, resource use, interlocks and fault recovery.",
      model_sample: "Sample interaction",
      model_sample_note: "How operations change a sample’s physical, chemical or biological state.",
      model_measurement: "Measurement response",
      model_measurement_note: "How sample properties, noise, bias and saturation shape readings.",
      component_dna: "DNA",
      component_dna_fields: "Mass · Integrity",
      component_dna_detail: "Two samples can contain the same mass of double-stranded DNA but differ in integrity.",
      component_rna: "RNA",
      component_rna_fields: "Copies · Integrity",
      component_rna_detail: "The RNA model tracks total RNA mass, transcript copy counts and integrity separately.",
      component_protein: "Proteins & peptides",
      component_protein_fields: "Folding · Chain length",
      component_protein_detail: "Protein models track folding and aggregation. Peptide models distinguish chains by length.",
      component_cell: "Cells",
      component_cell_fields: "Count · Viability",
      component_cell_detail: "The cell model tracks population size and the fraction of living cells separately over time.",
      component_molecule: "Small molecules",
      component_molecule_fields: "Amount · Purity",
      component_molecule_detail: "The simulation tracks a compound, its impurities and its degradation products separately.",
      component_lipid: "Lipids & nanoparticles",
      component_lipid_fields: "Size · Dispersity",
      component_lipid_detail: "Lipid particle models track average size and dispersity, and distinguish free from encapsulated material.",
      component_solvent: "Solvents & ions",
      component_solvent_fields: "Volume · Ion content",
      component_solvent_detail: "Solvent volume and ion amounts are tracked separately. Evaporation can change ion concentrations.",
      component_solid: "Solids & particles",
      component_solid_fields: "Size · Settling",
      component_solid_detail: "Powder models track particle size. In a suspension, particles can settle or return to the liquid.",
      film_title: "Overview",
      film_intro: "LabDojo is a wet lab simulation platform developed by",
      film_context: "for training and evaluating AI agents. In Sim, agents use the command-line interface (CLI) to operate a single instrument or coordinate an entire automated line. Calibrate uses real lab data to refine how instruments respond and how samples change over time.",
      film_dynamics: "When a reading falls outside the expected range, should the agent repeat the measurement, check the instrument or change its plan? Train lets agents improve their decisions through repeated trials. Eval checks whether an agent meets the goal within budget. Bench provides standard tasks so researchers can compare agents under the same conditions.",
      sample_detail_title: "Sample composition and dynamics",
      sample_model: "LabDojo tracks what each sample contains, how it changes over time and where each portion goes as instruments process it.",
      sample_mix: "Sample composition",
      sample_change: "Sample dynamics",
      sample_dna_change: "Long DNA strands can break into shorter fragments. The sample can lose integrity even if its total DNA mass stays the same.",
      sample_dna_action: "A fluorescence reader detects dye bound to double-stranded DNA. The signal alone cannot tell us how long the fragments are.",
      sample_dna_history: "Two portions come from the same DNA sample. Each retains its own mass and a link to the original tube.",
      sample_dna_before: "Intact DNA",
      sample_dna_after: "Fragments",
      sample_dna_input: "Excitation",
      sample_dna_output: "Fluorescence",
      sample_rna_change: "As RNA breaks down, fewer full-length transcripts remain. Short fragments still contribute to the total RNA mass.",
      sample_rna_action: "A fragment analyzer separates RNA by length. Short fragments and intact transcripts appear in different parts of the trace.",
      sample_rna_history: "Each RNA portion keeps its source ID. Its integrity can change independently after the split.",
      sample_rna_before: "Transcript",
      sample_rna_after: "Fragments",
      sample_rna_input: "RNA fragments",
      sample_rna_output: "Size profile",
      sample_protein_change: "A folded protein can unfold over time. Its shape changes while the length of its amino acid chain stays the same.",
      sample_protein_action: "An optical reader measures how much light the protein solution absorbs. This reading alone cannot establish whether the protein is folded.",
      sample_protein_history: "Both portions inherit the original protein mixture. Each subsequent measurement belongs to the portion that was tested.",
      sample_protein_before: "Folded",
      sample_protein_after: "Unfolded",
      sample_protein_input: "Incident light",
      sample_protein_output: "Transmitted light",
      sample_cell_change: "Cell viability can fall while the total count stays the same. The fading cells represent the loss of viability.",
      sample_cell_action: "An imager scans the field of view. Each detected cell contributes to the count for that field.",
      sample_cell_history: "Cell counts belong to individual portions. Both counts trace back to the same original suspension.",
      sample_cell_before: "Viable",
      sample_cell_after: "Nonviable",
      sample_cell_input: "Scan",
      sample_cell_output: "Detected cells",
      sample_molecule_change: "As a compound degrades, its amount falls and degradation products accumulate. The two are tracked separately.",
      sample_molecule_action: "A reader measures the light passing through the solution. Absorbing molecules reduce the intensity at the detector.",
      sample_molecule_history: "Each portion carries some of the original compound. A later reading links to its portion and the shared source.",
      sample_molecule_before: "Compound",
      sample_molecule_after: "Products",
      sample_molecule_input: "Incident light",
      sample_molecule_output: "Transmitted light",
      sample_lipid_change: "Lipid particles can vary in size. As the range of sizes widens, the average size tells less of the story.",
      sample_lipid_action: "A light scattering instrument detects fluctuations in scattered light to estimate particle size and dispersity.",
      sample_lipid_history: "Each portion traces back to the original lipid dispersion. Particle size measurements stay linked to the portion tested.",
      sample_lipid_before: "Similar size",
      sample_lipid_after: "Mixed sizes",
      sample_lipid_input: "Light beam",
      sample_lipid_output: "Scattering",
      sample_solvent_change: "As solvent evaporates, the liquid level falls. The same amount of dissolved ions occupies less volume, so the concentration rises.",
      sample_solvent_action: "A conductivity probe measures how readily the solution carries current. Dissolved ions contribute to that signal.",
      sample_solvent_history: "When the liquid splits, each portion receives solvent and ions. Its volume and ion content remain linked to the source.",
      sample_solvent_before: "Initial level",
      sample_solvent_input: "Ion motion",
      sample_solvent_output: "Conductivity",
      sample_solvent_after: "Less solvent",
      sample_solid_before: "Suspended",
      sample_solid_after: "Settled",
      sample_solid_input: "Shaking",
      sample_solid_output: "Resuspension",
      sample_solid_change: "Suspended particles settle toward the bottom while solvent evaporation lowers the liquid level.",
      sample_solid_action: "Shaking brings settled particles back into suspension. A reader can then detect a change in absorbance.",
      sample_solid_history: "Two portions of the same suspension go to separate wells. Each reading traces back to its well and the original suspension.",
      sample_action: "Instrument interaction",
      sample_history: "Sample lineage",
      sample_stop: "Pause animation",
      sample_start: "Play animation",
      sample_parent: "Source",
      sample_child: "Aliquot",
      dc_title: 'How LabDojo simulates a wet lab',
      dc_goal: 'Agents control virtual instruments and use readings and fault reports to decide what to do next.',
      dc_agent: 'Agent',
      dc_command: 'CLI commands',
      dc_observe: 'Observations',
      dc_instrument: 'Instrument modeling',
      dc_instrument_note: 'Instruments check their state, return noisy readings and report faults.',
      dc_routing: 'Workcell orchestration',
      dc_routing_note: 'A shared clock keeps instrument jobs and plate transfers in sync.',
      dc_dynamics: 'Sample dynamics',
      dc_dynamics_note: 'Particles settle, liquids evaporate and cells grow as time passes.',
      dc_composition: 'Sample composition',
      dc_composition_note: 'Track the amounts and origins of liquids, particles, nucleic acids, proteins and cells in each well.',
      skip: 'Skip to main content',
      nav_primary: 'Primary',
      nav_sim: 'Sim',
      nav_modules: 'Modules',
      modules_title: 'LabDojo modules',
      module_sim: 'Model instrument behavior, sample composition and dynamics, and workflows across multiple instruments.',
      module_calibrate: 'Calibrate instrument behavior, sample properties and dynamics against lab data. Measure the gap between simulation and reality.',
      module_eval: 'Define goals, resource limits and scoring rules. Assess how agents conduct experiments and the results they achieve.',
      module_bench: 'Use standard tasks to test how agents design and run experiments, analyze data and recover from failures.',
      module_train: 'Let agents run repeated experiments in a virtual lab and use observations and rewards to improve their decisions.',
      nav_instruments: 'Instruments',
      nav_samples: 'Samples',
      nav_workcells: 'Workcells',
      nav_replays: 'Replays',
      nav_docs: 'Docs',
      switch_language: 'Switch to Chinese',
      hero_line1: 'Foundry-scale wet lab simulation',
      hero_line2: 'for AI agent training and evaluation',
      replay_heading: 'Recorded runs',
      replay_subtitle: 'Inert beads · Blind simulation · gpt-6.2-sol',
      inert_open: 'Inert beads · Compare two runs',
      replay_choose: 'Choose a recorded run',
      replay_loading: 'Loading records',
      replay_prev: 'Previous step',
      replay_play: 'Play',
      replay_next: 'Next step',
      field_instruments: 'Lab Assets',
      field_components: 'Sample Components',
      field_actions: 'Instrument Actions',
      field_workcells: 'Workcells & Lines',
      field_code_label: 'Code on GitHub (opens in a new tab)',
      replay_open: 'Watch a recorded run',
      replay_caption: 'Task tools and public observations. The final check is separate from the model’s submission.',
      wall_title: 'Instrument modeling and catalog',
      wall_intro: 'LabDojo pairs a 3D model of the instrument with rules for how it responds to commands. The model checks whether the current instrument state allows an action, then simulates its effect on the sample or the reading it produces.',
      cat_all: 'All',
      cat_liquid: 'Liquid & Plate',
      cat_nucleic: 'Nucleic Acid & Cell',
      cat_analytical: 'Analytical & Protein',
      cat_transport: 'Transport & Storage',
      cat_labware: 'Labware & Carriers',
      search_label: 'Filter instruments',
      search_placeholder: 'Search catalog instruments...',
      empty_results: 'No instruments match the current filter.',
      copy_btn: 'Copy command',
      copied_btn: 'Copied',
      arch_title: "Automation lines and workcell orchestration",
      arch_sub: "LabDojo schedules instrument jobs and plate transfers on a shared clock. Explore each layout in 3D to see how its instruments connect.",
      arch_caption: "View mechanical motion and empty carriers on the selected line.",
      hall_caption: "Follow eight colour plates through imaging, mixing and verification in Foundry One, or compare two rule-based runs.",
      screening_note: "PF400 · 6-plate rail · XPeel ↔ BioShake ↔ CLARIOstar",
      chromatography_note: "PF400 + xArm 6 · 6-plate rail · 1260 ↔ 1290",
      materials_note: "xArm 6 · Pans, vials, capillaries & XRD holders",
      plate_note: "PF400 · Plate station · 405 TS ↔ BioShake ↔ Multidrop",
      water_note: "xArm 6 · 4 vial racks + 2 tube racks",
      optics_note: "PF400 · Stunner ↔ CLARIOstar Plus",
      dispensing_note: "PF400 · 6-plate rail · Plate hotel ↔ Flex ↔ Multidrop",
      workcell_choose: "Select a line or workstation",
      workcell_analysis: "Microplate processing & analysis",
      analysis_note: "Twin lanes · 4 PF400 arms · 8 docks · 2 waiting bays",
      analysis_caption: "Four PF400 arms face four pairs of instruments. Adjacent lanes leave room to pass. The Cytomat 2 C-LIN has an automatic gate and a fixed transfer station.",
      analysis_docks: "Dock view",
      analysis_incubator: "Cytomat",
      analysis_inventory: "Flex · a4S · KS 4000 · Cytomat 2 C-LIN · 5910 Ri · BioShake · XPeel · CLARIOstar Plus",
      analysis_schedule: "Two-plate scheduling",
      analysis_fault: "Fault recovery",
      screening_wide_range: "Wide-range readings",
      workcell_station_map_note: "Highlighted stations match the recorded devices. Arm positions are illustrative.",
      workcell_screening: "High-throughput screening",
      workcell_chromatography: "Chromatography",
      workcell_materials: "Solid materials characterization",
      workcell_plate: "Plate handling",
      workcell_water: "Water analysis",
      workcell_optics: "Optical characterization",
      workcell_dispensing: "Liquid handling",
      arm_sweep: "PF400 shoulder",
      maglev_play: "Play",
      maglev_pause: "Pause",
      maglev_loading: "Loading 3D view",
      maglev_retry: "Retry 3D view",
      workcell_maglev: "Maglev Loop",
      workcell_dna: "DNA Rail Line",
      workcell_l5_hall: "LabDojo Foundry One",
      workcell_open_replay: "Rule-based replay (4 zones)",
      workcell_foundry_dispatch: "179 steps · Colour QC",
      workcell_view_controls: "View controls",
      workcell_zoom_in: "Zoom in",
      workcell_zoom_out: "Zoom out",
      workcell_reset: "Reset view",
      workcell_open: "Open 3D view",
      workcell_close: "Close 3D",
      workcell_replay: "Replay",
      workcell_status_loading: "Loading the selected workcell.",
      workcell_status_ready: "Drag to rotate. Use the wheel or + and − to zoom.",
      workcell_support_error: "The 3D viewer could not start. Check that your browser supports WebGL 2, then retry.",
      workcell_load_error: "The selected workcell could not load. You can retry or switch workcells.",
      workcell_context_lost: "The browser lost its 3D graphics context. You can retry when it reconnects.",
      sample_title: "End-to-end experiment walkthrough",
      sample_intro: "Step through a recorded inert-bead run: agent command, workcell execution, aliquot lineage, public OD readout, next decision, and final verification.",
      rs_title: "Interactive simulation replays",
      rs_intro: "Scrub through recorded simulation commands, readings and device occupancy. Trace sample inputs by well in the first four scenarios.",
      rs_back_home: "Back to LabDojo home",
      re_title: "Experiments in Action",
      re_intro: "Watch agents operate instruments, interpret readings and adjust their next steps in simulated experiments.",
      re_open_all: "Explore full replay",
      re_loading: "Loading recorded simulation…",
      re_error: "Replay unavailable. Try again or open the full replay.",
      re_retry: "Retry",
      re_more: "Choose an experiment",
      re_c1_title: "Closed-loop dilution",
      re_c1_body: "Adjust liquid handling from a test read",
      re_c2_title: "Two-plate scheduling",
      re_c2_body: "Share seven devices between two plates",
      re_c3_title: "Fault recovery",
      re_c3_body: "Respond to a centrifuge imbalance",
      re_c4_title: "Wide-range quantification",
      re_c4_body: "Switch from absorbance to fluorescence",
      re_c5_title: "Foundry One",
      re_c5_body: "Inspect eight plates at work islands B1 and D1",
      re_arch_badge: "Rule-based simulation · LabDojo Foundry One",
      re_arch_title: "Two policies across four work zones",
      re_arch_body: "Start with the same seed and compare two responses to an unexpected reading. Follow the recorded decisions and handoffs. The 3D motion illustrates those events.",
      re_arch_cta: "Compare both runs",
      sample_source: "Source well",
      sample_diagnostic: "Diagnostic aliquot",
      sample_decision: "Then shake or continue",
      sample_verification: "Verification aliquot",
      sample_figure_caption: "A2 and A4 come directly from A1. Each run starts with its own plate.",
      sample_time: "Simulated time",
      sample_blank: "Blank paired with both reads",
      sample_state_title: "Modeled state",
      sample_state_text: "Shaking redistributes suspended beads before the second aliquot is drawn.",
      sample_observation_title: "Public observation",
      sample_observation_text: "The reader reports OD for each aliquot and its paired blank.",
      sample_table_caption: "Recorded net OD at 450 nm, after subtracting A3 (0.0000 OD in both runs)",
      sample_seed: "Seed",
      sample_choice: "Model choice",
      sample_shake: "Shake",
      sample_continue: "Continue",
      sample_link: "Samples and simulation clock",
      sample_setup_link: "Access scope & local setup",
      pillar1_link: 'Visibility & Replay Contract',
      footer_desc: 'Foundry-scale wet lab simulation for AI agent training and evaluation.',
      footer_feat_kernel: 'Unified LabWorld kernel and shared simulation clock',
      footer_feat_lineage: 'End-to-end sample tracking, composition dynamics, and provenance lineage',
      footer_feat_instruments: 'Physics-grounded instrument modeling with fault injection and 3D workcells',
      footer_feat_replay: 'Official CLI control modes, blind evaluation, and deterministic replay',
      footer_install_title: 'Local setup',
      copy_install: 'Copy commands',
      footer_wiki_title: 'Documentation',
      footer_install_link: 'Access Scope & Setup',
      footer_arch_link: 'System Architecture',
      footer_gates_link: 'Testing & Validation Gates',
      back_to_top: 'Back to top',
      close_btn: 'Close',
      detail_loading: 'Loading preview',
      detail_play: 'Play preview',
      detail_pause: 'Pause preview',
      detail_static: 'Static view',
      detail_mechanism: 'Moving parts',
      detail_turntable: 'Turntable view',
      detail_unavailable: 'Preview unavailable',
      dlg_instance: 'Scene instance',
      dlg_catalog_impl: 'Catalog behavior',
      dlg_status: 'CLI registration',
      dlg_scenario: 'Primary scenario',
      dlg_appearance: 'Website model',
      dlg_scenario_model: 'Scenario reference model',
      dlg_coverage: 'Verification boundary',
      cap_pose_preview: 'Change display pose (move_preview_pose)',
      caps_not_declared: 'Not declared in static catalog (see registered CLI modes)',
      dlg_caps: 'Static catalog capabilities',
      dlg_cli: 'CLI inspection',
      dlg_wiki_cta: 'Open Wiki Specification',
      dialog_open_replay: 'Open recorded replay',
      status_active: 'CLI official_ops registered',
      status_transport: 'Transport / robotic arm',
      status_workcell_line: 'Integrated 3D workcell line',
      status_labware: '3D Labware / Carrier model',
      status_pose_preview: 'Display poses only (preview_pose)',
      status_kernel: 'Simulator kernel ready',
      impl_behavior_model: 'Behavior model (behavior_model)',
      impl_runnable_example: 'Runnable example (runnable_example)',
      impl_definition: 'Base definition (definition)',
      impl_catalog_preview: 'Catalog preview (catalog_preview)',
      impl_catalog_only: 'Catalog entry (catalog_only)',
    },
    zh: {
      model_geometry: "三维结构",
      model_geometry_note: "仪器尺寸、可动部件和样品装载位置。",
      model_interface: "操作接口",
      model_interface_note: "可用指令、参数范围、单位和返回值。",
      model_behavior: "运行行为",
      model_behavior_note: "状态变化、作业耗时、资源占用、互锁与故障恢复。",
      model_sample: "样品作用",
      model_sample_note: "仪器操作如何改变样品的物理、化学或生物状态。",
      model_measurement: "测量响应",
      model_measurement_note: "样品性质、噪声、偏差和量程饱和如何影响读数。",
      component_dna: "DNA",
      component_dna_fields: "质量 · 完整性",
      component_dna_detail: "双链 DNA 的总量和完整性分别记录。即使总量相同，完整程度也可能不同。",
      component_rna: "RNA",
      component_rna_fields: "拷贝数 · 完整性",
      component_rna_detail: "RNA 模型区分总 RNA 的质量与特定转录本的拷贝数，并追踪完整性。",
      component_protein: "蛋白质与多肽",
      component_protein_fields: "折叠 · 链长",
      component_protein_detail: "蛋白质模型追踪折叠与聚集状态，多肽模型按链长区分不同组分。",
      component_cell: "细胞",
      component_cell_fields: "数量 · 活率",
      component_cell_detail: "细胞模型分别记录细胞总数和存活比例，追踪两者随时间的变化。",
      component_molecule: "小分子",
      component_molecule_fields: "含量 · 纯度",
      component_molecule_detail: "小分子样品中的目标化合物、杂质和降解产物分别记录，可以追踪各自的含量。",
      component_lipid: "脂质与纳米颗粒",
      component_lipid_fields: "粒径 · 分散性",
      component_lipid_detail: "脂质颗粒模型追踪平均粒径与分散性，并区分游离和已包封的物质。",
      component_solvent: "溶剂与离子",
      component_solvent_fields: "体积 · 离子含量",
      component_solvent_detail: "溶剂体积与离子含量分别记录。溶剂蒸发时，离子浓度可能随之改变。",
      component_solid: "固体与颗粒",
      component_solid_fields: "粒径 · 沉降",
      component_solid_detail: "粉末模型记录粒径。对于悬浮液，仿真还区分悬浮颗粒和已经沉底的颗粒。",
      film_title: "项目概览",
      film_intro: "LabDojo 是由",
      film_context: "开发的湿实验仿真平台，研究者可以在这里训练和评测 AI 智能体。在 Sim 中，智能体通过命令行接口（CLI）操作单台仪器或调度整条自动化产线。Calibrate 利用实测数据校准仪器响应和样品动力学参数。",
      film_dynamics: "读数异常时，智能体该复测、检查仪器，还是调整实验计划？通过 Train，智能体可以在反复实验中改进决策。Eval 检验智能体能否在预算内完成实验目标，Bench 提供标准任务，让研究者在相同条件下比较不同智能体的表现。",
      sample_detail_title: "样品组成与动态演化",
      sample_model: "LabDojo 记录每份样品的组成，模拟样品随时间和仪器操作发生的变化，并追踪每次分样的来源与去向。",
      sample_mix: "样品组成",
      sample_change: "动态演化",
      sample_dna_change: "DNA 长链可能断成短片段。即使 DNA 总量不变，完整性也会下降。",
      sample_dna_action: "读板仪检测染料与双链 DNA 结合后发出的荧光。单凭荧光强度无法判断片段长短。",
      sample_dna_history: "两份 DNA 分样分别记录各自的质量，都能追溯到同一支原样管。",
      sample_dna_before: "完整长链",
      sample_dna_after: "短片段",
      sample_dna_input: "激发光",
      sample_dna_output: "荧光",
      sample_rna_change: "RNA 逐渐降解时，完整转录本减少。剩下的短片段仍计入 RNA 总量。",
      sample_rna_action: "片段分析仪按长度区分 RNA。短片段和完整转录本在谱图上的位置不同。",
      sample_rna_history: "每份 RNA 都保留原样编号。分样后，两份 RNA 的完整性可以分别变化。",
      sample_rna_before: "完整转录本",
      sample_rna_after: "降解片段",
      sample_rna_input: "RNA 片段",
      sample_rna_output: "长度分布",
      sample_protein_change: "折叠的蛋白质可能逐渐展开。分子形状改变了，氨基酸链的长度仍然相同。",
      sample_protein_action: "光学仪器测量蛋白质溶液的吸光度。单凭这个读数无法判断蛋白质是否折叠。",
      sample_protein_history: "两份分样来自同一份蛋白质混合物。每次测量都关联到实际受测的那一份。",
      sample_protein_before: "折叠态",
      sample_protein_after: "展开态",
      sample_protein_input: "入射光",
      sample_protein_output: "透射光",
      sample_cell_change: "细胞总数不变时，活率也可能下降。图中颜色变淡的细胞表示失去活性的部分。",
      sample_cell_action: "成像仪扫描视野，识别其中的细胞并统计数量。",
      sample_cell_history: "两份细胞悬液分别记录细胞数量，计数结果都能追溯到同一份原始悬液。",
      sample_cell_before: "存活细胞",
      sample_cell_after: "失活细胞",
      sample_cell_input: "扫描视野",
      sample_cell_output: "识别细胞",
      sample_molecule_change: "目标化合物降解后，原有分子减少，降解产物增多。两者分别记录。",
      sample_molecule_action: "读板仪测量透过溶液的光。小分子吸收部分入射光，探测器接收到的光随之减弱。",
      sample_molecule_history: "原样中的化合物分到两个容器中。后续读数关联各自的容器和共同来源。",
      sample_molecule_before: "目标分子",
      sample_molecule_after: "降解产物",
      sample_molecule_input: "入射光",
      sample_molecule_output: "透射光",
      sample_lipid_change: "脂质颗粒大小不一。粒径分布变宽时，只看平均粒径就容易忽略颗粒间的差异。",
      sample_lipid_action: "光散射仪检测散射光强度的波动，用来估计颗粒的大小和分散性。",
      sample_lipid_history: "每份分样都能追溯到原始脂质分散液。粒径读数与受测的那一份关联。",
      sample_lipid_before: "粒径接近",
      sample_lipid_after: "粒径分散",
      sample_lipid_input: "入射光",
      sample_lipid_output: "散射光",
      sample_solvent_change: "溶剂蒸发后液面下降。同样多的离子留在更少的液体里，浓度随之升高。",
      sample_solvent_action: "电导探头测量溶液的导电能力。溶液中的离子参与导电，影响测得的信号。",
      sample_solvent_history: "分样时，溶剂和离子一起进入两个容器。各自的液体体积和离子含量都能追溯到原样。",
      sample_solvent_before: "初始液面",
      sample_solvent_input: "离子移动",
      sample_solvent_output: "电导率",
      sample_solvent_after: "液面下降",
      sample_solid_before: "悬浮",
      sample_solid_after: "沉降",
      sample_solid_input: "振荡",
      sample_solid_output: "颗粒重悬",
      sample_solid_change: "悬浮颗粒逐渐沉向容器底部，溶剂蒸发使液面下降。",
      sample_solid_action: "振荡使沉底的颗粒重新悬浮。颗粒分布改变后，读板仪测得的吸光度也可能随之变化。",
      sample_solid_history: "同一份颗粒悬液分到两个孔中。每次读数都能追溯到对应孔位和原始悬液。",
      sample_action: "仪器与样品交互",
      sample_history: "样品谱系",
      sample_stop: "暂停动画",
      sample_start: "播放动画",
      sample_parent: "原样",
      sample_child: "分样",
      dc_title: 'LabDojo 如何模拟湿实验室？',
      dc_goal: '智能体操控虚拟仪器，根据读数和故障提示决定下一步操作。',
      dc_agent: '智能体',
      dc_command: '下达 CLI 指令',
      dc_observe: '返回观测结果',
      dc_instrument: '仪器建模',
      dc_instrument_note: '仪器根据当前状态响应指令，返回带有测量误差的读数或故障提示。',
      dc_routing: '工作站编排',
      dc_routing_note: '统一时钟协调仪器作业和搬板，记录每块板何时到达哪台设备。',
      dc_dynamics: '样品动态演化',
      dc_dynamics_note: '随时间推进，颗粒会沉降，液体会蒸发，细胞会生长。',
      dc_composition: '多组分样品状态',
      dc_composition_note: '逐孔追踪液体、颗粒、核酸、蛋白质和细胞的含量与来源。',
      skip: '跳至正文内容',
      nav_primary: '网站导航',
      nav_sim: '仿真原理',
      nav_modules: '功能模块',
      modules_title: 'LabDojo 的五个模块',
      module_sim: '模拟仪器行为、样品组成与动态演化，以及多设备协同执行的实验过程。',
      module_calibrate: '利用实验数据校准仪器行为、样品状态与动力学参数，量化仿真与真实实验之间的差距。',
      module_eval: '定义实验目标、资源约束与评分规则，评估智能体的实验执行过程和最终实验结果。',
      module_bench: '通过标准化实验任务，衡量智能体的实验设计、操作执行、数据分析与异常恢复能力。',
      module_train: '提供可重复交互的虚拟实验环境，让智能体根据实验观测与奖励反馈改进决策策略。',
      nav_instruments: '仪器目录',
      nav_samples: '样品',
      nav_workcells: '3D 工作站',
      nav_replays: '实验回放',
      nav_docs: '开发文档',
      switch_language: '切换到英文',
      hero_line1: '面向 AI 智能体训练与评测的',
      hero_line2: '工厂级湿实验仿真平台',
      replay_heading: '运行记录',
      replay_subtitle: '惰性微珠 · 仿真盲测 · gpt-6.2-sol',
      inert_open: '惰性微珠 · 对照两次运行',
      replay_choose: '选择一个运行记录',
      replay_loading: '正在加载记录',
      replay_prev: '上一步',
      replay_play: '播放',
      replay_next: '下一步',
      field_instruments: '实验室资产',
      field_components: '样品组分',
      field_actions: '仪器操作',
      field_workcells: '工作站与产线',
      field_code_label: 'Code，在新标签页查看 GitHub 代码',
      replay_open: '观看一次实验',
      replay_caption: '按任务工具整理的公开观测摘要。模型提交后，评测器另行核验。',
      wall_title: '仪器建模与目录',
      wall_intro: 'LabDojo 将仪器的三维结构与操作规则结合起来。收到智能体的指令后，模型先根据仪器状态判断能否执行，再模拟操作对样品的影响，或根据样品状态生成测量读数。',
      cat_all: '全部',
      cat_liquid: '移液与微孔板',
      cat_nucleic: '核酸与细胞',
      cat_analytical: '分析与蛋白',
      cat_transport: '转运与存储',
      cat_labware: '耗材与载具',
      search_label: '检索仪器',
      search_placeholder: '搜索目录仪器型号或实例名...',
      empty_results: '没有匹配当前筛选条件的仪器。',
      copy_btn: '复制命令',
      copied_btn: '已复制',
      arch_title: "自动化产线与工作站编排",
      arch_sub: "LabDojo 用统一时钟调度仪器作业和样品转运。选择下方的 3D 布局，查看工作站内的仪器如何衔接。",
      arch_caption: "查看所选产线上的机械动作和空载具转运。",
      hall_caption: "跟随 Agent 检查 8 块色板，对比混匀前后的图像与读数，或查看四工区策略对照。",
      screening_note: "PF400 · 六板导轨 · XPeel ↔ BioShake ↔ CLARIOstar",
      chromatography_note: "PF400 + xArm 6 · 六板导轨 · 1260 ↔ 1290",
      materials_note: "xArm 6 · 六位混装 · 坩埚、样品瓶、毛细管和 XRD 样品架",
      plate_note: "PF400 · 微孔板工位 · 405 TS ↔ BioShake ↔ Multidrop",
      water_note: "xArm 6 · 六位混装 · 4 个样品瓶架和 2 个试管架",
      optics_note: "PF400 · Stunner ↔ CLARIOstar Plus",
      dispensing_note: "PF400 · 六板导轨 · 板库 ↔ Flex ↔ Multidrop",
      workcell_choose: "选择产线或工作站",
      workcell_analysis: "微孔板处理与分析",
      analysis_note: "磁悬浮双道 · 4 台 PF400 · 8 个交接位 · 2 个等候位",
      analysis_caption: "四台 PF400 各面向两台仪器。磁悬浮双道紧邻，动子可借道绕行。Cytomat 2 C-LIN 通过自动闸门和固定交接台交接孔板。",
      analysis_docks: "俯视泊位",
      analysis_incubator: "Cytomat",
      analysis_inventory: "Flex · a4S · KS 4000 · Cytomat 2 C-LIN · 5910 Ri · BioShake · XPeel · CLARIOstar Plus",
      analysis_schedule: "双板并发调度",
      analysis_fault: "故障恢复",
      screening_wide_range: "宽量程定量读数",
      workcell_station_map_note: "工位图标出与记录匹配的设备。机械臂位置仅供参考。",
      workcell_screening: "高通量筛选",
      workcell_chromatography: "色谱分析",
      workcell_materials: "固体材料表征",
      workcell_plate: "微孔板处理",
      workcell_water: "水质分析",
      workcell_optics: "光学表征",
      workcell_dispensing: "液体处理",
      arm_sweep: "PF400 肩关节",
      maglev_play: "播放",
      maglev_pause: "暂停",
      maglev_loading: "正在加载 3D 视图",
      maglev_retry: "重试 3D 视图",
      workcell_maglev: "磁悬浮环线",
      workcell_dna: "DNA 导轨产线",
      workcell_l5_hall: "LabDojo Foundry One",
      workcell_open_replay: "四工区规则回放",
      workcell_foundry_dispatch: "色板质检 · 179 步",
      workcell_view_controls: "视角控制",
      workcell_zoom_in: "放大",
      workcell_zoom_out: "缩小",
      workcell_reset: "复位视角",
      workcell_open: "打开 3D 视图",
      workcell_close: "关闭 3D",
      workcell_replay: "重播",
      workcell_status_loading: "正在加载所选产线。",
      workcell_status_ready: "拖动旋转，滚轮或 +、− 键缩放。",
      workcell_support_error: "3D 视图未能启动。请检查浏览器是否支持 WebGL 2，再重试。",
      workcell_load_error: "所选产线未能加载。可以重试或切换产线。",
      workcell_context_lost: "浏览器的 3D 图形连接已中断，恢复后可重试。",
      sample_title: "一次完整的实验闭环演示",
      sample_intro: "逐步查看真实记录的惰性微珠闭环：智能体发命令、设备执行、孔位分样、公开 OD 读数、下一步决策与最终严格回放验收。",
      rs_title: "交互式仿真回放",
      rs_intro: "拖动时间轴，对照仿真记录中的指令、读数和设备占用。前四个场景还可按孔追溯样品来源。",
      rs_back_home: "返回 LabDojo 首页",
      re_title: "实验实况",
      re_intro: "在仿真回放中，看智能体如何操作仪器、解读读数，再决定下一步。",
      re_open_all: "查看完整回放",
      re_loading: "正在加载仿真记录…",
      re_error: "回放加载失败，可以重试或打开完整回放。",
      re_retry: "重试",
      re_more: "选择实验",
      re_c1_title: "闭环梯度稀释纠偏",
      re_c1_body: "依据试读结果调整移液",
      re_c2_title: "双板并发调度",
      re_c2_body: "协调两块板共用的七台设备",
      re_c3_title: "故障检测与恢复",
      re_c3_body: "处理离心机失衡停机",
      re_c4_title: "宽量程定量",
      re_c4_body: "从吸光度切换到荧光检测",
      re_c5_title: "Foundry One",
      re_c5_body: "在 B1 和 D1 两个工作岛检查八块色板",
      re_arch_badge: "规则策略仿真记录 · LabDojo Foundry One",
      re_arch_title: "两种策略，同一套四工区",
      re_arch_body: "从同一随机种子出发，对照两种策略如何处理一条异常读数。逐步查看仿真记录里的决策和转运，3D 动作用于示意。",
      re_arch_cta: "对比两条轨迹",
      sample_source: "源孔",
      sample_diagnostic: "诊断分样",
      sample_decision: "根据读数振荡或继续",
      sample_verification: "验证分样",
      sample_figure_caption: "A2 和 A4 都直接从 A1 分样。两次运行各用一块独立的板。",
      sample_time: "仿真时点",
      sample_blank: "两次读板共用的空白孔",
      sample_state_title: "仿真样品状态",
      sample_state_text: "第二次取样前，振荡会让孔内微珠重新分布。",
      sample_observation_title: "可见读数",
      sample_observation_text: "读板仪返回分样孔和对应空白孔的 OD。",
      sample_table_caption: "公开记录中的 450 nm 净 OD，扣除 A3 空白，两次空白均为 0.0000 OD。",
      sample_seed: "种子",
      sample_choice: "模型选择",
      sample_shake: "振荡",
      sample_continue: "继续",
      sample_link: "样品与仿真时钟",
      sample_setup_link: "访问范围与本地配置",
      pillar1_link: '查看可见性与回放契约',
      footer_desc: '面向 AI 智能体训练与评测的工厂级湿实验仿真平台',
      footer_feat_kernel: '统一 LabWorld 内核与共享仿真时钟',
      footer_feat_lineage: '全流程样品追踪、多组分演化与谱系溯源',
      footer_feat_instruments: '物理机理仪器建模、故障注入与 3D 联机工作站',
      footer_feat_replay: '标准 CLI 操控接口、盲测评分与严格确定性回放',
      footer_install_title: '本地安装',
      copy_install: '复制命令',
      footer_wiki_title: '开发者文档',
      footer_install_link: '访问范围与环境配置',
      footer_arch_link: '系统架构概览',
      footer_gates_link: '测试与校验门禁',
      back_to_top: '返回顶部',
      close_btn: '关闭',
      detail_loading: '正在加载预览',
      detail_play: '播放预览',
      detail_pause: '暂停预览',
      detail_static: '静态图',
      detail_mechanism: '部件动作',
      detail_turntable: '旋转检视',
      detail_unavailable: '预览加载失败',
      dlg_instance: '场景实例名',
      dlg_catalog_impl: '目录行为标签',
      dlg_status: 'CLI 模式登记',
      dlg_scenario: '代表场景',
      dlg_appearance: '官网外观型号',
      dlg_scenario_model: '场景参考型号',
      dlg_coverage: '验证覆盖边界',
      cap_pose_preview: '切换展示姿态（move_preview_pose）',
      caps_not_declared: '静态目录未声明（已登记 CLI 模式见上）',
      dlg_caps: '静态目录能力',
      dlg_cli: 'CLI 检视命令',
      dlg_wiki_cta: '打开 Wiki 详情页',
      dialog_open_replay: '打开录制回放',
      status_active: 'CLI official_ops 已登记',
      status_transport: '转运平台 / 机械臂',
      status_workcell_line: '多工区集成 3D 产线',
      status_labware: '3D 耗材与载具模型',
      status_pose_preview: '仅展示姿态（preview_pose）',
      status_kernel: '仿真内核就绪',
      impl_behavior_model: '行为模型（behavior_model）',
      impl_runnable_example: '可运行示例（runnable_example）',
      impl_definition: '基础定义（definition）',
      impl_catalog_preview: '目录预览（catalog_preview）',
      impl_catalog_only: '仅目录项（catalog_only）',
    },
  };

  const state = {
    lang: new URLSearchParams(location.search).get('lang') === 'zh' ? 'zh' : 'en',
    catalog: null,
    catalogExtras: null,
    catalogScale: null,
    scaleEntries: null,
    activeCategory: 'all',
    searchQuery: '',
    activeDialogItem: null,
    activeDialogTrigger: null,
    items: [],
  };

  let revealObserver = null;
  let detailMotion;
  let inspector;
  let replayStage = null;

  function initRevealObserver() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -3% 0px', threshold: 0.01 }
    );
    observeReveals(document);
  }

  function observeReveals(root) {
    const els = root.querySelectorAll('[data-reveal]:not(.is-in)');
    if (!revealObserver) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const vh = window.innerHeight || 900;
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.98 && rect.bottom > 0) {
        el.classList.add('is-in');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function t(key) {
    return (STRINGS[state.lang] && STRINGS[state.lang][key]) || STRINGS.en[key] || key;
  }

  function wikiHrefFor(enPath) {
    if (state.lang === 'zh') {
      if (enPath === 'docs/') return 'docs/zh/';
      if (enPath.startsWith('docs/')) return 'docs/zh/' + enPath.slice('docs/'.length);
    }
    return enPath;
  }

  function localizedPageHref(baseHref) {
    if (!baseHref) return baseHref;
    const [pathAndQuery, hash] = baseHref.split('#');
    const [path, query] = pathAndQuery.split('?');
    const params = new URLSearchParams(query || '');
    if (state.lang === 'zh') params.set('lang', 'zh');
    else params.delete('lang');
    const q = params.toString();
    return `${path}${q ? `?${q}` : ''}${hash ? `#${hash}` : ''}`;
  }

  let updateSamples;

  function applyLanguage() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hans' : 'en';
    if (document.body.classList.contains('is-replays-page')) {
      document.title = state.lang === 'zh'
        ? 'LabDojo 实验回放 · 多设备仿真记录'
        : 'LabDojo | Recorded simulations';
    } else {
      const zh = state.lang === 'zh';
      const tagline = [t('hero_line1'), t('hero_line2')].join(zh ? '' : ' ');
      document.title = 'LabDojo | ' + tagline;
      const description = document.querySelector('meta[name="description"]');
      if (description) description.content = tagline + (zh
        ? '。探索虚拟仪器、自动化工作站和交互式实验回放。'
        : '. Explore virtual instruments, automated workcells and interactive experiment replays.');
    }
    const film = document.getElementById('intro-film');
    if (film) film.poster = 'assets/film/cover-' + (state.lang === 'zh' ? 'zh' : 'en') + '.jpg';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && STRINGS[state.lang][key]) {
        setBrandText(el, STRINGS[state.lang][key]);
      }
    });
    for (const [selector, attribute, key] of [
      ['[data-i18n-alt]', 'alt', 'i18nAlt'],
      ['[data-i18n-label]', 'aria-label', 'i18nLabel'],
      ['[data-i18n-title]', 'title', 'i18nTitle'],
    ]) {
      document.querySelectorAll(selector).forEach(el => el.setAttribute(attribute, t(el.dataset[key])));
    }
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key && STRINGS[state.lang][key]) {
        el.setAttribute('placeholder', STRINGS[state.lang][key]);
      }
    });
    document.querySelectorAll('[data-wiki-link]').forEach((a) => {
      const base = a.getAttribute('data-wiki-link');
      if (base) a.setAttribute('href', wikiHrefFor(base));
    });
    document.querySelectorAll('[data-replay-link]').forEach((a) => {
      const base = a.getAttribute('data-replay-link');
      if (base) a.setAttribute('href', localizedPageHref(base));
    });
    document.querySelectorAll('[data-home-link]').forEach((a) => {
      const base = a.getAttribute('data-home-link');
      if (base) a.setAttribute('href', localizedPageHref(base));
    });
    document.querySelectorAll('[data-lang-label]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-lang-label') === state.lang);
    });
    updateSamples?.();
    replayStage?.setLang(state.lang);

    if (state.catalog) {
      renderCatalogSummaries();
      renderCategoryCounts();
      renderInstruments();
      const dlg = document.getElementById('instrument-dialog');
      if (state.activeDialogItem && dlg?.open) {
        const inst = state.activeDialogItem;
        if (!isDirectWorkcell3D(inst)) populateDialog(inst);
      }
    }
  }

  function renderCatalogSummaries() {
    const breakdown = document.getElementById('catalog-breakdown');
    if (!breakdown || !state.catalogExtras) return;
    const labware = state.catalogExtras.labware_carriers.length;
    const equipment = state.items.length - labware;
    breakdown.textContent = state.lang === 'zh'
      ? `${equipment} 项仪器与设备 · ${labware} 项耗材与载具`
      : `${equipment} equipment models · ${labware} labware and carrier items`;
    breakdown.hidden = false;
  }

  function renderFieldMetrics(metrics) {
    const inventory = document.querySelector('.field-inventory');
    const cells = Array.from(inventory.querySelectorAll('[data-field-metric]'));
    const counts = cells.map(cell => metrics?.[cell.dataset.fieldMetric]);
    if (!counts.every(count => Number.isInteger(count) && count >= 0)) return;
    cells.forEach((cell, index) => { cell.textContent = String(counts[index]); });
    inventory.hidden = false;
  }

  const INLINE_3D_BY_ASSET = {
    l5_biofoundry_hall: 'l5_biofoundry_hall',
    maglev_line: 'maglev_line',
    rail_arm: 'dna_rail_automation',
  };

  function isDirectWorkcell3D(item) {
    return item.kind === 'workcell_line' && item.inline_assembly_id && !item.replay_href;
  }

  function prepareCatalog() {
    const extras = state.catalogExtras;
    const lines = extras?.workcell_line_assets || Object.keys(INLINE_3D_BY_ASSET);
    const instruments = state.catalog.instruments.map(inst => ({
      ...inst,
      display_category: lines.includes(inst.asset) ? 'workcell-lines' : inst.category,
      inline_assembly_id: inst.inline_assembly_id || INLINE_3D_BY_ASSET[inst.asset],
    }));
    const workcells = extras?.extra_workcell_lines || [];
    // Keep the complete asset list for the hero and the scale manifest. Only
    // omit assemblies with their own gallery entry from the searchable catalog.
    const gallery = new Set(Array.from(document.querySelectorAll('#workcell-gallery [data-open-assembly]'),
      button => button.dataset.openAssembly));
    state.items = [
      ...[...instruments, ...workcells].filter(item => !gallery.has(item.inline_assembly_id)),
      ...(extras?.labware_carriers || []),
    ];
    return { instruments, workstations: workcells.filter(isDirectWorkcell3D) };
  }

  function renderCategoryCounts() {
    if (!state.catalog) return;
    const items = state.items;
    const allCount = document.getElementById('count-all');
    if (allCount) allCount.textContent = String(items.length);
  }

  function renderInstruments() {
    const grid = document.getElementById('instrument-grid');
    const countEl = document.getElementById('instrument-count');
    if (!grid || !state.catalog) return;

    const allItems = state.items;
    const query = state.searchQuery.trim().toLowerCase();
    const list = allItems.filter((inst) => {
      const cat = inst.category;
      if (state.activeCategory !== 'all' && cat !== state.activeCategory) {
        return false;
      }
      if (!query) return true;
      const hay = [
        inst.asset,
        inst.name_en,
        inst.name_zh,
        inst.full_name_en,
        inst.full_name_zh,
        inst.card_type_zh,
        inst.card_model_zh,
        inst.default_instance,
        ...(inst.capabilities || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(query);
    });

    if (countEl) {
      countEl.textContent = query || state.activeCategory !== 'all' ? `${list.length} / ${allItems.length}` : '';
    }

    const focused = grid.contains(document.activeElement) ? document.activeElement.dataset.asset : null;
    grid.textContent = '';
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = t('empty_results');
      grid.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((inst, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inst-tile';
      btn.setAttribute('data-asset', inst.asset);
      if (inst.kind === 'workcell_line') btn.dataset.workcell = 'true';
      if (inst.preview_width) btn.dataset.previewWidth = String(inst.preview_width);
      if (inst.preview_height) btn.dataset.previewHeight = String(inst.preview_height);
      if (!state.catalogScale && idx < 21) {
        btn.setAttribute('data-reveal', '');
        btn.style.setProperty('--delay', `${(idx % 7) * 35}ms`);
      }

      const img = document.createElement('img');
      img.className = 'inst-thumb';
      const scaled = state.catalogScale?.entries[inst.asset];
      img.src = scaled?.source ?? inst.image;
      img.alt = '';
      img.width = scaled?.width_px ?? inst.preview_width ?? 640;
      img.height = scaled?.height_px ?? inst.preview_height ?? 480;
      img.loading = 'lazy';
      img.decoding = 'async';

      const name = document.createElement('span');
      name.className = 'inst-name';
      if (state.lang === 'zh' && inst.card_type_zh && inst.card_model_zh) {
        name.classList.add('inst-name--bilingual');
        const type = document.createElement('span');
        type.className = 'inst-type';
        type.textContent = inst.card_type_zh;
        const model = document.createElement('span');
        model.className = 'inst-model';
        setBrandText(model, inst.card_model_zh);
        name.append(type, model);
      } else {
        setBrandText(name, state.lang === 'zh' ? inst.name_zh : inst.name_en);
      }

      if (scaled || inst.is_extra_showcase) {
        const figure = document.createElement('span');
        figure.className = 'inst-figure';
        figure.append(img);
        btn.append(figure, name);
      } else {
        btn.append(img, name);
      }
      btn.addEventListener('click', () => openInstrumentDialog(inst, btn));
      frag.appendChild(btn);
    });

    grid.appendChild(frag);
    state.catalogScale?.refresh();
    if (focused) [...grid.querySelectorAll('.inst-tile')].find(tile => tile.dataset.asset === focused)?.focus({ preventScroll: true });
    observeReveals(grid);
  }

  function populateDialog(inst) {
    const title = document.getElementById('dialog-title');
    const meta = document.getElementById('dialog-asset-meta');
    const img = document.getElementById('dialog-img');
    const instEl = document.getElementById('dialog-instance');
    const implEl = document.getElementById('dialog-catalog-impl');
    const statusEl = document.getElementById('dialog-status');
    const scenEl = document.getElementById('dialog-scenario');
    const covEl = document.getElementById('dialog-coverage');
    const capsEl = document.getElementById('dialog-caps');
    const cmdEl = document.getElementById('dialog-cmd');
    const wikiLink = document.getElementById('dialog-wiki-link');

    const zh = state.lang === 'zh';
    const fullName = zh ? inst.full_name_zh : inst.full_name_en;
    document.getElementById('dialog-appearance-fact').hidden = !inst.scenario_model;
    document.getElementById('dialog-scenario-model-fact').hidden = !inst.scenario_model;
    document.getElementById('dialog-appearance').textContent = inst.scenario_model ? fullName : '';
    document.getElementById('dialog-scenario-model').textContent = inst.scenario_model || '';
    if (title) setBrandText(title, fullName);
    const cliBlock = document.getElementById('dialog-cli-block');
    const copyCmdBtn = document.getElementById('dialog-copy-cmd');
    const open3dBtn = document.getElementById('dialog-open-3d');
    if (meta) {
      if (inst.kind === 'labware_carrier') {
        meta.textContent = zh ? `${inst.asset} · 3D 耗材 / 载具模型` : `${inst.asset} · 3D Labware / Carrier`;
      } else if (inst.kind === 'workcell_line') {
        meta.textContent = inst.asset === 'l5_biofoundry_hall'
          ? (zh ? '四个工区，六个工作岛' : 'Four zones, six work islands')
          : zh ? `${inst.asset} · 3D 工作站` : `${inst.asset} · 3D Workcell`;
      } else {
        meta.textContent = zh
          ? `${inst.asset} · ${inst.scenario_count} 份公开场景`
          : `${inst.asset} · ${inst.scenario_count} public scenario(s)`;
      }
    }
    if (img) {
      if (img.getAttribute('src') !== inst.image) img.src = inst.image;
      img.alt = fullName;
    }
    // Some catalog models have no bound public instance. Never offer a
    // placeholder as a runnable command or use an asset ID as a scenario.
    const hasInstance = Boolean(inst.default_instance && inst.default_instance !== '<device_id>');
    if (instEl) {
      instEl.closest('div').hidden = !hasInstance;
      instEl.textContent = hasInstance ? inst.default_instance : '';
    }
    if (implEl) {
      const implKey = `impl_${inst.catalog_implementation || 'behavior_model'}`;
      implEl.textContent = STRINGS[state.lang]?.[implKey] ? t(implKey) : String(inst.catalog_implementation || '');
    }
    if (statusEl) {
      const skey =
        inst.kind === 'workcell_line'
          ? 'status_workcell_line'
          : inst.kind === 'labware_carrier'
          ? 'status_labware'
          : inst.pose_preview_only
          ? 'status_pose_preview'
          : inst.official_ops_status === 'active'
          ? 'status_active'
          : inst.official_ops_status === 'transport'
          ? 'status_transport'
          : 'status_kernel';
      let statusText = t(skey);
      if (inst.official_ops_status === 'active' && inst.opt_in_action_count > 0) {
        statusText += zh ? `（${inst.opt_in_action_count} 动作）` : ` (${inst.opt_in_action_count} actions)`;
      }
      if (Array.isArray(inst.cli_modes) && inst.cli_modes.length) {
        statusText += ` · ${inst.cli_modes.join(', ')}`;
      }
      statusEl.textContent = statusText;
    }
    if (scenEl) {
      scenEl.closest('div').hidden = !inst.instance_source_scenario;
      scenEl.textContent = inst.instance_source_scenario || '';
    }
    if (covEl) {
      covEl.textContent = (zh ? inst.verification_boundary_zh : inst.verification_boundary_en) || '';
    }
    if (capsEl) {
      capsEl.textContent = '';
      if (Array.isArray(inst.capabilities) && inst.capabilities.length) {
        inst.capabilities.forEach((cap) => {
          const li = document.createElement('li');
          li.textContent = inst.pose_preview_only ? t('cap_pose_preview') : cap;
          capsEl.appendChild(li);
        });
      } else {
        const li = document.createElement('li');
        li.textContent = t('caps_not_declared');
        capsEl.appendChild(li);
      }
    }
    const hasCmd = hasInstance && Boolean(inst.sample_command);
    if (cliBlock) cliBlock.hidden = !hasCmd;
    if (copyCmdBtn) {
      copyCmdBtn.hidden = !hasCmd;
      copyCmdBtn.disabled = !hasCmd;
    }
    if (cmdEl) cmdEl.textContent = hasCmd ? inst.sample_command : '';
    if (open3dBtn) {
      const assemblyId = inst.inline_assembly_id || '';
      const hasAssemblyTarget = Boolean(inspector?.canOpen(assemblyId));
      open3dBtn.hidden = !hasAssemblyTarget;
      open3dBtn.disabled = !hasAssemblyTarget;
      open3dBtn.dataset.inlineAssemblyId = hasAssemblyTarget ? assemblyId : '';
    }
    if (wikiLink) {
      if (inst.replay_href) {
        wikiLink.hidden = false;
        wikiLink.dataset.i18n = 'dialog_open_replay';
        wikiLink.setAttribute('href', localizedPageHref(inst.replay_href));
        wikiLink.removeAttribute('aria-disabled');
        wikiLink.removeAttribute('tabindex');
        wikiLink.textContent = t('dialog_open_replay');
      } else if (inst.wiki_en || inst.wiki_zh) {
        const href = zh ? (inst.wiki_zh || inst.wiki_en) : (inst.wiki_en || inst.wiki_zh);
        wikiLink.hidden = false;
        wikiLink.dataset.i18n = 'dlg_wiki_cta';
        wikiLink.setAttribute('href', href);
        wikiLink.removeAttribute('aria-disabled');
        wikiLink.removeAttribute('tabindex');
        wikiLink.textContent = t('dlg_wiki_cta');
      } else {
        wikiLink.hidden = true;
        wikiLink.dataset.i18n = 'dlg_wiki_cta';
        wikiLink.removeAttribute('href');
        wikiLink.setAttribute('aria-disabled', 'true');
        wikiLink.tabIndex = -1;
      }
    }
  }

  function openInstrumentDialog(item, trigger) {
    if (isDirectWorkcell3D(item) && inspector?.canOpen(item.inline_assembly_id)) {
      inspector.open(item.inline_assembly_id, trigger);
      return;
    }
    const dlg = document.getElementById('instrument-dialog');
    if (!dlg) return;
    state.activeDialogItem = item;
    state.activeDialogTrigger = trigger;
    populateDialog(item);
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    // Labware and the hall have stills, not single-device animation sheets.
    dlg.querySelector('.dialog-motion-controls').hidden = Boolean(item.is_extra_showcase);
    if (item.is_extra_showcase) detailMotion?.close();
    else detailMotion?.open(item.asset);
  }

  function wireTablistKeyboard(containerSelector, onSelect) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    container.addEventListener('keydown', (event) => {
      const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
      const current = tabs.indexOf(document.activeElement);
      if (current === -1) return;
      let next = current;
      if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      onSelect(tabs[next]);
    });
  }

  async function copyText(text, btn) {
    const clean = text.replace(/^\$\s+/, '');
    try {
      await navigator.clipboard.writeText(clean);
      const prev = btn.textContent;
      btn.textContent = t('copied_btn');
      window.setTimeout(() => {
        btn.textContent = prev;
      }, 1500);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  function wireEvents() {
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        // Translation can reflow earlier chapters while a smooth anchor jump is finishing.
        // Re-align a nearby target only. A stale hash must not undo a manual scroll.
        const target = document.getElementById(location.hash.slice(1));
        const atAnchor = target?.matches('main > section, #sim, #products') &&
          Math.abs(target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop)) < 96;
        state.lang = state.lang === 'en' ? 'zh' : 'en';
        const url = new URL(location.href);
        if (state.lang === 'zh') {
          url.searchParams.set('lang', 'zh');
        } else {
          url.searchParams.delete('lang');
        }
        history.replaceState(history.state, '', url);
        applyLanguage();
        if (atAnchor) requestAnimationFrame(() => {
          if (location.hash === url.hash) target.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
      });
    }

    const selectCategoryTab = (tab) => {
      const cat = tab.getAttribute('data-category');
      if (!cat) return;
      state.activeCategory = cat;
      document.querySelectorAll('#category-tabs [role="tab"]').forEach((item) => {
        const active = item.getAttribute('data-category') === cat;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      renderInstruments();
    };
    document.querySelectorAll('#category-tabs [role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => selectCategoryTab(tab));
    });
    wireTablistKeyboard('#category-tabs', selectCategoryTab);

    const searchInput = document.getElementById('instrument-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value || '';
        renderInstruments();
      });
    }

    const installCopyBtn = document.getElementById('copy-install-btn');
    if (installCopyBtn) {
      installCopyBtn.addEventListener('click', () => {
        const cmdEl = document.getElementById('footer-install-cmd');
        if (cmdEl) copyText(cmdEl.textContent || '', installCopyBtn);
      });
    }

    const dialog = document.getElementById('instrument-dialog');
    const closeBtn = document.getElementById('dialog-close-btn');
    const dlgCopyBtn = document.getElementById('dialog-copy-cmd');
    const dlgOpen3dBtn = document.getElementById('dialog-open-3d');
    const dlgWikiLink = document.getElementById('dialog-wiki-link');
    if (dlgOpen3dBtn && dialog) {
      dlgOpen3dBtn.addEventListener('click', () => {
        if (dlgOpen3dBtn.hidden || dlgOpen3dBtn.disabled) return;
        const assemblyId = dlgOpen3dBtn.dataset.inlineAssemblyId;
        const trigger = state.activeDialogTrigger;
        if (!trigger || !inspector?.canOpen(assemblyId)) return;
        dialog.close();
        inspector.open(assemblyId, trigger);
      });
    }
    if (dlgWikiLink) {
      dlgWikiLink.addEventListener('click', (event) => {
        if (
          dlgWikiLink.hidden ||
          dlgWikiLink.getAttribute('aria-disabled') === 'true' ||
          !dlgWikiLink.getAttribute('href')
        ) {
          event.preventDefault();
        }
      });
    }
    if (closeBtn && dialog) {
      closeBtn.addEventListener('click', () => dialog.close());
    }
    if (dialog) {
      // Backdrop click fallback for browsers without native closedby="any"
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog.open) return;
        state.activeDialogItem = null;
        state.activeDialogTrigger = null;
        detailMotion?.close();
      });
    }
    if (dlgCopyBtn) {
      dlgCopyBtn.addEventListener('click', () => {
        if (dlgCopyBtn.hidden || dlgCopyBtn.disabled) return;
        const cmdEl = document.getElementById('dialog-cmd');
        const text = cmdEl?.textContent || '';
        if (!text) return;
        copyText(text, dlgCopyBtn);
      });
    }
  }

  // Resolve links against the page, including the Sim section's legacy #decision anchor.
  function trackNavigation() {
    const nav = document.querySelector('.site-nav');
    if (!nav) return;
    const sections = Array.from(nav.querySelectorAll('.nav-links a[href^="#"]'), link => ({
      link, section: document.getElementById(link.hash.slice(1))?.closest('section'),
    })).filter(({ section }) => section);
    if (!sections.length) return;

    let current;
    const update = () => {
      const line = nav.getBoundingClientRect().bottom + 80;
      const next = sections.find(({ section }) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= line && line < bottom;
      })?.link;
      if (current === next) return;
      current?.removeAttribute('aria-current');
      next?.setAttribute('aria-current', 'location');
      current = next;
    };
    window.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(document.querySelector('main'));
    update();
  }

  async function boot() {
    initRevealObserver();
    wireEvents();
    applyLanguage();
    trackNavigation();

    const samples = document.getElementById('samples');
    if (samples) updateSamples = initSampleExplorer(samples, t);

    const showcase = document.getElementById('replay-entries');
    if (showcase) {
      const slot = showcase.querySelector('.re-player');
      const retry = slot.querySelector('button');
      const message = slot.querySelector('p');
      const load = async () => {
        retry.hidden = true;
        message.dataset.i18n = 're_loading';
        message.textContent = t('re_loading');
        try {
          const { mountShowcase } = await import('./replay-showcase.js');
          replayStage = await mountShowcase(showcase, () => state.lang, localizedPageHref);
        } catch (err) {
          console.warn('Replay preview unavailable', err);
          message.dataset.i18n = 're_error';
          message.textContent = t('re_error');
          retry.hidden = false;
          slot.replaceChildren(message, retry);
        }
      };
      retry.addEventListener('click', load);
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        load();
      }, { rootMargin: '180px' });
      observer.observe(showcase);
    } else if (document.getElementById('replay-stage')) {
      try {
        const { initReplayStage } = await import('./replay-stage.js');
        replayStage = initReplayStage(state.lang);
      } catch (err) {
        console.error('Failed to initialize replay stage:', err);
      }
    }

    const instDialog = document.getElementById('instrument-dialog');
    if (instDialog) {
      detailMotion = instrumentMotion(instDialog, t);
    }
    if (document.getElementById('workcell-inspection') || document.getElementById('workcell-gallery')) {
      inspector = initArchitecturePreview(t);
    }

    const grid = document.getElementById('instrument-grid');
    if (!grid) return;

    try {
      const [resp, extrasResp, studio, scale] = await Promise.all([
        fetch('data/catalog.json', { cache: 'no-cache' }),
        fetch('data/catalog-extras.json', { cache: 'no-cache' }).catch(() => null),
        readInstrumentScale(),
        readInstrumentScale('instrument-scale'),
      ]);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.catalog = await resp.json();
      if (extrasResp && extrasResp.ok) {
        state.catalogExtras = await extrasResp.json();
      }
      renderFieldMetrics(state.catalog.metrics);
      const { instruments, workstations } = prepareCatalog();
      state.catalogScale = installCatalogScale(grid, studio, instruments, state.catalogExtras?.workcell_footprints_m);
      state.scaleEntries = scale?.entries ?? null;
      applyLanguage();
      // Loading the catalog shifts sections below it.
      if (['#samples', '#architecture', '#replay-entries'].includes(location.hash)) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      await initRecordedReplay(instruments, openInstrumentDialog, state.scaleEntries, workstations);
    } catch (err) {
      const p = document.createElement('p');
      p.className = 'empty-state';
      p.textContent = 'Catalog data unavailable in this context. Serve over HTTP or open the built release site.';
      grid.appendChild(p);
      console.error('Failed to load catalog.json:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
