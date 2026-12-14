import { instrumentMotion } from './instrument-motion.js';
import { installCatalogScale, readInstrumentScale } from './instrument-catalog.js';
import { initArchitecturePreview } from './architecture-preview.js';
import { initRecordedReplay } from './recorded-replay.js';

(() => {
  'use strict';

  const STRINGS = {
    en: {
      dc_title: 'How an agent runs a wet experiment',
      dc_goal: 'LabDojo tracks the same sample across instruments. The agent uses each reading to choose its next action.',
      dc_replay: 'Watch a replay',
      dc_agent: 'Agent',
      dc_command: 'CLI / MCP commands',
      dc_observe: 'Observations',
      dc_routing: 'Workcell orchestration',
      dc_routing_note: 'Schedule jobs and route samples.',
      dc_instrument: 'Instrument modeling',
      dc_instrument_note: 'Model device behavior, errors and faults.',
      dc_dynamics: 'Sample dynamics',
      dc_dynamics_note: 'Simulate physical, chemical and biological changes.',
      dc_composition: 'Sample composition',
      dc_composition_note: 'Track liquids, particles, nucleic acids, proteins and cells.',
      skip: 'Skip to main content',
      nav_instruments: 'Instruments',
      nav_pipelines: 'Pipelines & CLI',
      nav_workcells: 'Workcells',
      nav_replays: 'Replays',
      nav_docs: 'Docs',
      switch_language: 'Switch to Chinese',
      hero_line1: 'Foundry-scale wet labs',
      hero_line2: 'for AI agent training and evaluation',
      replay_heading: 'Recorded runs',
      replay_subtitle: 'Inert beads · Blind simulation · gpt-6.2-sol',
      inert_open: 'Inert beads · Compare two runs',
      replay_choose: 'Choose a recorded run',
      replay_loading: 'Loading records',
      replay_prev: 'Previous step',
      replay_play: 'Play',
      replay_next: 'Next step',
      field_instruments: 'Catalog entries',
      field_instruments_help: 'Formal catalog entries across implemented behavior models, base definitions, and preview or catalog-only entries. Not all entries are live-runnable.',
      field_cli_modes: 'CLI modes',
      field_cli_modes_help: 'Catalog entries with a registered official_ops CLI device mode. Registration reflects declared adapters, not full live verification.',
      field_actions: 'Registered actions',
      field_actions_help: 'Registered device actions declared under official_ops, such as purge, seal, and dispense.',
      replay_open: 'Watch a recorded run',
      replay_caption: 'Task tools and public observations. The final check is separate from the model’s submission.',
      wall_title: 'Instrument catalog',
      cat_all: 'All',
      cat_workcells: 'Workcell Lines',
      cat_liquid: 'Liquid & Plate',
      cat_nucleic: 'Nucleic Acid & Cell',
      cat_analytical: 'Analytical & Protein',
      cat_transport: 'Arms & Storage',
      cat_labware: 'Labware & Carriers',
      search_label: 'Filter instruments',
      search_placeholder: 'Search catalog instruments...',
      empty_results: 'No instruments match the current filter.',
      band_title: 'Multi-instrument loops, one CLI.',
      band_sub: 'Port interlocks, shared sample lineage, and a common simulation clock link every step of a multi-instrument run. The CLI reports each action as a JSON receipt.',
      pipelines_doc_link: 'Read multi-instrument workflow guide',
      wb_replay_tab: 'Strict Replay',
      copy_btn: 'Copy command',
      copied_btn: 'Copied',
      wb_cli_doc: 'CLI Reference',
      wb_log_doc: 'Action Log & Errors',
      workcell_gallery_link: "Explore 3D layouts",
      arch_title: "Automation lines and workstations",
      arch_sub: "Choose a line or workstation to explore its layout in 3D.",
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
      re_title: "Curated experiment replays",
      re_intro: "Step through recorded simulations and compare public receipts, optical readings, plate states and device occupancy.",
      re_open_all: "Open replay workspace",
      re_badge_recorded: "Simulation replay",
      re_fact_devices: "Devices",
      re_fact_steps: "Steps",
      re_fact_result: "Public Result",
      re_inspect_cta: "Inspect replay",
      re_c1_title: "1. Closed-Loop Serial Dilution",
      re_c1_body: "Calibrates Flex aspirate and dispense heights from a diagnostic 450 nm read, passing tolerance where the same-seed open-loop blind run fails.",
      re_c1_steps: "5 (vs 3 blind)",
      re_c1_result: "0.956 vs 0.000",
      re_c2_title: "2. Two-Plate Multi-Device Scheduling",
      re_c2_body: "P1 and P2 share seven devices. In the current simulation replay, P2 misses its read window. Compare the parallel steps on the timeline.",
      re_c2_result: "Result not reproduced",
      re_c3_title: "3. Multi-Device Fault Recovery",
      re_c3_body: "Detects a Step 7 rotor imbalance interlock halt across a 9-device workcell, runs public fault recovery, and finishes within tolerance.",
      re_c3_result: "0.986 Pass",
      re_c4_title: "4. Wide-Range Quantification",
      re_c4_body: "The run switches to fluorescence after the absorbance signal saturates. The archive preserves the readings but lacks the structured submission needed to reproduce the score.",
      re_c4_result: "Readings only",
      re_arch_badge: "Rule-based simulation · LabDojo Foundry One",
      re_arch_title: "Two policies across four work zones",
      re_arch_body: "Start with the same seed and compare two responses to an unexpected reading. Follow the recorded decisions and handoffs. The 3D motion illustrates those events.",
      re_arch_cta: "Compare both runs",
      re_dispatch_badge: "Gemini · Foundry One",
      re_dispatch_title: "Which plates need another check?",
      re_dispatch_body: "Follow eight plates through imaging and absorbance checks. See which results prompted Gemini to mix or recheck.",
      re_dispatch_cta: "111 instrument jobs · 60 arm transfers · 8 maglev legs",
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
      pillar1_title: 'S0 / S1 / S2 Visibility Contract',
      pillar1_body: 'Public manuals and operator readouts remain strictly isolated from hidden calibration drift, true stock volumes, and fault triggers. Automated anti-leakage checks run across every CLI receipt and evaluation artifact.',
      pillar1_link: 'Visibility & Replay Contract',
      pillar2_title: 'Idempotent Execution & Strict Replay',
      pillar2_body: 'Use --request-id to avoid charging twice for a retry. Strict replay checks receipts against the frozen version. Each historical example shows what could be verified.',
      pillar2_link: 'Official Ops Execution Model',
      pillar3_title: '3D Panel, Visual & Real-Mesh Collision',
      pillar3_body: 'Inspect live transfers and replay logs in the browser 3D panel, or enable PF400 fine_ops multi-view observation (software, wgpu, mujoco) and opt-in headless MuJoCo real-GLB collision checks.',
      pillar3_link: 'Transport, Visual & Collision Guide',
      footer_desc: 'Deterministic wet-lab workcell simulation, unified LabWorld runtime, registered official_ops and fine_ops CLI modes, and strict replay verification.',
      footer_install_title: 'Local setup (restricted access)',
      copy_install: 'Copy commands',
      footer_wiki_title: 'Documentation',
      footer_install_link: 'Access Scope & Setup',
      footer_arch_link: 'System Architecture',
      footer_gates_link: 'Testing & Validation Gates',
      footer_release: 'Academic / non-commercial research preview (simulator source and task packs are restricted-access). Third-party instrument 3D models follow their upstream licenses (including CC BY-NC 4.0 for ChemLab-Assets and CC BY 4.0 for antoniocao/bio-lab-simready-101).',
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
      dc_title: '智能体如何做实验？',
      dc_goal: 'LabDojo 持续追踪同一份样品在不同设备上的变化。智能体根据仪器读数，决定下一步怎么做。',
      dc_replay: '查看实验回放',
      dc_agent: '智能体',
      dc_command: '下达 CLI / MCP 指令',
      dc_observe: '返回观测结果',
      dc_routing: '工作站编排',
      dc_routing_note: '调度设备、转运样品、管理资源占用',
      dc_instrument: '仪器建模',
      dc_instrument_note: '模拟仪器操作、测量误差与故障',
      dc_dynamics: '样品动态演化',
      dc_dynamics_note: '物理过程、化学反应与生物学变化',
      dc_composition: '多组分样品状态',
      dc_composition_note: '液体、颗粒、核酸、蛋白质与细胞',
      skip: '跳至正文内容',
      nav_instruments: '仪器目录',
      nav_pipelines: '产线与 CLI',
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
      field_instruments: '目录条目',
      field_instruments_help: '正式目录条目总数，区分行为模型、基础定义与预览/仅目录项，并非全部目录条目都可直接实操运行。',
      field_cli_modes: 'CLI 模式',
      field_cli_modes_help: '已登记 official_ops 设备模式的目录条目数。各设备的实跑验证范围见文档。',
      field_actions: '已注册动作',
      field_actions_help: '统计 official_ops 下已注册的官方设备操作动作（如 purge、seal、dispense 等）。',
      replay_open: '观看一次实验',
      replay_caption: '按任务工具整理的公开观测摘要。模型提交后，评测器另行核验。',
      wall_title: '仪器目录',
      cat_all: '全部',
      cat_workcells: '自动化产线',
      cat_liquid: '移液与微孔板',
      cat_nucleic: '核酸与细胞',
      cat_analytical: '分析与蛋白',
      cat_transport: '机械臂与板库',
      cat_labware: '耗材与载具',
      search_label: '检索仪器',
      search_placeholder: '搜索目录仪器型号或实例名...',
      empty_results: '没有匹配当前筛选条件的仪器。',
      band_title: '用一个 CLI 调度多设备产线。',
      band_sub: '多设备流程共享端口互锁、样品谱系和仿真时钟。CLI 为每次操作返回 JSON 回执。',
      pipelines_doc_link: '阅读多仪器工作流指南',
      wb_replay_tab: '严格回放',
      copy_btn: '复制命令',
      copied_btn: '已复制',
      wb_cli_doc: 'CLI 参考手册',
      wb_log_doc: '动作日志与错误码',
      workcell_gallery_link: "查看 3D 布局",
      arch_title: "自动化产线与工作站",
      arch_sub: "选择产线或工作站，在 3D 视图中查看设备布局。",
      arch_caption: "查看所选产线上的机械动作和空载具转运。",
      hall_caption: "跟随 Gemini 检查 8 块色板，对比混匀前后的图像与读数，或查看四工区策略对照。",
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
      re_title: "精选公开实验回放",
      re_intro: "逐步查看多台仪器的仿真回执，对照读数、孔板状态和设备占用。",
      re_open_all: "进入独立回放工作台",
      re_badge_recorded: "仿真记录",
      re_fact_devices: "设备数",
      re_fact_steps: "执行步数",
      re_fact_result: "公开结果",
      re_inspect_cta: "进入回放",
      re_c1_title: "1. 闭环梯度稀释纠偏",
      re_c1_body: "依据试做 450 nm 吸光度读数自动校准移液高度并通过容差验收，同随机种子盲跑对照组未达标。",
      re_c1_steps: "5 步 (对照 3 步)",
      re_c1_result: "0.956 对 0.000",
      re_c2_title: "2. 双板多机并发调度",
      re_c2_body: "两块板共用 7 台设备。本次仿真复验中，P2 未在时窗内完成读板。查看时间轴，比较两块板并行执行的步骤。",
      re_c2_result: "原结果未复现",
      re_c3_title: "3. 多机故障检测与恢复",
      re_c3_body: "在 9 台设备产线中识别第 7 步离心机失衡停机互锁，执行公开故障复位后继续完成全流程并达标。",
      re_c3_result: "0.986 通过",
      re_c4_title: "4. 宽量程跨数量级定量",
      re_c4_body: "吸光度饱和后，系统切换至荧光检测。记录保留了读数，缺少结构化提交值，无法复算得分。",
      re_c4_result: "仅核对读数",
      re_arch_badge: "规则策略仿真记录 · LabDojo Foundry One",
      re_arch_title: "两种策略，同一套四工区",
      re_arch_body: "从同一随机种子出发，对照两种策略如何处理一条异常读数。逐步查看仿真记录里的决策和转运，3D 动作用于示意。",
      re_arch_cta: "对比两条轨迹",
      re_dispatch_badge: "Gemini · Foundry One",
      re_dispatch_title: "哪些色板需要复测？",
      re_dispatch_body: "看 Gemini 如何比较同一块板混匀前后的图像，再用读板结果判断通过或留检。",
      re_dispatch_cta: "111 个仪器作业 · 60 次机械臂抓取 · 8 次跨区转运",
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
      pillar1_title: 'S0 / S1 / S2 可见性契约',
      pillar1_body: '公开手册与操作员读数与底层标定漂移、真实母液体积及故障触发条件完全隔离，每条 CLI 回执与评测产物均受自动化防泄漏门禁校验。',
      pillar1_link: '查看可见性与回放契约',
      pillar2_title: '幂等请求与严格回放',
      pillar2_body: '使用 --request-id 可避免重试时重复扣费。严格回放按冻结版本核对回执，历史示例会分别标明复验结果。',
      pillar2_link: '查看 official_ops 执行模型',
      pillar3_title: '3D 面板、真机视觉与网格碰撞',
      pillar3_body: '在浏览器 3D 面板中实时查看搬板转运与历史回放，也可按需开启 PF400 fine_ops 多视角渲染（software、wgpu、mujoco）与无头纯 CPU MuJoCo 真机 GLB 碰撞检测。',
      pillar3_link: '查看转运、视觉与碰撞指南',
      footer_desc: '确定性湿实验产线仿真、统一 LabWorld 内核、official_ops 与 fine_ops CLI 模式及严格回放验证平台。',
      footer_install_title: '本地配置（受限访问）',
      copy_install: '复制命令',
      footer_wiki_title: '开发者文档',
      footer_install_link: '访问范围与环境配置',
      footer_arch_link: '系统架构概览',
      footer_gates_link: '测试与校验门禁',
      footer_release: '学术与非商业研究预览（仿真源码与题包受限访问）。第三方仪器 3D 模型遵循各自上游许可（含 ChemLab-Assets 的 CC BY-NC 4.0 许可及 antoniocao/bio-lab-simready-101 的 CC BY 4.0 许可）。',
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
    wbDevice: 'reader',
    wbMode: 'cli',
    activeDialogAsset: null,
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

  function applyLanguage() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hans' : 'en';
    if (document.body.classList.contains('is-replays-page')) {
      document.title = state.lang === 'zh'
        ? 'LabDojo 实验回放 · 多设备仿真记录'
        : 'LabDojo | Recorded simulations';
    }
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && STRINGS[state.lang][key]) {
        el.textContent = STRINGS[state.lang][key];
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
    replayStage?.setLang(state.lang);

    if (state.catalog) {
      renderCatalogSummaries();
      renderCategoryCounts();
      renderInstruments();
      renderPipelines();
      renderWorkbench();
      const dlg = document.getElementById('instrument-dialog');
      if (state.activeDialogAsset && dlg?.open) {
        const inst = state.items.find((i) => i.asset === state.activeDialogAsset);
        if (inst && !isDirectWorkcell3D(inst)) populateDialog(inst);
      }
    }
  }

  function renderCatalogSummaries() {
    const m = state.catalog?.metrics;
    if (!m) return;
    const zh = state.lang === 'zh';

    const breakdown = document.getElementById('catalog-breakdown');
    if (breakdown && state.catalogExtras) {
      const extra = state.catalogExtras.extra_workcell_lines.length;
      const labware = state.catalogExtras.labware_carriers.length;
      breakdown.textContent = zh
        ? `共 ${state.items.length} 项，含 ${m.instruments_total} 项目录资产、${extra} 套组合布局和 ${labware} 项耗材与载具。`
        : `${state.items.length} items including ${m.instruments_total} catalog assets, ${extra} additional layouts and ${labware} labware and carrier items.`;
      breakdown.hidden = false;
    }

    const footerRelease = document.getElementById('footer-release');
    if (footerRelease) {
      const counts = zh
        ? `${m.instruments_total} 项目录资产 · ${m.official_ops_registered_total} 项已登记 CLI 模式 · ${m.official_ops_actions_total} 个已注册动作`
        : `${m.instruments_total} catalog entries · ${m.official_ops_registered_total} registered CLI modes · ${m.official_ops_actions_total} registered actions`;
      footerRelease.textContent = `${counts} · ${t('footer_release')}`;
    }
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
    const devices = [...instruments, ...workcells];
    // Group the same 12 lines on both the All and Workcell Lines tabs.
    const byId = new Map(devices.map(item => [item.asset, item]));
    state.items = [
      ...lines.map(id => byId.get(id)).filter(Boolean),
      ...devices.filter(item => !lines.includes(item.asset)),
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
      const cat = inst.display_category || inst.category;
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
      countEl.textContent = `${list.length} / ${allItems.length}`;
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
      if ((inst.display_category || inst.category) === 'workcell-lines') btn.dataset.workcell = 'true';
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
        model.textContent = inst.card_model_zh;
        name.append(type, model);
      } else {
        name.textContent = state.lang === 'zh' ? inst.name_zh : inst.name_en;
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
    if (title) title.textContent = fullName;
    const cliBlock = document.getElementById('dialog-cli-block');
    const copyCmdBtn = document.getElementById('dialog-copy-cmd');
    const open3dBtn = document.getElementById('dialog-open-3d');
    if (meta) {
      if (inst.kind === 'labware_carrier') {
        meta.textContent = zh ? `${inst.asset} · 3D 耗材 / 载具模型` : `${inst.asset} · 3D Labware / Carrier`;
      } else if (inst.kind === 'workcell_line') {
        meta.textContent = inst.asset === 'l5_biofoundry_hall'
          ? (zh ? '四工区生物制造母厅' : 'Four-zone biofoundry hall')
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
    state.activeDialogAsset = item.asset;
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

  function renderPipelines() {
    const container = document.getElementById('pipeline-list');
    if (!container || !state.catalog) return;
    container.textContent = '';

    const frag = document.createDocumentFragment();
    state.catalog.pipelines.forEach((pipe, pIdx) => {
      const article = document.createElement('article');
      article.className = 'pipeline-block';
      article.setAttribute('data-reveal', '');
      article.style.setProperty('--delay', `${pIdx * 80}ms`);

      const top = document.createElement('div');
      top.className = 'pipeline-top';
      const h3 = document.createElement('h3');
      h3.className = 'pipeline-title';
      h3.textContent = state.lang === 'zh' ? pipe.title_zh : pipe.title_en;
      const pid = document.createElement('code');
      pid.className = 'pipeline-id';
      pid.textContent = pipe.id;
      top.append(h3, pid);

      const summary = document.createElement('p');
      summary.className = 'pipeline-summary';
      summary.textContent = state.lang === 'zh' ? pipe.summary_zh : pipe.summary_en;

      const list = document.createElement('ol');
      list.className = 'pipeline-track';

      pipe.stations.forEach((st, idx) => {
        const li = document.createElement('li');
        li.className = 'pipeline-station';

        const link = document.createElement('a');
        link.className = 'station-link';
        link.href = state.lang === 'zh' ? st.wiki_zh : st.wiki_en;
        link.title = `${st.instance}: ${state.lang === 'zh' ? st.role_zh : st.role_en}`;

        const img = document.createElement('img');
        const scaled = state.scaleEntries?.[st.asset];
        img.src = scaled?.source ?? st.image;
        img.alt = state.lang === 'zh' ? st.name_zh : st.name_en;
        img.width = scaled?.width_px ?? 640;
        img.height = scaled?.height_px ?? 480;
        img.loading = 'lazy';

        const instName = document.createElement('span');
        instName.className = 'station-inst';
        instName.textContent = st.instance;

        link.append(img, instName);
        li.appendChild(link);

        if (idx < pipe.stations.length - 1) {
          const arrow = document.createElement('span');
          arrow.className = 'station-arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '→';
          li.appendChild(arrow);
        }
        list.appendChild(li);
      });

      article.append(top, summary, list);
      frag.appendChild(article);
    });

    container.appendChild(frag);
    observeReveals(container);
  }

  function workbenchCliCommand(sample) {
    if (!Array.isArray(sample.cli_argv)) return sample.cli_command + ' --json';
    const args = sample.cli_argv[0] === 'labdojo' ? sample.cli_argv.slice(1) : sample.cli_argv;
    const quote = arg => /^[\w@%+=:,./-]+$/.test(arg) ? arg : "'" + arg.replaceAll("'", "'\"'\"'") + "'";
    return ['labdojo', ...args.map(quote), '--json'].join(' ');
  }

  function renderWorkbench() {
    if (!state.catalog) return;
    const sample =
      state.catalog.workbench.find((w) => w.id === state.wbDevice) || state.catalog.workbench[0];
    if (!sample) return;

    document.querySelectorAll('#wb-devices [data-wb-device]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-wb-device') === sample.id);
    });
    document.querySelectorAll('#wb-modes [role="tab"]').forEach((tab) => {
      const active = tab.getAttribute('data-wb-mode') === state.wbMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    const scenLabel = document.getElementById('wb-scenario-label');
    const cmdEl = document.getElementById('wb-command');
    const outEl = document.getElementById('wb-output');

    if (scenLabel) scenLabel.textContent = sample.scenario_id;

    if (state.wbMode === 'cli') {
      if (cmdEl) cmdEl.textContent = `$ ${workbenchCliCommand(sample)}`;
      if (outEl) outEl.textContent = JSON.stringify(sample.cli_receipt, null, 2);
    } else {
      if (cmdEl) cmdEl.textContent = sample.replay_command;
      if (outEl) outEl.textContent = JSON.stringify(sample.replay_receipt, null, 2);
    }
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
        state.lang = state.lang === 'en' ? 'zh' : 'en';
        const url = new URL(location.href);
        if (state.lang === 'zh') {
          url.searchParams.set('lang', 'zh');
        } else {
          url.searchParams.delete('lang');
        }
        history.replaceState(history.state, '', url);
        applyLanguage();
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

    document.querySelectorAll('#wb-devices [data-wb-device]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.wbDevice = btn.getAttribute('data-wb-device') || 'reader';
        renderWorkbench();
      });
    });

    const selectWorkbenchMode = (tab) => {
      state.wbMode = tab.getAttribute('data-wb-mode') || 'cli';
      renderWorkbench();
    };
    document.querySelectorAll('#wb-modes [role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => selectWorkbenchMode(tab));
    });
    wireTablistKeyboard('#wb-modes', selectWorkbenchMode);

    const wbCopyBtn = document.getElementById('wb-copy-btn');
    if (wbCopyBtn) {
      wbCopyBtn.addEventListener('click', () => {
        const cmdEl = document.getElementById('wb-command');
        if (cmdEl) copyText(cmdEl.textContent || '', wbCopyBtn);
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
        state.activeDialogAsset = null;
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

    const replayOpenBtn = document.getElementById('replay-open');
    if (replayOpenBtn) {
      if ('disabled' in replayOpenBtn) replayOpenBtn.disabled = false;
      replayOpenBtn.addEventListener(
        'click',
        (event) => {
          const target = document.getElementById('replay-stage');
          if (target) {
            event.preventDefault();
            event.stopImmediatePropagation();
            const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
            target.scrollIntoView({ behavior, block: 'start' });
            replayStage?.focusActiveTab();
          }
        },
        true
      );
    }
  }

  async function boot() {
    initRevealObserver();
    wireEvents();
    applyLanguage();

    if (document.getElementById('replay-stage')) {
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
