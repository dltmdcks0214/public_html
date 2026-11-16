/* ==========================================================================
   Campus Archive — 프로젝트 데이터 및 기능 스크립트
   ========================================================================== */

/* ==========================================================================
   [프로젝트 데이터 관리 안내]
   새 프로젝트를 추가하거나 수정할 때는 아래 projects 배열을 편집하세요.
   
   각 프로젝트 항목 형식:
   {
     title: "프로젝트 제목",
     category: "course" | "team" | "ai-data" | "etc",
               * course: 수업 과제
               * team: 팀 프로젝트
               * ai-data: 데이터·AI·개발
               * etc: 기타
     date: "YYYY-MM-DD",     // 정렬 기준일
     description: "프로젝트에 대한 2~3줄 요약 설명",
     image: "assets/이미지명.jpg", // 없으면 null 또는 "" (단색 배경 자동 적용)
     file: "assets/자료명.pdf",   // 없으면 null 또는 "" (버튼이 표시되지 않음)
     fileType: "pdf" | "file",   // pdf면 'PDF 보기', 그 외는 '파일 다운로드'
     isSample: true              // 예시 프로젝트는 true, 실제 본인 자료는 false
   }
   ========================================================================== */

const projects = [
  {
  title: "인터랙티브 eBook 제작",
  category: "ai-data",
  date: "2026-11-16",
  description: "PDF를 전자책으로 구현한 웹 프로젝트입니다. 3D 책장 넘김, 페이지 이동, 확대·축소, PDF 업로드, 다크 모드를 지원합니다.",
  image: "",
  file: "interactive_ebook_v2.html",
  fileType: "file",
  isSample: false
  }
];

/* ==========================================================================
   화면 렌더링 및 인터랙션 로직
   ========================================================================== */

const CATEGORY_MAP = {
  course: "수업 과제",
  team: "팀 프로젝트",
  "ai-data": "데이터·AI·개발",
  etc: "기타"
};

// DOM 요소
const container = document.getElementById("projects-container");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const filterButtons = document.querySelectorAll(".filter-btn");
const resultsCountEl = document.getElementById("results-count");
const noResultsEl = document.getElementById("no-results");
const resetFilterBtn = document.getElementById("reset-filter-btn");

// 현재 필터 상태
let currentCategory = "all";
let searchQuery = "";
let currentSort = "latest";

// 카드 HTML 생성 함수
function createCardElement(project) {
  const card = document.createElement("article");
  card.className = "card";

  const categoryName = CATEGORY_MAP[project.category] || "기타";
  const dateFormatted = project.date.replace(/-/g, ".");

  // 이미지 영역 (없으면 플레이스홀더)
  let mediaHtml = "";
  if (project.image) {
    mediaHtml = `
      <div class="card-media">
        <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'card-media-placeholder\\'>이미지 없음</div>'">
        ${project.isSample ? '<span class="badge-sample">예시</span>' : ""}
      </div>
    `;
  } else {
    mediaHtml = `
      <div class="card-media">
        <div class="card-media-placeholder">${escapeHtml(categoryName)}</div>
        ${project.isSample ? '<span class="badge-sample">예시</span>' : ""}
      </div>
    `;
  }

  // 액션 버튼 영역 (파일이 있을 때만 노출)
  let actionsHtml = "";
  if (project.file) {
    const isPdf = project.fileType === "pdf" || project.file.toLowerCase().endsWith(".pdf");
    if (isPdf) {
      actionsHtml = `
        <div class="card-actions">
          <a href="${escapeHtml(project.file)}" target="_blank" rel="noopener noreferrer" class="btn-action btn-pdf">
            PDF 보기 ↗
          </a>
          <a href="${escapeHtml(project.file)}" download class="btn-action btn-download">
            다운로드
          </a>
        </div>
      `;
    } else {
      actionsHtml = `
        <div class="card-actions">
          <a href="${escapeHtml(project.file)}" download class="btn-action btn-download">
            파일 다운로드
          </a>
        </div>
      `;
    }
  }

  card.innerHTML = `
    ${mediaHtml}
    <div class="card-content">
      <div class="card-meta">
        <span class="card-category">${escapeHtml(categoryName)}</span>
        <time class="card-date" datetime="${escapeHtml(project.date)}">${escapeHtml(dateFormatted)}</time>
      </div>
      <h3 class="card-title">${escapeHtml(project.title)}</h3>
      <p class="card-desc">${escapeHtml(project.description)}</p>
      ${actionsHtml}
    </div>
  `;

  return card;
}

// XSS 방지용 간단한 이스케이프
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// 필터링 및 정렬 처리
function renderProjects() {
  const query = searchQuery.trim().toLowerCase();

  // 1. 필터링
  const filtered = projects.filter((item) => {
    const matchCategory = currentCategory === "all" || item.category === currentCategory;
    const matchSearch =
      query === "" ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });

  // 2. 정렬
  filtered.sort((a, b) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();

    if (currentSort === "latest") {
      if (timeB !== timeA) return timeB - timeA;
      return a.title.localeCompare(b.title, "ko");
    } else {
      if (timeA !== timeB) return timeA - timeB;
      return a.title.localeCompare(b.title, "ko");
    }
  });

  // 3. DOM 갱신
  container.innerHTML = "";

  if (filtered.length === 0) {
    noResultsEl.hidden = false;
    resultsCountEl.textContent = "0개 결과";
  } else {
    noResultsEl.hidden = true;
    resultsCountEl.textContent = `${filtered.length}개 표시 (전체 ${projects.length}개)`;

    filtered.forEach((project) => {
      container.appendChild(createCardElement(project));
    });
  }
}

// 이벤트 리스너 등록
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.getAttribute("data-category") || "all";
    renderProjects();
  });
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProjects();
});

sortSelect.addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderProjects();
});

if (resetFilterBtn) {
  resetFilterBtn.addEventListener("click", () => {
    currentCategory = "all";
    searchQuery = "";
    currentSort = "latest";

    searchInput.value = "";
    sortSelect.value = "latest";

    filterButtons.forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-category") === "all");
    });

    renderProjects();
  });
}

// 최초 실행
renderProjects();

