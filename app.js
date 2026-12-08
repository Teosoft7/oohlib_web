/* ==========================================================================
   OOHLIB Interactive Frontend Logic (Vanilla JS)
   ========================================================================== */

(function () {
  "use strict";

  function trackEvent(eventName, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  }

  /* ------------------------------------------------------------------------
     1. Mobile Drawer Navigation
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
      mobileDrawer.hidden = isExpanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Core Features Tab Switcher
     ------------------------------------------------------------------------ */
  const featureTabs = document.querySelectorAll(".feature-tab");
  const featurePanels = document.querySelectorAll(".feature-panel");

  featureTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("aria-controls");

      featureTabs.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-selected", "false");
      });

      featurePanels.forEach((panel) => {
        const isMatch = panel.id === targetId;
        panel.classList.toggle("is-active", isMatch);
        panel.hidden = !isMatch;
      });

      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      trackEvent("select_feature_tab", {
        feature_name: tab.dataset.feature || targetId,
      });
    });
  });

  /* ------------------------------------------------------------------------
     3. Interactive Media Planning Simulator (2 Modes: Plan & Verify)
     ------------------------------------------------------------------------ */
  const REGION_PROFILES = {
    gangnam: {
      label: "강남·코엑스",
      cpmBase: 3150,
      reachFactor: 0.72,
      ageAffinity: { "20s": 0.92, "30s": 1.0, "2039": 0.98, "4050": 0.84 },
      inventory: {
        dooh: ["강남역·코엑스 초대형 DOOH", "DOOH·주력"],
        billboard: ["테헤란로 포스코사거리 옥상 빌보드", "빌보드·거점"],
        bus: ["강남대로 중앙차로 버스쉘터 12기", "버스쉘터·보행"],
        busAudio: ["강남·삼성 간선버스 정류장 음성광고", "음성·반복"],
      },
    },
    seongsu: {
      label: "광화문·명동",
      cpmBase: 2950,
      reachFactor: 0.76,
      ageAffinity: { "20s": 0.94, "30s": 0.98, "2039": 0.97, "4050": 0.92 },
      inventory: {
        dooh: ["광화문 사거리·명동 초대형 LED", "DOOH·랜드마크"],
        billboard: ["종로·을지로 도심 진입 대형 빌보드", "빌보드·거점"],
        bus: ["세종대로·명동역 중앙차로 버스쉘터", "버스쉘터·밀착"],
        busAudio: ["광화문·시청·명동 순환 시내버스 음성광고", "음성·도심"],
      },
    },
    yeouido: {
      label: "홍대·신촌",
      cpmBase: 2820,
      reachFactor: 0.79,
      ageAffinity: { "20s": 1.0, "30s": 0.92, "2039": 0.97, "4050": 0.72 },
      inventory: {
        dooh: ["홍대입구역 사거리·연트럴파크 대형 전광판", "DOOH·핫플"],
        billboard: ["양화로·신촌로터리 대형 빌보드", "빌보드·상권"],
        bus: ["홍대입구·신촌 중앙차로 버스쉘터", "버스쉘터·보행"],
        busAudio: ["마포·서대문 대학가 지선·간선버스 음성광고", "음성·MZ"],
      },
    },
    nationwide: {
      label: "수도권 기타",
      cpmBase: 2620,
      reachFactor: 0.85,
      ageAffinity: { "20s": 0.9, "30s": 0.94, "2039": 0.93, "4050": 0.96 },
      inventory: {
        dooh: ["판교·잠실·수원 등 수도권 핵심 거점 DOOH", "DOOH·광역"],
        billboard: ["경부·올림픽대로·강변북로 주요 야립", "빌보드·광역"],
        bus: ["수도권 광역·간선버스 외부 래핑 & 쉘터", "버스·커버리지"],
        busAudio: ["수도권 주요 생활권 시내버스 음성광고", "음성·생활권"],
      },
    },
  };

  const GENDER_LABELS = {
    all: "전체",
    female: "여성 중심",
    male: "남성 중심",
  };

  const AGE_LABELS = {
    "20s": "20대",
    "30s": "30대",
    "2039": "2039 핵심",
    "4050": "4050+",
  };

  const MEDIA_CATALOG = {
    dooh: {
      name: "전광판(DOOH)",
      color: "blue",
      baseWeight: 42,
      cpmFactor: 1.04,
      ageFit: { "20s": 94, "30s": 91, "2039": 93, "4050": 82 },
      genderFit: { all: 92, female: 90, male: 91 },
      note: "고시인성 도심 랜드마크 노출에 강점",
    },
    billboard: {
      name: "빌보드·야립",
      color: "indigo",
      baseWeight: 28,
      cpmFactor: 0.96,
      ageFit: { "20s": 76, "30s": 88, "2039": 84, "4050": 95 },
      genderFit: { all: 86, female: 80, male: 92 },
      note: "차량 이동·장거리 반복 인지 확보에 유리",
    },
    bus: {
      name: "버스광고·버스쉘터",
      color: "teal",
      baseWeight: 34,
      cpmFactor: 0.92,
      ageFit: { "20s": 92, "30s": 89, "2039": 91, "4050": 86 },
      genderFit: { all: 91, female: 94, male: 87 },
      note: "생활 동선 밀착형 순 도달(Reach) 확장에 최적",
    },
    busAudio: {
      name: "버스음성광고",
      color: "slate",
      baseWeight: 18,
      cpmFactor: 0.84,
      ageFit: { "20s": 85, "30s": 84, "2039": 85, "4050": 88 },
      genderFit: { all: 86, female: 88, male: 83 },
      note: "저비용 고빈도 보조 리마인드 매체로 효율적",
    },
  };

  function formatBudget(manWon) {
    if (manWon >= 10000) {
      const eok = Math.floor(manWon / 10000);
      const restMan = manWon % 10000;
      return restMan === 0
        ? `${eok}억 원`
        : `${eok}억 ${restMan.toLocaleString("ko-KR")}만 원`;
    }
    return `${manWon.toLocaleString("ko-KR")}만 원`;
  }

  function formatDuration(months) {
    if (months === 0.5) return "2주";
    return `${months}개월`;
  }

  function formatManCount(countInMan) {
    return `${Math.round(countInMan).toLocaleString("ko-KR")}만`;
  }

  function bindSingleGroup(containerSelector, attrName, onSelect) {
    const buttons = document.querySelectorAll(`${containerSelector} button`);
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        onSelect(btn.dataset[attrName]);
      });
    });
  }

  function bindMediaChips(containerSelector, selectedSet, onChange) {
    const chips = document.querySelectorAll(`${containerSelector} .media-chip`);
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const key = chip.dataset.media;
        if (selectedSet.has(key)) {
          if (selectedSet.size === 1) return; // 최소 1개 매체 유지
          selectedSet.delete(key);
          chip.classList.remove("is-active");
        } else {
          selectedSet.add(key);
          chip.classList.add("is-active");
        }
        onChange();
      });
    });
  }

  function scrollAndPrefillDemo(summaryText) {
    const notesInput = document.getElementById("planContextInput");
    const demoSection = document.getElementById("demo-request");
    if (notesInput) {
      notesInput.value = summaryText;
    }
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: "smooth" });
    }
    const companyInput = document.getElementById("companyInput");
    if (companyInput) {
      setTimeout(() => companyInput.focus(), 450);
    }
  }

  // 모드 전환 탭 (01 신규 시뮬레이션 <-> 02 집행 중 플랜 검증)
  const simModeBtns = document.querySelectorAll(".sim-mode-btn");
  const simPanelPlan = document.getElementById("simPanelPlan");
  const simPanelVerify = document.getElementById("simPanelVerify");

  simModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.simMode;
      simModeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (simPanelPlan) simPanelPlan.hidden = mode !== "plan";
      if (simPanelVerify) simPanelVerify.hidden = mode !== "verify";
    });
  });

  /* --- Mode 1: 신규 플래닝 시뮬레이션 --- */
  const planState = {
    region: "gangnam",
    gender: "all",
    age: "2039",
    months: 1,
    budgetManWon: 3000,
    media: new Set(["dooh", "bus"]),
  };

  function renderPlanSimulator() {
    const region = REGION_PROFILES[planState.region];
    const selectedKeys = Array.from(planState.media);
    const totalBudgetMan = Math.round(planState.budgetManWon * planState.months);
    const totalBudgetWon = totalBudgetMan * 10000;

    // 선택된 매체별 가중치 정규화
    const rawWeights = selectedKeys.map((key) => {
      const m = MEDIA_CATALOG[key];
      const fitBoost = (m.ageFit[planState.age] + m.genderFit[planState.gender]) / 180;
      return { key, meta: m, score: m.baseWeight * fitBoost };
    });
    const weightSum = rawWeights.reduce((acc, item) => acc + item.score, 0);

    let allocated = 0;
    const mixItems = rawWeights.map((item, idx) => {
      const ratio =
        idx === rawWeights.length - 1
          ? 100 - allocated
          : Math.round((item.score / weightSum) * 100);
      allocated += ratio;
      return { key: item.key, name: item.meta.name, color: item.meta.color, ratio };
    });

    // CPM 및 노출·도달·OOHINDEX 산출
    const weightedCpmFactor =
      rawWeights.reduce((acc, item, i) => acc + item.meta.cpmFactor * (mixItems[i].ratio / 100), 0);
    const scaleDiscount = Math.max(0.84, 1 - ((planState.budgetManWon - 500) / 19500) * 0.12 - (planState.months >= 3 ? 0.04 : 0));
    const effectiveCpm = Math.round(region.cpmBase * weightedCpmFactor * scaleDiscount);

    const totalImpressions = (totalBudgetWon / effectiveCpm) * 1000;
    const impressionsMan = totalImpressions / 10000;
    const freqBase = 4.2 + planState.months * 0.45 - (selectedKeys.length - 1) * 0.25;
    const reachMan = (impressionsMan / Math.max(3.2, freqBase)) * region.reachFactor;
    const slotCount = Math.max(4, Math.round((planState.budgetManWon / 220) * (1 + (selectedKeys.length - 1) * 0.18)));

    const avgFit =
      rawWeights.reduce(
        (acc, item) => acc + (item.meta.ageFit[planState.age] * 0.6 + item.meta.genderFit[planState.gender] * 0.4),
        0
      ) / rawWeights.length;
    const diversityBonus = Math.min(5, (selectedKeys.length - 1) * 2);
    const indexScore = Math.min(97, Math.round(avgFit * region.ageAffinity[planState.age] + diversityBonus));

    const targetLabel = `${AGE_LABELS[planState.age]}(${GENDER_LABELS[planState.gender]})`;
    const mediaNames = mixItems.map((m) => m.name).join(" · ");

    const budgetReadout = document.getElementById("budgetReadout");
    const simProfileBadge = document.getElementById("simProfileBadge");
    const simHeadline = document.getElementById("simHeadline");
    const simImpressions = document.getElementById("simImpressions");
    const simReach = document.getElementById("simReach");
    const simIndexScore = document.getElementById("simIndexScore");
    const simCpm = document.getElementById("simCpm");
    const simAudienceTag = document.getElementById("simAudienceTag");
    const simMixBars = document.getElementById("simMixBars");
    const simInventoryList = document.getElementById("simInventoryList");

    if (budgetReadout) {
      budgetReadout.textContent = `월 ${formatBudget(planState.budgetManWon)} · ${formatDuration(planState.months)}`;
    }
    if (simProfileBadge) {
      simProfileBadge.textContent = `${region.label} × ${targetLabel} × ${formatDuration(planState.months)}`;
    }
    if (simHeadline) {
      simHeadline.textContent = `${selectedKeys.length > 1 ? "복합 매체 시너지" : mixItems[0].name} 중심 맞춤 플랜`;
    }
    if (simImpressions) simImpressions.textContent = `${formatManCount(impressionsMan)} 회`;
    if (simReach) simReach.textContent = `${formatManCount(reachMan)} 명`;
    if (simIndexScore) simIndexScore.textContent = `${indexScore}점 / 100`;
    if (simCpm) simCpm.textContent = `${effectiveCpm.toLocaleString("ko-KR")}원`;
    if (simAudienceTag) {
      simAudienceTag.textContent = `총 예상 예산: ${formatBudget(totalBudgetMan)} · 추천 ${slotCount}개 구좌`;
    }

    if (simMixBars) {
      simMixBars.innerHTML = mixItems
        .map(
          (item) => `
          <div class="mix-item">
            <div class="mix-item-top">
              <span>${item.name}</span>
              <strong>${item.ratio}%</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${item.color}" style="width: ${item.ratio}%"></div>
            </div>
          </div>
        `
        )
        .join("");
    }

    if (simInventoryList) {
      simInventoryList.innerHTML = selectedKeys
        .slice(0, 3)
        .map((key) => {
          const [invName, invTag] = region.inventory[key];
          return `
            <li>
              <span>${invName}</span>
              <span>${invTag}</span>
            </li>
          `;
        })
        .join("");
    }

    const applySimToDemo = document.getElementById("applySimToDemo");
    if (applySimToDemo) {
      applySimToDemo.dataset.summary = `[신규 플래닝 시뮬레이션] ${region.label} / 타겟: ${targetLabel} / 기간: ${formatDuration(
        planState.months
      )} / 월 ${formatBudget(planState.budgetManWon)} / 선호 매체: ${mediaNames} (OOHINDEX ${indexScore}점)`;
    }
  }

  bindSingleGroup("#simRegion", "region", (val) => {
    planState.region = val;
    renderPlanSimulator();
  });
  bindSingleGroup("#simGender", "gender", (val) => {
    planState.gender = val;
    renderPlanSimulator();
  });
  bindSingleGroup("#simAge", "age", (val) => {
    planState.age = val;
    renderPlanSimulator();
  });
  bindSingleGroup("#simDuration", "months", (val) => {
    planState.months = Number(val);
    renderPlanSimulator();
  });
  bindMediaChips("#simMedia", planState.media, renderPlanSimulator);

  const budgetRange = document.getElementById("budgetRange");
  if (budgetRange) {
    budgetRange.addEventListener("input", (event) => {
      planState.budgetManWon = Number(event.target.value);
      renderPlanSimulator();
    });
  }

  const applySimToDemo = document.getElementById("applySimToDemo");
  if (applySimToDemo) {
    applySimToDemo.addEventListener("click", () => {
      scrollAndPrefillDemo(applySimToDemo.dataset.summary || "");
    });
  }

  /* --- Mode 2: 집행 중인 매체 플랜 검증 --- */
  const verifyState = {
    region: "gangnam",
    gender: "all",
    age: "2039",
    media: new Set(["dooh", "billboard"]),
    months: 3,
    conc: "focused",
    budgetManWon: 4000,
  };

  function renderVerifySimulator() {
    const region = REGION_PROFILES[verifyState.region];
    const selectedKeys = Array.from(verifyState.media);
    const targetLabel = `${AGE_LABELS[verifyState.age]}(${GENDER_LABELS[verifyState.gender]})`;

    // 타겟 적중률 및 중복 리스크 계산
    const mediaFits = selectedKeys.map((key) => {
      const m = MEDIA_CATALOG[key];
      const fit = Math.round((m.ageFit[verifyState.age] * 0.65 + m.genderFit[verifyState.gender] * 0.35) * region.ageAffinity[verifyState.age]);
      return { key, meta: m, fit: Math.min(96, fit) };
    });

    const avgMediaFit = Math.round(mediaFits.reduce((s, x) => s + x.fit, 0) / mediaFits.length);
    const isFocused = verifyState.conc === "focused";
    const hasTransit = verifyState.media.has("bus") || verifyState.media.has("busAudio");
    const diversityScore = selectedKeys.length >= 3 ? 10 : selectedKeys.length === 2 ? 4 : -6;
    const concPenalty = isFocused ? -8 : 6;
    const transitBonus = hasTransit ? 5 : -5;

    const overallScore = Math.max(58, Math.min(95, avgMediaFit + diversityScore + concPenalty + transitBonus));
    const targetFitPct = Math.max(55, Math.min(94, avgMediaFit + (hasTransit ? 3 : -4)));
    const overlapRisk = isFocused && selectedKeys.length <= 2 ? "높음" : isFocused || selectedKeys.length === 1 ? "보통" : "낮음";
    const potentialGain = Math.max(8, Math.min(34, 102 - overallScore));

    const statusBadgeHtml =
      overallScore >= 84
        ? '<em class="score-tag good">우수</em>'
        : overallScore >= 73
        ? '<em class="score-tag warn">보완 권장</em>'
        : '<em class="score-tag warn">재설계 필요</em>';

    const verifyBudgetReadout = document.getElementById("verifyBudgetReadout");
    const verifyBadge = document.getElementById("verifyBadge");
    const verifyHeadline = document.getElementById("verifyHeadline");
    const verifyScore = document.getElementById("verifyScore");
    const verifyTargetFit = document.getElementById("verifyTargetFit");
    const verifyOverlap = document.getElementById("verifyOverlap");
    const verifyGain = document.getElementById("verifyGain");
    const verifyProfileTag = document.getElementById("verifyProfileTag");
    const verifyBreakdown = document.getElementById("verifyBreakdown");
    const verifyAdviceText = document.getElementById("verifyAdviceText");

    if (verifyBudgetReadout) {
      verifyBudgetReadout.textContent = `월 ${formatBudget(verifyState.budgetManWon)} · ${verifyState.months}개월`;
    }
    if (verifyBadge) {
      verifyBadge.textContent = `OOHINDEX 플랜 검증 리포트 · ${region.label}`;
    }
    if (verifyHeadline) {
      verifyHeadline.textContent =
        overallScore >= 84
          ? "타겟과 매체 조합의 효율이 균형 있게 설계되었습니다"
          : hasTransit
          ? "매체 다양성은 좋으나 배분 비중 조정 시 효율 개선 가능"
          : "핵심 거점 인지도는 높으나 생활 동선 매체 보완이 필요합니다";
    }
    if (verifyScore) verifyScore.innerHTML = `${overallScore}점 ${statusBadgeHtml}`;
    if (verifyTargetFit) verifyTargetFit.textContent = `${targetFitPct}%`;
    if (verifyOverlap) verifyOverlap.textContent = overlapRisk;
    if (verifyGain) verifyGain.textContent = `+${potentialGain}% 향상 가능`;
    if (verifyProfileTag) {
      verifyProfileTag.textContent = `타겟: ${targetLabel} · ${isFocused ? "핵심 1~2곳 집중" : "다매체 분산 집행"}`;
    }

    if (verifyBreakdown) {
      verifyBreakdown.innerHTML = mediaFits
        .map(({ meta, fit }) => {
          const cls = fit >= 85 ? "fit" : fit >= 76 ? "mid" : "warn";
          const label = fit >= 85 ? `적합 ${fit}점` : fit >= 76 ? `보통 ${fit}점` : `보완 ${fit}점`;
          return `
            <li>
              <span><strong>${meta.name}</strong> · ${meta.note}</span>
              <span class="verify-status ${cls}">${label}</span>
            </li>
          `;
        })
        .join("");
    }

    if (verifyAdviceText) {
      const missingSuggestion = !hasTransit
        ? "예산의 25~30%를 버스광고·버스쉘터로 분산하면"
        : !verifyState.media.has("dooh")
        ? "핵심 상권 전광판(DOOH) 1~2구좌를 앵커로 결합하면"
        : "장기 집행 구간에 매체 구좌를 주기적으로 로테이션하면";
      const focusMsg = isFocused
        ? "소수 거점 집중으로 인한 동일 동선 중복 노출을 줄이고, "
        : "현재 분산 구조를 유지하면서 매체별 시간대 가중치를 정교화해 ";
      verifyAdviceText.textContent = `${focusMsg}${missingSuggestion} ${targetLabel} 타겟 순 도달(Reach)을 약 +${potentialGain}% 추가로 개선할 수 있습니다.`;
    }

    const applyVerifyToDemo = document.getElementById("applyVerifyToDemo");
    if (applyVerifyToDemo) {
      const runningNames = mediaFits.map((m) => m.meta.name).join(", ");
      applyVerifyToDemo.dataset.summary = `[집행 중 플랜 검증 요청] ${region.label} / 목표 타겟: ${targetLabel} / 현재 매체: ${runningNames} (${isFocused ? "핵심 집중" : "다매체 분산"}) / 월 ${formatBudget(
        verifyState.budgetManWon
      )} · ${verifyState.months}개월 (간이 점수 ${overallScore}점)`;
    }
  }

  bindSingleGroup("#verifyRegion", "region", (val) => {
    verifyState.region = val;
    renderVerifySimulator();
  });
  bindSingleGroup("#verifyGender", "gender", (val) => {
    verifyState.gender = val;
    renderVerifySimulator();
  });
  bindSingleGroup("#verifyAge", "age", (val) => {
    verifyState.age = val;
    renderVerifySimulator();
  });
  bindSingleGroup("#verifyDuration", "months", (val) => {
    verifyState.months = Number(val);
    renderVerifySimulator();
  });
  bindSingleGroup("#verifyConcentration", "conc", (val) => {
    verifyState.conc = val;
    renderVerifySimulator();
  });
  bindMediaChips("#verifyMedia", verifyState.media, renderVerifySimulator);

  const verifyBudgetRange = document.getElementById("verifyBudgetRange");
  if (verifyBudgetRange) {
    verifyBudgetRange.addEventListener("input", (event) => {
      verifyState.budgetManWon = Number(event.target.value);
      renderVerifySimulator();
    });
  }

  const applyVerifyToDemo = document.getElementById("applyVerifyToDemo");
  if (applyVerifyToDemo) {
    applyVerifyToDemo.addEventListener("click", () => {
      scrollAndPrefillDemo(applyVerifyToDemo.dataset.summary || "");
    });
  }

  renderPlanSimulator();
  renderVerifySimulator();

  /* ------------------------------------------------------------------------
     4. Use Cases Persona Switcher
     ------------------------------------------------------------------------ */
  const isEnglish = document.documentElement.lang === "en";

  const USE_CASES_KO = {
    agency: {
      badge: "대행사 미디어 플래너",
      title: "설득에 필요한 명확한 수치와 근거를 확보할 수 있습니다",
      desc: "광고주 보고 시 ‘왜 이 전광판과 버스노선을 선택했는지’에 대한 대답을 타겟 생활인구 데이터와 예상 CPM 근거를 지도 위에 한눈에 표시해 설명력을 높일 수 있습니다.",
      bullets: [
        "다른 매체와 동일한 GI·CPM 등 표준 매체 효과 지표로 소통",
        "성별·연령대 타겟에 맞춘 권역 배분",
        "사전 시뮬레이션 기반 예산 효율성 극대화",
      ],
      stat1Label: "매체 효율성 지표 도입",
      stat1Value: "CPM",
      stat2Label: "업무 효율성 향상",
      stat2Value: "지도 기반 매체 검색",
    },
    local: {
      badge: "로컬·소상공인",
      title: "매장 주변에서 효과적인 매체를 쉽게 찾을 수 있습니다",
      desc: "불필요한 광역 노출은 줄이고, 실제 매장 인근의 효율적인 매체를 선별해 광고를 집행할 수 있습니다.",
      bullets: [
        "매장 반경 기준 매체 탐색",
        "출퇴근·주말 등 시간대별 생활인구 패턴 기반 매체 추천",
        "대상 지역 분석을 통한 매체 선택",
      ],
      stat1Label: "내 매장에 맞는 매체 찾기",
      stat1Value: "지역 기반 검색",
      stat2Label: "불필요 노출 절감",
      stat2Value: "타겟 지역 집중 노출",
    },
    media: {
      badge: "매체사",
      title: "데이터 기반 업무 전환으로 다양한 판매 정책을 도입할 수 있습니다.",
      desc: "엑셀 기반 매체 판매 관리에서 벗어나 매체 효율성 분석을 통해 다양한 광고주 니즈에 맞는 판매 전략 수립을 지원합니다.",
      bullets: [
        "지도 기반 표준화 매체 스펙·단가 실시간 필터링",
        "데이터베이스 기반 매체 판매 현황 관리(게첨부터 관리 보고까지)",
        "AI 기반 제안서 및 보고서 원클릭 작성",
      ],
      stat1Label: "잔여 구좌(TO) 관리",
      stat1Value: "데이터베이스 기반 관리",
      stat2Label: "복잡한 보고서 작성",
      stat2Value: "AI 기반 원클릭 작성",
    },
  };

  const USE_CASES_EN = {
    agency: {
      badge: "Agency Media Planner",
      title: "Back Every Recommendation with Clear Metrics and Rationale",
      desc: "When reporting to clients on why specific digital billboards or bus routes were selected, visualize target population data and projected CPM directly on the map for persuasive storytelling.",
      bullets: [
        "Communicate with standardized media metrics like OOHINDEX and CPM",
        "Allocate zones tailored to target gender and age demographics",
        "Maximize budget efficiency through pre-campaign simulation",
      ],
      stat1Label: "Standard Efficiency Metric",
      stat1Value: "CPM",
      stat2Label: "Workflow Acceleration",
      stat2Value: "Map-Based Discovery",
    },
    local: {
      badge: "Local · SMBs",
      title: "Easily Discover High-Impact Media Around Your Store",
      desc: "Cut out wasteful wide-area impressions and handpick cost-effective media units right along your customers' local foot-traffic routes.",
      bullets: [
        "Radius-based inventory search around store locations",
        "Media recommendations based on commute and weekend population patterns",
        "Smart media selection backed by neighborhood audience analysis",
      ],
      stat1Label: "Store-Fit Inventory",
      stat1Value: "Hyper-Local Search",
      stat2Label: "Reduce Wasted Spend",
      stat2Value: "Focused Local Reach",
    },
    media: {
      badge: "Media Owners",
      title: "Unlock Flexible Sales Strategies with Data-Driven Operations",
      desc: "Move beyond spreadsheet-based inventory tracking and leverage media efficiency analytics to build sales packages tailored to diverse advertiser needs.",
      bullets: [
        "Real-time map filtering of standardized media specs and rates",
        "Database-driven inventory & availability management (from booking to proof-of-play)",
        "One-click AI generation of sales proposals and campaign reports",
      ],
      stat1Label: "Inventory & Availability Control",
      stat1Value: "Database Management",
      stat2Label: "Streamlined Reporting",
      stat2Value: "One-Click AI Reports",
    },
  };

  const USE_CASES = isEnglish ? USE_CASES_EN : USE_CASES_KO;

  const ucTabs = document.querySelectorAll(".uc-tab");
  const ucBadge = document.getElementById("ucBadge");
  const ucTitle = document.getElementById("ucTitle");
  const ucDesc = document.getElementById("ucDesc");
  const ucBullets = document.getElementById("ucBullets");
  const ucStat1Label = document.getElementById("ucStat1Label");
  const ucStat1Value = document.getElementById("ucStat1Value");
  const ucStat2Label = document.getElementById("ucStat2Label");
  const ucStat2Value = document.getElementById("ucStat2Value");

  ucTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const data = USE_CASES[tab.dataset.uc];
      if (!data) return;

      ucTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      if (ucBadge) ucBadge.textContent = data.badge;
      if (ucTitle) ucTitle.textContent = data.title;
      if (ucDesc) ucDesc.textContent = data.desc;
      if (ucBullets) {
        ucBullets.innerHTML = data.bullets.map((line) => `<li>${line}</li>`).join("");
      }
      if (ucStat1Label) ucStat1Label.textContent = data.stat1Label;
      if (ucStat1Value) ucStat1Value.textContent = data.stat1Value;
      if (ucStat2Label) ucStat2Label.textContent = data.stat2Label;
      if (ucStat2Value) ucStat2Value.textContent = data.stat2Value;

      trackEvent("select_usecase_tab", {
        usecase_role: tab.dataset.uc,
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqQuestions = document.querySelectorAll(".faq-question");

  faqQuestions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      const answer = btn.nextElementSibling;

      btn.setAttribute("aria-expanded", String(!isExpanded));
      if (answer) {
        answer.hidden = isExpanded;
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Frontend Demo Request Form Validation & Feedback
     ------------------------------------------------------------------------ */
  const demoForm = document.getElementById("demoForm");
  const formSuccess = document.getElementById("formSuccess");
  const successSummary = document.getElementById("successSummary");
  const resetDemoFormBtn = document.getElementById("resetDemoFormBtn");

  function clearErrors() {
    ["companyError", "nameError", "emailError", "privacyError"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = "";
    });
  }

  if (demoForm && formSuccess) {
    demoForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErrors();

      const company = document.getElementById("companyInput").value.trim();
      const name = document.getElementById("nameInput").value.trim();
      const email = document.getElementById("emailInput").value.trim();
      const privacyEl = document.getElementById("privacyCheck");
      const privacyChecked = privacyEl ? privacyEl.checked : true;

      let hasError = false;

      if (!company) {
        document.getElementById("companyError").textContent = isEnglish
          ? "Please enter your company or brand name."
          : "회사 또는 브랜드명을 입력해 주세요.";
        hasError = true;
      }
      if (!name) {
        document.getElementById("nameError").textContent = isEnglish
          ? "Please enter your name."
          : "담당자명을 입력해 주세요.";
        hasError = true;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById("emailError").textContent = isEnglish
          ? "Please enter a valid work email address."
          : "유효한 업무용 이메일 주소를 입력해 주세요.";
        hasError = true;
      }
      if (!privacyChecked) {
        document.getElementById("privacyError").textContent = isEnglish
          ? "Please agree to the privacy policy."
          : "개인정보 수집 및 안내 동의가 필요합니다.";
        hasError = true;
      }

      if (hasError) return;

      const phone = document.getElementById("phoneInput").value.trim();
      const context = document.getElementById("planContextInput").value.trim();

      const GOOGLE_FORM_ACTION =
        "https://docs.google.com/forms/d/e/1FAIpQLSehUDet-P0M1JlYGB3qw6Yl9iA5v_2GxH-xNqw5__JBoEVQ7g/formResponse";
      const payload = new URLSearchParams();
      payload.append("entry.721685737", company);
      payload.append("entry.69243806", name);
      payload.append("entry.971588544", email);
      payload.append("entry.265469976", phone);
      payload.append("entry.1063894179", context);

      fetch(GOOGLE_FORM_ACTION, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString(),
      }).catch(() => {});

      trackEvent("generate_lead", {
        form_id: "demoForm",
        language: isEnglish ? "en" : "ko",
      });

      if (successSummary) {
        successSummary.textContent = isEnglish
          ? `Thank you, ${name} (${company}). We will contact you at ${email} within 1 business day.`
          : `${company} ${name} 님, 입력하신 이메일(${email})로 영업일 기준 1일 이내에 연락드리겠습니다.`;
      }

      demoForm.hidden = true;
      formSuccess.hidden = false;
    });

    if (resetDemoFormBtn) {
      resetDemoFormBtn.addEventListener("click", () => {
        demoForm.reset();
        clearErrors();
        formSuccess.hidden = true;
        demoForm.hidden = false;
      });
    }
  }
})();
