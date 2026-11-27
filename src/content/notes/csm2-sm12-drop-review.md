---
title: "csm#2 sm#1,2 drop 문제 검토"
date: "2026-11-27"
excerpt: "SC#1이 가득 찬 상태에서 SM#1·SM#2의 Gate가 열린다면, 하단 감지부터 Gate 출력까지 어떤 태그를 함께 기록하고 어떻게 판정할지 정리했다."
tags: ["CSM", "PLC", "Studio 5000", "Trend", "인터록"]
---

CSM#2에서 SC#1(Sheet Conveyor #1)에 전기동이 가득 차고 Robot #3도 전기동을 든 채 대기할 때, SM#1과 SM#2 모두 하단 Drop 센서에 전기동이 감지된 상태에서 상부 Gate가 열렸다는 조업 제보가 있다. 이 글은 그 순간 **PLC가 점유를 어떻게 읽었고, 어느 단계에서 Gate Open을 결정했는지** 확인하기 위한 Trend 점검표다.

**먼저 SM#2의 Gate 동작, Drop 허가, SC#1·Robot #3 정체를 같은 사건에서 기록한다.** 아래 태그와 신호 의미는 비교 기계인 CSM#1에서 확인한 기준이다. CSM#2에 적용하기 전에 해당 태그의 스코프, 신호 극성, Drop 허가 조건과 타이머 설정을 대조한다. CSM#2의 원인은 아직 확인되지 않았다.

## Gate가 열리기까지 PLC가 확인하는 것

1. 상부 Gate의 좌우 감지가 모두 들어오면 PLC는 `f_copper_in_gate`를 켠다. 하단 Drop 센서는 `i_copper_not_dropped=0`일 때 감지 상태다. 하단이 감지되고 Pinch Roll에 전기동이 감지되지 않는 조건이 연속 500 ms 유지되면 CSM#1에서 `f_copper_dropped`가 켜진다. Pinch Roll에 전기동이 감지되거나 하단 감지가 중간에 끊기면 이 타이머가 완료되지 않을 수 있다.
2. 자동 배출에 들어갈 때 PLC는 상부 Gate 감지, Drop 허가, 나이프 상승 상태와 함께 `f_copper_dropped=0`을 확인한다. 배출 단계에 들어간 뒤에는 각 SM의 SC#1 Drop 허가를 보고 Open 단계로 넘어간다. 이 전이에서 하단 감지와 Drop 확인 비트를 다시 검사하지 않는다.
3. SM#1은 SC#1 정지와 SM#1 인덱스로 Drop 허가를 만든다. 해당 허가에는 SM#1 투입 위치의 별도 점유 조건이 없다. SM#2는 SC#1 정지와 **SM#2 투입 위치가 비었다는 입력**이 필요하다. SM#2의 최종 Gate 출력은 SC#1 Drop 허가 또는 Manual 상태도 확인한다. 두 SM의 최종 Gate 출력은 공통으로 Open 명령과 Close 출력 상태 등을 확인한다.

## 1. SM#1·SM#2 Gate 동작 Trend

표의 SM#1 열과 SM#2 열을 각각 별도 Trend로 만든다.

<div class="note-identifier-table" tabindex="0" role="region" aria-label="SM별 Gate 동작 태그, 좌우 스크롤 가능">

| 펜 | SM#1 태그 | SM#2 태그 | 확인하는 값 |
| --- | --- | --- | --- |
| 1 | `Program:Stripping_Machine_1.i_copper_not_dropped` | `Program:Stripping_Machine_2.i_copper_not_dropped` | `0`이면 하단 감지다. |
| 2 | `Program:Stripping_Machine_1.f_copper_on_pinch_roll` | `Program:Stripping_Machine_2.f_copper_on_pinch_roll` | `1`이면 Pinch Roll이 감지 중이다. |
| 3 | `Program:Stripping_Machine_1.f_copper_dropped` | `Program:Stripping_Machine_2.f_copper_dropped` | `1`이면 PLC의 Drop 확인이 끝났다. |
| 4 | `Program:Stripping_Machine_1.State_Discharge_001.X` | `Program:Stripping_Machine_2.State_Discharge_002.X` | 자동 배출에 들어간 시점을 본다. |
| 5 | `Program:Stripping_Machine_1.State_Open_Gate_002.X` | `Program:Stripping_Machine_2.State_Open_Gate_002.X` | SFC에서 Open 단계가 켜진 시점을 본다. |
| 6 | `Program:Stripping_Machine_1.var_cmd_gate_open` | `Program:Stripping_Machine_2.var_cmd_gate_open` | 내부 Open 명령이 켜졌는지 본다. |
| 7 | `Program:Stripping_Machine_1.o_gate_open` | `Program:Stripping_Machine_2.o_gate_open` | PLC의 최종 Open 출력이다. |
| 8 | `Program:Stripping_Machine_1.i_gate_opened` | `Program:Stripping_Machine_2.i_gate_opened` | Gate 개방 위치 입력이다. |

</div>

`f_gate_opened`는 CSM#1에서 Open 출력 타이머로 만든다. 실제 위치와 비교할 때는 표의 `i_gate_opened`를 본다. Gate가 닫힘 위치에서 언제 벗어났는지 필요하면 `i_gate_closed`도 후속 캡처에 넣는다.

## 2. SM#1·SM#2 Drop 허가와 HMI 조작 Trend

Gate 동작 Trend와 함께 시작한다. 양쪽 Trend에 들어 있는 `var_cmd_gate_open`과 `o_gate_open`을 기준으로 사건 시각을 맞춘다.

<div class="note-identifier-table" tabindex="0" role="region" aria-label="SM별 Drop 허가 태그, 좌우 스크롤 가능">

| 펜 | SM#1 태그 | SM#2 태그 | 확인하는 값 |
| --- | --- | --- | --- |
| 1 | `Program:Stripping_Machine_1.o_gate_open` | `Program:Stripping_Machine_2.o_gate_open` | 두 Trend에서 출력 시점을 맞춘다. |
| 2 | `z_permit_sc1_sm1_drop` | `z_permit_sc1_sm2_drop` | 각 SM의 Drop 허가다. |
| 3 | `Program:Sheet_Conveyor_1.f_indexed_for_sm1` | `Program:Sheet_Conveyor_1.i_sheet_not_at_sm2` | SM#1은 `1`이면 SM#1 인덱스다. SM#2는 `1`이면 빈자리다. |
| 4 | `Program:Sheet_Conveyor_1.interlock_stopped` | `Program:Sheet_Conveyor_1.interlock_stopped` | SC#1의 정지 조건을 본다. |
| 5 | `z_mode_manual` | `z_mode_manual` | Manual 상태가 켜졌는지 본다. |
| 6 | `Program:Stripping_Machine_1.ui_i_gate_open` | `Program:Stripping_Machine_2.ui_i_gate_open` | HMI Open 입력이다. |
| 7 | `Program:Stripping_Machine_1.ui_i_auto_gate` | `Program:Stripping_Machine_2.ui_i_auto_gate` | Auto Manual Retry에서 쓰는 Open 입력이다. |
| 8 | `Program:Stripping_Machine_1.var_cmd_gate_open` | `Program:Stripping_Machine_2.var_cmd_gate_open` | HMI 입력과 내부 명령의 선후를 본다. |

</div>

SM#2에서는 **하단 Drop 센서와 SC#1 투입 위치 센서가 서로 다른 입력**이다. `i_copper_not_dropped=0`과 `i_sheet_not_at_sm2=1`이 동시에 찍히면 PLC는 하단 감지와 투입 위치 빈자리를 함께 읽은 것이다. 실제 동판이 센서 어느 쪽에 있었는지는 그때의 정지 위치와 대조한다.

## 3. SC#1 취출 위치와 Robot #3 대기 Trend

<div class="note-identifier-table" tabindex="0" role="region" aria-label="SC#1 및 Robot #3 Trend 태그, 좌우 스크롤 가능">

| 펜 | 태그 | 확인하는 값 |
| --- | --- | --- |
| 1 | `Program:Sheet_Conveyor_1.i_sheet_not_at_transfer` | `0`이면 SC#1의 Robot #3 취출 위치에 전기동이 감지된다. |
| 2 | `f_sheet_at_transfer_latch` | `1`이면 취출 위치 점유가 유지되어 SC#1 다음 기동을 막는다. |
| 3 | `Program:Sheet_Conveyor_1.permit_start` | SC#1의 다음 Index 기동 허가다. |
| 4 | `Program:Robot3.i_clear_of_infeed` | `0`이면 Robot #3가 SC#1 취출 구간을 벗어났다는 확인이 없다. |
| 5 | `Program:Robot3.i_gripper_closed` | `1`이면 그리퍼가 닫혔다는 입력이다. 전기동을 들고 있었는지는 조업 관찰과 대조한다. |
| 6 | `z_permit_sc2_r3_load` | SC#2가 Robot #3 적재를 허가하는지 본다. |
| 7 | `Program:Robot3.permit_load_outfeed` | Robot #3가 계산한 적재 허가다. |
| 8 | `Program:Robot3.o_load_outfeed` | Robot #3 적재 명령이 나갔는지 본다. |

</div>

펜 1과 2로 확인하는 위치는 SC#1 취출부다. 전 구간 만재 여부는 조업자가 본 상황과 발생 시각으로 대조한다. 취출부 점유 래치가 켜지거나 Robot #3의 취출 구간 이탈 확인이 없으면 SC#1의 다음 기동이 막힐 수 있다. 그리퍼가 닫혀 있고 SC#2 적재 허가와 Robot #3 적재 허가가 계속 꺼져 있으면 Robot #3가 적재를 기다리는 상황과 일치한다.

## 파형을 보고 판단하는 기준

<div class="note-identifier-table" tabindex="0" role="region" aria-label="파형 판정표, 좌우 스크롤 가능">

| 캡처에서 보이는 순서 | 판단할 수 있는 내용 |
| --- | --- |
| 하단 감지 `0`과 Pinch Roll 감지 `1`이 유지되고, `f_copper_dropped=0`인 채 실제 배출 Step이 켜진다. | Pinch Roll 조건 때문에 Drop 확인이 완료되지 않은 상태에서 배출에 들어갔다. |
| 하단 감지 `0`, Pinch Roll 미감지 `0`인데 Drop 확인보다 배출 Step이 먼저 켜진다. | 타이머가 끝나기 전에 배출이 시작됐는지 확인한다. `timer_copper_dropped.ACC`로 500 ms에 도달했는지, 하단 입력이 끊겨 누적값이 초기화됐는지 구분한다. |
| 배출 Step이 먼저 켜지고, 하단 감지 또는 Drop 확인이 들어온 뒤 Open Step이 켜진다. | 배출에 이미 들어간 뒤 하단 점유가 반영됐다. CSM#1과 조건이 같다면 Open 단계로 넘어갈 때 하단을 다시 검사하지 않는 경로다. |
| SM#2에서 하단 감지 `0`인 동안 투입 위치 빈자리와 SC#1 Drop 허가가 켜지고, Open 출력이 뒤따른다. | SC#1이 SM#2 위치를 빈자리로 판단하면서 허가했다. 잠깐만 빈자리로 찍히면 그 시간대의 센서 입력과 허가를 확대한다. |
| SM#1에서 SC#1 정지와 SM#1 인덱스가 유지되면서 Drop 허가와 Open 출력이 켜진다. | 정지와 인덱스로 SM#1 허가가 만들어진 경우다. 하단 감지 처리 결과는 Gate 동작 Trend에서 확인한다. |
| Open Step보다 먼저 Open 명령이 켜지고, 같은 시점에 HMI Open 입력이 들어온다. | HMI 또는 Auto Manual Retry 경로를 확인한다. SM#2에서 SC#1 허가가 꺼져 있고 Manual이 켜져 있었다면 Manual 출력 조건으로 설명할 수 있다. |
| SM#2 Open 출력이 켜졌는데 SC#1 허가와 Manual이 기록에서 계속 꺼져 있다. | 짧은 허가 펄스가 샘플 사이에 빠졌는지 확인한다. 더 짧게 기록해도 같으면 CSM#2 최종 출력 로직, 다른 쓰기 경로와 Force 상태를 대조한다. |
| Gate 개방 위치 입력이 전환됐는데 Open 출력 상승 기록이 없다. | 먼저 출력 펄스가 빠졌는지와 위치 입력 상태를 확인한다. 선행 기록에서도 차이가 남으면 PLC 출력 모듈과 밸브 신호를 대조한다. |

</div>

## 처음 기록할 때와 추가로 확인할 태그

- **같은 사건을 기록한다.** SM#2 Gate 동작, SM#2 Drop 허가, SC#1·Robot #3 정체 Trend를 먼저 켠다. 수집에 여유가 있고 두 SM의 동작이 겹치면 SM#1의 두 Trend도 함께 켠다. Gate·허가 Trend는 10 ms, 정체 Trend는 20–50 ms를 시작값으로 잡는다. 짧은 변화가 빠지면 수집 상태를 확인하고 필요한 Trend만 2–5 ms로 좁혀 본다. 한 샘플에 같이 찍힌 변화의 선후는 보류한다. [Rockwell Trend 개요](https://www.rockwellautomation.com/en-gb/docs/studio-5000-logix-designer/37-00/contents-ditamap/studio-5000-logix-designer/trends/about-trending.html)
- **Gate가 열리기 전부터 기록한다.** 순환 버퍼로 직전 30–60초와 이후 5–10초를 확보한다. Open 출력으로만 기록을 시작하면 앞서 일어난 배출 진입이나 출력이 잡히지 않은 사건을 놓칠 수 있다. 조업자가 만재를 본 시각과 Trend 원본을 함께 남긴다. [Rockwell 샘플링과 순환 버퍼 설정](https://www.rockwellautomation.com/en-pl/docs/studio-5000-logix-designer/38-02/contents-ditamap/studio-5000-logix-designer/trends/edit-a-trend/trendx-options-in-sampling-tab.html)
- **Drop 타이머가 의심되면** 해당 SM 프로그램의 `i_copper_not_dropped`, `f_copper_on_pinch_roll`, `timer_copper_dropped.ACC`, `f_copper_dropped`, `f_copper_in_gate`, `permit_goto_discharge`, 실제 배출 Step, `o_gate_open`을 기록한다. 상부 좌우 판정이 엇갈리는지 확인하려면 `i_copper_not_in_gate_left`와 `i_copper_not_in_gate_right`를 함께 본다.
- **두 SM이 같은 시각에 배출에 들어가면** 실제 배출 Step 두 개, 각 SM의 접미사 없는 `State_Discharge.X` 두 개, `z_permit_sm1_sm2_drop`과 `z_permit_sm2_sm1_drop`, 양쪽 `o_gate_open`을 함께 기록한다. CSM#1에서는 상호 허가가 실제 배출 Step과 이름이 다른 태그를 읽는다. CSM#2에서도 실제 Step이 켜졌는데 상대쪽 허가가 계속 켜져 있다면 이 참조를 대조한다.
- **SC#2 허가가 켜졌는데 Robot #3 적재 허가가 꺼져 있으면** `Program:Robot3.i_clear_of_outfeed`를 추가한다. **Open 명령과 출력이 엇갈리면** 해당 SM 프로그램의 `o_gate_close`, `f_gate_opened`, `i_gate_closed`도 함께 본다.

첫 캡처를 읽을 때는 **SM#2 `o_gate_open`의 첫 상승 직전**에 `i_sheet_not_at_sm2`, `z_permit_sc1_sm2_drop`, `z_mode_manual`을 확인한다. 그 시점에서 왼쪽으로 돌아가 실제 배출 Step과 하단 감지의 선후를 읽으면, 빈자리 판정과 하단 Drop 확인 중 어느 조건이 언제 작용했는지 확인할 수 있다.
