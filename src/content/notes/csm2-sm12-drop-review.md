---
title: "csm#2 sm#1,2 drop 문제 검토"
date: "2026-11-27"
excerpt: "SM#1·SM#2 Drop 이상을 확인할 때 쓰는 8점 Trend 구성과 태그별 확인값을 정리했다."
tags: ["CSM", "PLC", "Studio 5000", "Trend", "인터록"]
---

**SC#1 다음 기동이 막히는 조건**은 취출 위치 점유 래치가 켜져 있거나 Robot #3의 취출 구간 이탈이 확인되지 않은 경우다. SM#2 자동 Gate 출력은 SC#1 Drop 허가가 꺼져 있으면 차단된다.

## 8점 Trend 구성

| 확인 범위 | 만들 Trend | 합계 |
| --- | --- | --- |
| SM#2 먼저 | SM#2 Gate 동작 1개, SM#2 Drop 허가 1개, SC#1·Robot #3 공통 1개 | **3개 / 24펜** |
| SM#1·SM#2 동시 | SM#1 2개, SM#2 2개, SC#1·Robot #3 공통 1개 | **5개 / 40펜** |
| 양쪽 차례까지 동시 비교 | 기본 5개에 차례 비교 공통 1개를 추가 | **6개 / 48펜** |

표의 SM#1·SM#2 열은 각각 별도 디지털 Trend로 등록한다. 기본 구성의 아날로그 입출력은 0점이다. 태그명과 확인값은 **CSM1 기준**이며, CSM2 Online에서 대응 태그와 극성을 대조한다.

## 1. Gate 동작 (SM별 8점)

<div class="note-identifier-table" tabindex="0" role="region" aria-label="SM별 Gate 동작 태그, 좌우 스크롤 가능">

| 펜 / 형식 | SM#1 태그 | SM#2 태그 | 확인값 |
| --- | --- | --- | --- |
| 1 · 디지털 BOOL | `Program:Stripping_Machine_1.i_copper_not_dropped` | `Program:Stripping_Machine_2.i_copper_not_dropped` | `0`이면 하단 전기동 감지 |
| 2 · 디지털 BOOL | `Program:Stripping_Machine_1.f_copper_on_pinch_roll` | `Program:Stripping_Machine_2.f_copper_on_pinch_roll` | `1`이면 Pinch Roll 감지 |
| 3 · 디지털 BOOL | `Program:Stripping_Machine_1.f_copper_dropped` | `Program:Stripping_Machine_2.f_copper_dropped` | `1`이면 Drop 확인 완료 |
| 4 · 디지털 BOOL | `Program:Stripping_Machine_1.State_Discharge_001.X` | `Program:Stripping_Machine_2.State_Discharge_002.X` | `1` = 자동 배출 Step 활성 |
| 5 · 디지털 BOOL | `Program:Stripping_Machine_1.State_Open_Gate_002.X` | `Program:Stripping_Machine_2.State_Open_Gate_002.X` | `1` = Open Step 활성 |
| 6 · 디지털 BOOL | `Program:Stripping_Machine_1.var_cmd_gate_open` | `Program:Stripping_Machine_2.var_cmd_gate_open` | `1` = Open 명령 |
| 7 · 디지털 BOOL | `Program:Stripping_Machine_1.o_gate_open` | `Program:Stripping_Machine_2.o_gate_open` | `1` = PLC Open 출력 |
| 8 · 디지털 BOOL | `Program:Stripping_Machine_1.i_gate_opened` | `Program:Stripping_Machine_2.i_gate_opened` | `1` = Gate 개방 위치 입력 |

</div>

## 2. Drop 허가와 HMI 입력 (SM별 8점)

<div class="note-identifier-table" tabindex="0" role="region" aria-label="SM별 Drop 허가 태그, 좌우 스크롤 가능">

| 펜 / 형식 | SM#1 태그 | SM#2 태그 | 확인값 |
| --- | --- | --- | --- |
| 1 · 디지털 BOOL | `Program:Stripping_Machine_1.o_gate_open` | `Program:Stripping_Machine_2.o_gate_open` | `1` = PLC Open 출력 |
| 2 · 디지털 BOOL | `z_permit_sc1_sm1_drop` | `z_permit_sc1_sm2_drop` | `1` = 해당 SM Drop 허가 |
| 3 · 디지털 BOOL | `Program:Sheet_Conveyor_1.f_indexed_for_sm1` | `Program:Sheet_Conveyor_1.i_sheet_not_at_sm2` | `1` = SM#1 인덱스 / SM#2 빈자리 |
| 4 · 디지털 BOOL | `Program:Sheet_Conveyor_1.interlock_stopped` | `Program:Sheet_Conveyor_1.interlock_stopped` | `1` = SC#1 정지 확인 |
| 5 · 디지털 BOOL | `z_mode_manual` | `z_mode_manual` | `1` = Manual 모드 |
| 6 · 디지털 BOOL | `Program:Stripping_Machine_1.ui_i_gate_open` | `Program:Stripping_Machine_2.ui_i_gate_open` | `1` = HMI Open 입력 |
| 7 · 디지털 BOOL | `Program:Stripping_Machine_1.ui_i_auto_gate` | `Program:Stripping_Machine_2.ui_i_auto_gate` | `1` = Auto Manual Retry Open 입력 |
| 8 · 디지털 BOOL | `Program:Stripping_Machine_1.var_cmd_gate_open` | `Program:Stripping_Machine_2.var_cmd_gate_open` | `1` = Open 명령 |

</div>

## 3. SC#1 정체와 Robot #3 대기 (공통 8점)

<div class="note-identifier-table" tabindex="0" role="region" aria-label="SC#1 및 Robot #3 Trend 태그, 좌우 스크롤 가능">

| 펜 / 형식 | 태그 | 확인값 |
| --- | --- | --- |
| 1 · 디지털 BOOL | `Program:Sheet_Conveyor_1.i_sheet_not_at_transfer` | `0` = SC#1 취출 위치 점유 |
| 2 · 디지털 BOOL | `f_sheet_at_transfer_latch` | `1` = 취출 위치 점유 래치. SC#1 기동 차단 |
| 3 · 디지털 BOOL | `Program:Sheet_Conveyor_1.permit_start` | `1` = SC#1 기동 허가 |
| 4 · 디지털 BOOL | `Program:Robot3.i_clear_of_infeed` | `0` = Robot #3 이탈 미확인. SC#1 기동 차단 |
| 5 · 디지털 BOOL | `Program:Robot3.i_gripper_closed` | `1` = 그리퍼 닫힘 |
| 6 · 디지털 BOOL | `z_permit_sc2_r3_load` | `1` = SC#2 적재 허가 |
| 7 · 디지털 BOOL | `Program:Robot3.permit_load_outfeed` | `1` = Robot #3 적재 허가 |
| 8 · 디지털 BOOL | `Program:Robot3.o_load_outfeed` | `1` = Robot #3 적재 명령 |

</div>

## 4. SM#1·SM#2 Drop 차례 비교 (공통 8점)

CSM1에서 SC#1이 정지하면 SM#1 허가는 SM#1 인덱스를 보고, SM#2 허가는 SM#2 투입 위치의 빈자리 입력을 본다. SM#2 허가에는 자기 인덱스 조건이 없어, **SM#1 인덱스가 유지되는 동안 SM#2 위치가 빈자리로 읽히면 두 허가가 함께 켜질 수 있다.** CSM2에서도 같은지 아래 8점을 기존 SM별 Gate 동작 Trend와 같은 사건에서 기록한다.

<div class="note-identifier-table" tabindex="0" role="region" aria-label="SM1·SM2 Drop 차례 비교 Trend 8점, 좌우 스크롤 가능">

| 펜 / 형식 | 태그 | 확인값 |
| --- | --- | --- |
| 1 · 디지털 BOOL | `f_sheet_at_transfer_latch` | `1` = SC#1 취출 위치 점유 래치 |
| 2 · 디지털 BOOL | `Program:Sheet_Conveyor_1.interlock_stopped` | `1` = SC#1 정지 조건 성립 |
| 3 · 디지털 BOOL | `Program:Sheet_Conveyor_1.f_indexed_for_sm1` | `1` = SM#1 인덱스로 판단 |
| 4 · 디지털 BOOL | `Program:Sheet_Conveyor_1.i_sheet_not_at_sm2` | `1` = SM#2 투입 위치를 빈자리로 판단 |
| 5 · 디지털 BOOL | `z_permit_sc1_sm1_drop` | `1` = SM#1 Drop 허가 |
| 6 · 디지털 BOOL | `z_permit_sc1_sm2_drop` | `1` = SM#2 Drop 허가 |
| 7 · 디지털 BOOL | `Program:Stripping_Machine_1.o_gate_open` | `1` = SM#1 PLC Open 출력 |
| 8 · 디지털 BOOL | `Program:Stripping_Machine_2.o_gate_open` | `1` = SM#2 PLC Open 출력 |

</div>

<div class="note-identifier-table" tabindex="0" role="region" aria-label="Drop 차례 판정표, 좌우 스크롤 가능">

| 같은 사건에서 보이는 값 | 판정 |
| --- | --- |
| SM#1 인덱스가 `1`인 동안 SM#2 빈자리 판정과 SM#2 허가가 `1`이고, SM#2 Open 출력이 켜진다. | SM#1 인덱스가 유지되는 동안 SM#2가 허가된 경로다. 두 허가가 동시에 켜졌는지 함께 확인한다. |
| 하단 원신호 `i_copper_not_dropped=0`이 계속되고, `f_copper_dropped=0`인 상태에서 실제 배출 Step이 새로 켜진다. | 하단 감지가 해제되기 전에 배출로 들어갔다. Pinch Roll 감지와 타이머 누적값을 확인한다. |
| 실제 배출 Step이 먼저 켜지고 하단이 감지된 뒤 Open Step이 켜진다. | 이미 들어간 배출 단계가 하단 점유를 다시 확인하지 않고 Open으로 넘어가는 경우와 일치한다. |
| SM#2 자동 운전 중 허가가 꺼진 상태로 Open 출력이 기록된다. | Manual 전환과 짧은 허가 펄스의 기록 누락을 확인한다. 둘 다 확인되지 않으면 CSM2의 최종 출력 경로를 대조한다. |

</div>

## 해결방안

CSM2 원본과 Trend에서 같은 경로가 확인되면 아래 순서로 검토한다.

| 확인된 문제 | 해결안 | 적용 전 확인 |
| --- | --- | --- |
| 두 SM의 허가가 겹치거나 자기 차례가 아닌데 열림 | SC#1이 현재 Drop할 SM 한 대만 정하고, 각 SM은 자기 차례와 해당 투입 위치의 빈자리 확인이 함께 성립할 때만 새 배출을 시작한다. 정상 운전에서 두 설비가 교대로 배출하도록 설계됐는지 먼저 확인한다. | 정상 교대, 한쪽 SM 정지, 재기동에서 차례가 유지되거나 정상적으로 넘어가는지 확인한다. |
| 하단 감지가 풀리기 전에 다음 장이 Drop됨 | 해당 하단 위치가 비었다는 원신호를 배출 진입과 **Gate를 새로 열기 직전**에 확인한다. 이전 판의 하단 감지가 해제된 뒤에만 다음 장을 허가한다. | 하단 센서가 실제 투입 위치의 점유를 대표하는지 확인한다. 정상 투하 중 새 동판이 하단에 감지되더라도 진행 중인 동작은 정상 순서대로 끝나는지 확인한다. |
| 한 번 받은 허가나 Open 명령이 정체 이후에도 남음 | Drop 요청 한 건에 허가 한 번만 쓰도록 하고, 배출 완료 또는 취소 처리 뒤에 다음 허가를 발행한다. 중단 후 재개할 때는 차례와 실제 점유를 다시 확인한다. | 만재 중 허가 변동, 정지 중 대기, 재기동, HMI·Retry 경로에서 남은 명령으로 새 Open이 시작되지 않는지 확인한다. |

먼저 기존 로직으로 Trend를 확보한다. 차례가 맞아도 하단에 동판이 남아 있으면 새 Gate Open이 없어야 하고, 하단이 비어도 상대 SM 차례면 새 Gate Open이 없어야 한다. 두 조건이 맞았을 때 해당 SM만 1회 배출하는지 확인한다. CSM2 적용은 원본 대조와 오프라인 시험, 현장 검증 이후에 판단한다.

## 추가 확인 (Drop 타이머 누적값)

<div class="note-identifier-table" tabindex="0" role="region" aria-label="Drop 타이머 누적값 태그, 좌우 스크롤 가능">

| SM#1 태그 | SM#2 태그 | 형식 | 확인값 |
| --- | --- | --- | --- |
| `Program:Stripping_Machine_1.timer_copper_dropped.ACC` | `Program:Stripping_Machine_2.timer_copper_dropped.ACC` | 숫자형 DINT (ms) | CSM1에서 500 ms 도달 여부 |

</div>
