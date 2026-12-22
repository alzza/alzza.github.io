---
title: "CSM SM#1 OFF 중 홈 센서 무시"
date: "2026-12-22"
excerpt: "SM#1 정비가 길어 OFF로 두는 동안, 실린더 센서가 안 들어와도 라인 홈과 AUTO 진입만 살리는 임시 접점입니다. SM 센서 렁은 그대로 둡니다."
kicker: 현장 임시
tags: ["CSM", "PLC", "SM", "인터록"]
---

Rev.1 · 2026-12-22 23:21 (KST)

SM#1 정비가 길어 그 기계만 OFF로 두고 나머지를 AUTO로 돌릴 때 쓰는 임시 절차입니다. PLC에 아직 넣지 않았고, 상설 로직으로 확정한 것도 아닙니다. 기준은 `Cathode1_261212.L5X`(ExportDate 2026-12-12 03:18, Studio 5000 v31, 컨트롤러 Cathode1)입니다.

## 언제 이렇게 두는가

SM#1을 OFF로 두면 `Stripping_Machine_1/Background` #5가 `ui_i_off`를 `ui_i_on`이 올 때까지 `ui_o_off`로 유지합니다. 로드, 시작, 드롭 허가는 이 비트로 빠집니다. 그런데 홈은 OFF를 보지 않습니다. `Stripping_Machine_1/Permits` #16은 캐리지, 클램프, 핑거, 플렉스, 나이프, 게이트, 폴드 센서가 하나라도 0이면 `z_interlock_home_sm1`을 0으로 씁니다. 정비 중이라 센서가 안 들어오면 홈이 안 잡힙니다.

라인은 그 비트를 `Operator_Console/Background` #8에서 다른 설비 홈과 같이 AND 해서 `z_interlock_home_system`을 만듭니다. 이 비트가 0이면 `SystemMode` #7이 `goto_automatic`을 켜지 않아 SM#2만 운전할 수 없습니다. 무시할 것은 이 SM#1 홈 항 하나입니다. SM#1이 OFF인 동안만 센서를 안 보고, 그 항을 통과시킵니다.

## 임시로 바꾸는 렁

기존 루틴의 렁 두 곳만 테스트 편집합니다. Assemble 하지 않습니다. 접점은 반드시 `Stripping_Machine_1.ui_o_off`입니다. `Operator_Console`의 `ui_o_off`는 시스템 OFF 자기유지라서, 셀렉터를 AUTO로 돌리는 순간 0이 되고 바이패스가 꺼집니다.

목적. SM#1 OFF 동안 라인 홈에서 SM#1 센서 결과를 빼기 위해서입니다.

조건. `z_interlock_home_sm1`이 1이거나, SM#1 `ui_o_off`가 1이면 그 항은 참입니다.

효과. 다른 설비 홈과 로봇 준비가 이미 1이면 `z_interlock_home_system`이 1이 됩니다. 센서가 전부 0이어도 같습니다.

<figure class="ld-rung" data-rung="8" data-rll="XIC(z_interlock_r2_ready)XIC(z_interlock_r3_ready)XIC(z_interlock_home_sampler)XIC(z_interlock_home_sc1)XIC(z_interlock_home_sc2)XIC(z_interlock_home_sm1)XIC(z_interlock_home_sm2)XIC(z_interlock_home_clincher)XIC(z_interlock_home_corrugator)XIC(z_interlock_home_stacker)XIC(z_interlock_home_infeed)XIC(z_interlock_home_bc)XIC(z_interlock_home_outfeed)OTE(z_interlock_home_system);">
<div class="rung-meta"><span class="rung-meta-number">Operator_Console Background 원본 Rung 8</span><span class="rung-meta-description">SM#1 홈을 포함한 설비 홈과 로봇 준비가 모두 1일 때만 라인 홈을 켠다.</span></div>
</figure>

<figure class="ld-rung" data-rung="8" data-rll="XIC(z_interlock_r2_ready)XIC(z_interlock_r3_ready)XIC(z_interlock_home_sampler)XIC(z_interlock_home_sc1)XIC(z_interlock_home_sc2)[XIC(z_interlock_home_sm1),XIC(Stripping_Machine_1.ui_o_off)]XIC(z_interlock_home_sm2)XIC(z_interlock_home_clincher)XIC(z_interlock_home_corrugator)XIC(z_interlock_home_stacker)XIC(z_interlock_home_infeed)XIC(z_interlock_home_bc)XIC(z_interlock_home_outfeed)OTE(z_interlock_home_system);">
<div class="rung-meta"><span class="rung-meta-number">Operator_Console Background 임시 Rung 8</span><span class="rung-meta-description">SM#1이 OFF이면 홈 센서가 0이어도 그 항만 통과하고, 나머지 홈이 1이면 라인 홈을 켠다.</span></div>
</figure>

`goto_automatic` 렁은 고치지 않습니다. 라인 홈이 서면 이 렁이 그대로 AUTO 진입을 만듭니다. 지금 모드가 수동이거나 시스템 OFF이고, HPU가 돌고, 셀렉터가 AUTO(`i_mode_auto`)일 때입니다. AUTO로 들어간 뒤의 유지는 홈을 다시 보지 않습니다. `z_System_Ready`로 가는 `Tran_011`은 라인 홈이 계속 1이어야 하므로, 정비 내내 `Stripping_Machine_1.ui_o_off`를 1로 둡니다.

<figure class="ld-rung" data-rung="7" data-rll="[XIC(z_mode_manual) ,XIC(z_mode_off) ]XIC(z_interlock_home_system)XIC(z_signal_hpu_running)XIC(i_mode_auto)OTE(goto_automatic);">
<div class="rung-meta"><span class="rung-meta-number">Operator_Console SystemMode 원본 Rung 7</span><span class="rung-meta-description">수동 또는 시스템 OFF에서 라인 홈과 HPU가 있고 셀렉터가 AUTO이면 자동 모드로 넘어가는 비트를 켠다.</span></div>
</figure>

정지 완료도 같은 센서 비트를 봅니다. AUTO와 HPU를 유지한 채 멈추면 `Tran_008`이 `z_interlock_stopped_system`을 봐야 `z_System_Stopping`을 빠져나옵니다. 처음 `z_System_Not_Ready`에서 기동할 때는 #8만으로 됩니다. 이미 Stopping에 있거나 야간에 다시 정지할 수 있으면 #7도 같이 바꿉니다.

<figure class="ld-rung" data-rung="7" data-rll="XIC(z_interlock_home_sm1)XIC(z_interlock_home_sm2)XIC(z_interlock_stopped_sc1)XIC(z_interlock_home_clincher)XIC(z_interlock_home_corrugator)XIC(z_interlock_stopped_sc1)XIC(z_interlock_stopped_sc2)OTE(z_interlock_stopped_system);">
<div class="rung-meta"><span class="rung-meta-number">Operator_Console Background 원본 Rung 7</span><span class="rung-meta-description">SM#1 홈과 SM#2 홈, SC 정지, 클린처와 코루게이터 홈이 모두 1일 때 라인 정지완료를 켠다.</span></div>
</figure>

<figure class="ld-rung" data-rung="7" data-rll="[XIC(z_interlock_home_sm1),XIC(Stripping_Machine_1.ui_o_off)]XIC(z_interlock_home_sm2)XIC(z_interlock_stopped_sc1)XIC(z_interlock_home_clincher)XIC(z_interlock_home_corrugator)XIC(z_interlock_stopped_sc1)XIC(z_interlock_stopped_sc2)OTE(z_interlock_stopped_system);">
<div class="rung-meta"><span class="rung-meta-number">Operator_Console Background 임시 Rung 7</span><span class="rung-meta-description">SM#1이 OFF이면 홈 센서 없이 그 항만 통과하고, 나머지 정지 조건이 1이면 라인 정지완료를 켠다.</span></div>
</figure>

## 건드리지 않는 곳

`Stripping_Machine_1/Permits` #16은 그대로 둡니다. 여기서 홈을 살리면 로컬 `interlock_home`까지 1이 되고, 로봇이 SM#1을 홈으로 봅니다. #8만 바꾸면 `z_interlock_home_sm1`은 0으로 남습니다.

<figure class="ld-rung" data-rung="16" data-rll="XIC(i_carriage_1_retracted)XIC(i_carriage_2_retracted)[XIC(i_clamp_cyl_1_retracted) XIC(i_clamp_cyl_2_retracted) ,XIC(maintain_clamps_on_home) ]XIC(i_finger_1_up)XIC(i_finger_2_up)XIC(i_flex_cyl_1_retracted)XIC(i_flex_cyl_2_retracted)XIC(i_knife_cyl_1_retracted)XIC(i_knife_cyl_2_retracted)[XIC(i_gate_closed) ,XIC(gate_force_on) ]XIC(i_fold_cyl_1_retracted)XIC(i_fold_cyl_2_retracted)EQU(var_rolls_volts_velocity,0)[OTE(interlock_home) ,OTE(interlock_stopped) ,OTE(z_interlock_home_sm1) ];">
<div class="rung-meta"><span class="rung-meta-number">Stripping_Machine_1 Permits 원본 Rung 16</span><span class="rung-meta-description">실린더 센서가 홈이고 롤 속도가 0일 때만 SM#1 홈 비트를 켠다. OFF는 보지 않으며 이 렁은 수정하지 않는다.</span></div>
</figure>

입력 Force로 센서를 1로 만들지도 않습니다. `z_interlock_home_sm1`은 매 스캔 OTE라 Force가 되지 않고, 센서 입력을 Force하면 이 #16 전체가 홈이라고 인식합니다. `maintain_clamps_on_home`은 AUTO로 들어가며 풀립니다. ALL HOME 버튼(`z_ui_i_home_all`)은 실린더를 홈으로 움직이므로 정비 중에 누르지 않습니다.

로봇 준비(`z_interlock_r2_ready`, `z_interlock_r3_ready`)와 SM#2를 포함한 다른 설비 홈은 SM#1 센서를 보지 않습니다. 그 비트는 따로 1이어야 하며, OFF 병렬을 넣지 않습니다.

## 넣기 전과 푼 뒤

넣기 전에 SM#1 HMI OFF를 눌러 `Stripping_Machine_1.ui_o_off`가 1인지 확인합니다. 라인 셀렉터는 시스템 OFF로 두지 않습니다. 테스트 편집 뒤 `z_interlock_home_system`이 1이 되고 `z_System_Ready`로 넘어가는지 본 다음 기동합니다. 클리어, 언로드, 리젝트는 누르지 않습니다.

정비가 끝나면 라인을 세우고 SM#1 OFF를 유지한 채 #7과 #8을 Untest 또는 Cancel로 원래 `XIC(z_interlock_home_sm1)`만 남깁니다. Assemble까지 했으면 같은 렁을 원문으로 다시 편집한 뒤 Assemble 합니다. `z_interlock_home_sm1` 없이 라인 홈이 0이 되는지 확인합니다. 실센서가 홈을 만든 뒤에만 `ui_i_on`으로 OFF를 풉니다.
