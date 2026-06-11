const STORAGE_KEY = "quizshow:quiz";
const THEME_KEY = "quizshow:theme";
const OPENROUTER_KEY = "quizshow:openrouter:key";
const OPENROUTER_MODEL_KEY = "quizshow:openrouter:model";
const OPENROUTER_COUNT_KEY = "quizshow:openrouter:count";
const OPENROUTER_MODE_KEY = "quizshow:openrouter:mode";
const DEFAULT_OPENROUTER_MODEL = "openai/gpt-4o-mini";
const DEFAULT_GENERATION_COUNT = 3;
const MAX_GENERATION_COUNT = 30;

const exampleQuiz = {
  title: "Allgemeinwissen Quiz",
  description: "Fünf kurze Fragen zum Einstieg",
  settings: {
    shuffleAnswers: true,
    shuffleQuestions: false,
    theme: "system"
  },
  questions: [
    {
      id: "q1",
      type: "single-choice",
      question: "Welche Stadt ist die Hauptstadt von Frankreich?",
      answers: [
        { id: "a", text: "Paris" },
        { id: "b", text: "Lyon" },
        { id: "c", text: "Marseille" },
        { id: "d", text: "Nizza" }
      ],
      correctAnswerIds: ["a"],
      explanation: "Paris ist die Hauptstadt von Frankreich.",
      userAnswerIds: []
    },
    {
      id: "q2",
      type: "single-choice",
      question: "Welcher Planet ist der Sonne am nächsten?",
      answers: [
        { id: "a", text: "Venus" },
        { id: "b", text: "Merkur" },
        { id: "c", text: "Mars" },
        { id: "d", text: "Erde" }
      ],
      correctAnswerIds: ["b"],
      explanation: "Merkur ist der innerste Planet unseres Sonnensystems.",
      userAnswerIds: []
    },
    {
      id: "q3",
      type: "single-choice",
      question: "Wie viele Kontinente gibt es auf der Erde?",
      answers: [
        { id: "a", text: "5" },
        { id: "b", text: "6" },
        { id: "c", text: "7" },
        { id: "d", text: "8" }
      ],
      correctAnswerIds: ["c"],
      explanation: "Meist werden sieben Kontinente gezählt: Afrika, Antarktika, Asien, Australien/Ozeanien, Europa, Nordamerika und Südamerika.",
      userAnswerIds: []
    },
    {
      id: "q4",
      type: "single-choice",
      question: "Welches Element hat das chemische Symbol O?",
      answers: [
        { id: "a", text: "Gold" },
        { id: "b", text: "Sauerstoff" },
        { id: "c", text: "Osmium" },
        { id: "d", text: "Silber" }
      ],
      correctAnswerIds: ["b"],
      explanation: "O ist das chemische Symbol für Sauerstoff.",
      userAnswerIds: []
    },
    {
      id: "q5",
      type: "single-choice",
      question: "Wer schrieb das Theaterstück Romeo und Julia?",
      answers: [
        { id: "a", text: "Johann Wolfgang von Goethe" },
        { id: "b", text: "William Shakespeare" },
        { id: "c", text: "Friedrich Schiller" },
        { id: "d", text: "Charles Dickens" }
      ],
      correctAnswerIds: ["b"],
      explanation: "Romeo und Julia ist eines der bekanntesten Theaterstücke von William Shakespeare.",
      userAnswerIds: []
    }
  ],
  result: {
    answered: 0,
    correct: 0,
    completed: false,
    completedAt: null
  }
};

const openRouterIntegration = {
  endpoint: "https://openrouter.ai/api/v1/chat/completions",
  defaultModel: DEFAULT_OPENROUTER_MODEL
};

const els = {
  quizTitle: document.querySelector("#quizTitle"),
  quizDescription: document.querySelector("#quizDescription"),
  themeSelect: document.querySelector("#themeSelect"),
  noticeArea: document.querySelector("#noticeArea"),
  progressText: document.querySelector("#progressText"),
  scoreBadge: document.querySelector("#scoreBadge"),
  progressFill: document.querySelector("#progressFill"),
  startScreen: document.querySelector("#startScreen"),
  questionScreen: document.querySelector("#questionScreen"),
  resultScreen: document.querySelector("#resultScreen"),
  startTitle: document.querySelector("#startTitle"),
  startSummary: document.querySelector("#startSummary"),
  startBtn: document.querySelector("#startBtn"),
  resetBtnTop: document.querySelector("#resetBtnTop"),
  questionCounter: document.querySelector("#questionCounter"),
  questionText: document.querySelector("#questionText"),
  answersList: document.querySelector("#answersList"),
  feedbackBox: document.querySelector("#feedbackBox"),
  nextBtn: document.querySelector("#nextBtn"),
  resetBtnQuestion: document.querySelector("#resetBtnQuestion"),
  resultTitle: document.querySelector("#resultTitle"),
  resultScore: document.querySelector("#resultScore"),
  resultMessage: document.querySelector("#resultMessage"),
  replayBtn: document.querySelector("#replayBtn"),
  exportJsonBtn: document.querySelector("#exportJsonBtn"),
  confettiLayer: document.querySelector("#confettiLayer"),
  jsonEditor: document.querySelector("#jsonEditor"),
  saveStatus: document.querySelector("#saveStatus"),
  openRouterKey: document.querySelector("#openRouterKey"),
  openRouterModel: document.querySelector("#openRouterModel"),
  questionCount: document.querySelector("#questionCount"),
  generationModes: document.querySelectorAll('input[name="generationMode"]'),
  generateQuestionsBtn: document.querySelector("#generateQuestionsBtn"),
  aiStatus: document.querySelector("#aiStatus"),
  copyJsonBtn: document.querySelector("#copyJsonBtn"),
  loadJsonBtn: document.querySelector("#loadJsonBtn"),
  copyBase64Btn: document.querySelector("#copyBase64Btn"),
  copyShareUrlBtn: document.querySelector("#copyShareUrlBtn"),
  resetBtnEditor: document.querySelector("#resetBtnEditor")
};

let state = {
  quiz: clone(exampleQuiz),
  currentIndex: 0,
  started: false,
  questionOrder: [],
  answerOrders: {},
  notices: []
};

init();

function init() {
  const loaded = loadInitialQuiz();
  state.quiz = loaded.quiz;
  state.notices = loaded.notices;
  const storedTheme = safeLocalStorageGet(THEME_KEY);
  if (isTheme(storedTheme)) {
    state.quiz.settings.theme = storedTheme;
  }
  loadAiSettings();
  state.started = hasAnsweredQuestions(state.quiz) && !state.quiz.result.completed;
  ensureRunOrder(false);
  bindEvents();
  registerServiceWorker();
  render();
}

function bindEvents() {
  els.startBtn.addEventListener("click", startQuiz);
  els.nextBtn.addEventListener("click", goNext);
  els.replayBtn.addEventListener("click", replayQuiz);
  els.exportJsonBtn.addEventListener("click", copyJson);
  els.copyJsonBtn.addEventListener("click", copyJson);
  els.loadJsonBtn.addEventListener("click", loadFromEditor);
  els.copyBase64Btn.addEventListener("click", copyBase64);
  els.copyShareUrlBtn.addEventListener("click", copyShareUrl);
  els.generateQuestionsBtn.addEventListener("click", generateQuestions);
  els.openRouterKey.addEventListener("input", saveAiSettings);
  els.openRouterModel.addEventListener("input", saveAiSettings);
  els.questionCount.addEventListener("input", saveAiSettings);
  els.generationModes.forEach((input) => input.addEventListener("change", saveAiSettings));
  els.resetBtnTop.addEventListener("click", resetQuiz);
  els.resetBtnQuestion.addEventListener("click", resetQuiz);
  els.resetBtnEditor.addEventListener("click", resetQuiz);
  els.themeSelect.addEventListener("change", () => {
    state.quiz.settings.theme = isTheme(els.themeSelect.value) ? els.themeSelect.value : "system";
    safeLocalStorageSet(THEME_KEY, state.quiz.settings.theme);
    persistAndRender();
  });
}

function loadAiSettings() {
  els.openRouterKey.value = safeLocalStorageGet(OPENROUTER_KEY) || "";
  els.openRouterModel.value = safeLocalStorageGet(OPENROUTER_MODEL_KEY) || DEFAULT_OPENROUTER_MODEL;
  els.questionCount.value = safeLocalStorageGet(OPENROUTER_COUNT_KEY) || String(DEFAULT_GENERATION_COUNT);
  setGenerationMode(isGenerationMode(safeLocalStorageGet(OPENROUTER_MODE_KEY))
    ? safeLocalStorageGet(OPENROUTER_MODE_KEY)
    : "append");
}

function saveAiSettings() {
  safeLocalStorageSet(OPENROUTER_KEY, els.openRouterKey.value.trim());
  safeLocalStorageSet(OPENROUTER_MODEL_KEY, els.openRouterModel.value.trim() || DEFAULT_OPENROUTER_MODEL);
  safeLocalStorageSet(OPENROUTER_COUNT_KEY, String(getGenerationCount()));
  safeLocalStorageSet(OPENROUTER_MODE_KEY, getGenerationMode());
}

function loadInitialQuiz() {
  const data = new URLSearchParams(window.location.search).get("data");
  if (!data) {
    return {
      quiz: normalizeQuiz(exampleQuiz).quiz,
      notices: ["Kein data-Parameter gefunden. Es wurde das Beispielquiz geladen."]
    };
  }

  const decoded = decodeBase64Json(data);
  if (!decoded.ok) {
    return {
      quiz: normalizeQuiz(exampleQuiz).quiz,
      notices: [`Der data-Parameter konnte nicht gelesen werden: ${decoded.error}. Beispielquiz geladen.`]
    };
  }

  const normalized = normalizeQuiz(decoded.value);
  if (!normalized.ok) {
    return {
      quiz: normalizeQuiz(exampleQuiz).quiz,
      notices: [`Die JSON-Struktur ist nicht plausibel: ${normalized.errors.join(" ")} Beispielquiz geladen.`]
    };
  }

  return { quiz: normalized.quiz, notices: normalized.warnings };
}

function startQuiz() {
  if (!state.quiz.questions.length) {
    showNotice("Dieses Quiz enthält keine Fragen. Füge im Verwaltungsbereich Fragen hinzu und lade das JSON erneut.");
    return;
  }
  state.started = true;
  state.currentIndex = firstUnansweredIndex();
  ensureRunOrder(false);
  persistAndRender();
}

function replayQuiz() {
  resetQuiz({ keepNotice: "Neuer Durchlauf gestartet. Antworten und Mischreihenfolgen wurden zurückgesetzt." });
  startQuiz();
}

function resetQuiz(options = {}) {
  state.quiz.questions.forEach((question) => {
    question.userAnswerIds = [];
  });
  state.quiz.result = defaultResult();
  state.currentIndex = 0;
  state.started = false;
  state.questionOrder = [];
  state.answerOrders = {};
  if (options.keepNotice) {
    state.notices = [options.keepNotice];
  }
  ensureRunOrder(true);
  persistAndRender();
}

function goNext() {
  if (state.currentIndex < state.questionOrder.length - 1) {
    state.currentIndex += 1;
  } else {
    completeQuiz();
  }
  persistAndRender();
}

function completeQuiz() {
  updateResult();
  state.quiz.result.completed = true;
  state.quiz.result.completedAt = new Date().toISOString();
  state.started = false;
}

function answerQuestion(questionId, answerId) {
  const question = state.quiz.questions.find((item) => item.id === questionId);
  if (!question || question.userAnswerIds.length > 0) return;
  if (!question.answers.some((answer) => answer.id === answerId)) return;
  question.userAnswerIds = [answerId];
  updateResult();
  persistAndRender();
}

function updateResult() {
  const answered = state.quiz.questions.filter((question) => question.userAnswerIds.length > 0).length;
  const correct = state.quiz.questions.filter(isQuestionCorrect).length;
  state.quiz.result.answered = answered;
  state.quiz.result.correct = correct;
}

function isQuestionCorrect(question) {
  const selected = new Set(question.userAnswerIds);
  const correct = new Set(question.correctAnswerIds);
  return selected.size === correct.size && [...selected].every((id) => correct.has(id));
}

function firstUnansweredIndex() {
  const index = state.questionOrder.findIndex((questionId) => {
    const question = state.quiz.questions.find((item) => item.id === questionId);
    return question && question.userAnswerIds.length === 0;
  });
  return index >= 0 ? index : 0;
}

function ensureRunOrder(forceNew) {
  const questionIds = state.quiz.questions.map((question) => question.id);
  const validQuestionOrder = state.questionOrder.length === questionIds.length
    && state.questionOrder.every((id) => questionIds.includes(id));

  if (forceNew || !validQuestionOrder) {
    state.questionOrder = state.quiz.settings.shuffleQuestions ? shuffle(questionIds) : [...questionIds];
  }

  const nextAnswerOrders = {};
  for (const question of state.quiz.questions) {
    const answerIds = question.answers.map((answer) => answer.id);
    const existing = state.answerOrders[question.id];
    const valid = Array.isArray(existing)
      && existing.length === answerIds.length
      && existing.every((id) => answerIds.includes(id));
    nextAnswerOrders[question.id] = forceNew || !valid
      ? (state.quiz.settings.shuffleAnswers ? shuffle(answerIds) : [...answerIds])
      : existing;
  }
  state.answerOrders = nextAnswerOrders;
}

function render() {
  applyTheme();
  renderNotices();
  renderHeader();
  renderProgress();
  renderEditor();

  if (state.quiz.result.completed) {
    showScreen("result");
    renderResult();
  } else if (state.started) {
    showScreen("question");
    renderQuestion();
  } else {
    showScreen("start");
    renderStart();
  }
}

function renderHeader() {
  els.quizTitle.textContent = state.quiz.title || "Unbenanntes Quiz";
  els.quizDescription.textContent = state.quiz.description || "Keine Beschreibung";
  els.themeSelect.value = state.quiz.settings.theme;
}

function renderStart() {
  const total = state.quiz.questions.length;
  const answered = state.quiz.result.answered;
  els.startTitle.textContent = total ? "Quiz starten" : "Leeres Quiz";
  els.startSummary.textContent = total
    ? `${total} Frage${total === 1 ? "" : "n"} bereit. ${answered} davon sind aktuell beantwortet.`
    : "Dieses Quiz enthält noch keine Fragen. Bearbeite das JSON im Verwaltungsbereich und lade es erneut.";
  els.startBtn.disabled = total === 0;
}

function renderQuestion() {
  ensureRunOrder(false);
  const questionId = state.questionOrder[state.currentIndex];
  const question = state.quiz.questions.find((item) => item.id === questionId);

  if (!question) {
    showNotice("Die aktuelle Frage konnte nicht gefunden werden. Das Quiz wurde zurückgesetzt.");
    resetQuiz();
    return;
  }

  const total = state.questionOrder.length;
  const selectedId = question.userAnswerIds[0];
  const answered = Boolean(selectedId);
  els.questionCounter.textContent = `Frage ${state.currentIndex + 1} von ${total}`;
  els.questionText.textContent = question.question;
  els.answersList.innerHTML = "";

  const answerOrder = state.answerOrders[question.id] || question.answers.map((answer) => answer.id);
  const answersById = new Map(question.answers.map((answer) => [answer.id, answer]));
  answerOrder.forEach((answerId, index) => {
    const answer = answersById.get(answerId);
    if (!answer) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-btn";
    button.dataset.answerId = answer.id;
    button.disabled = answered;
    button.innerHTML = `<span class="answer-marker">${String.fromCharCode(65 + index)}</span><span></span>`;
    button.lastElementChild.textContent = answer.text;
    if (selectedId === answer.id) button.classList.add("selected");
    if (answered && question.correctAnswerIds.includes(answer.id)) button.classList.add("correct");
    if (answered && selectedId === answer.id && !question.correctAnswerIds.includes(answer.id)) button.classList.add("wrong");
    button.addEventListener("click", () => answerQuestion(question.id, answer.id));
    els.answersList.appendChild(button);
  });

  els.nextBtn.disabled = !answered;
  els.nextBtn.textContent = state.currentIndex === total - 1 ? "Ergebnis anzeigen" : "Nächste Frage";
  renderFeedback(question);
}

function renderFeedback(question) {
  if (!question.userAnswerIds.length) {
    els.feedbackBox.hidden = true;
    els.feedbackBox.textContent = "";
    els.feedbackBox.className = "feedback";
    return;
  }
  const correct = isQuestionCorrect(question);
  els.feedbackBox.hidden = false;
  els.feedbackBox.className = `feedback ${correct ? "correct" : "wrong"}`;
  const title = correct ? "Richtig." : "Nicht ganz.";
  els.feedbackBox.textContent = question.explanation ? `${title} ${question.explanation}` : title;
}

function renderResult() {
  const total = state.quiz.questions.length;
  const correct = state.quiz.result.correct;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  els.resultTitle.textContent = motivationalTitle(percent);
  els.resultScore.textContent = `${correct} / ${total}`;
  els.resultMessage.textContent = motivationalMessage(percent, total);
  launchConfetti(percent);
}

function renderProgress() {
  const total = state.quiz.questions.length;
  const answered = state.quiz.result.answered;
  const correct = state.quiz.result.correct;
  const percent = total ? Math.round((answered / total) * 100) : 0;
  els.progressText.textContent = `${answered} / ${total} beantwortet`;
  els.scoreBadge.textContent = `${correct} richtig`;
  els.progressFill.style.width = `${percent}%`;
}

function renderEditor() {
  if (document.activeElement !== els.jsonEditor) {
    els.jsonEditor.value = JSON.stringify(state.quiz, null, 2);
  }
}

function renderNotices() {
  els.noticeArea.innerHTML = "";
  state.notices.forEach((message) => {
    const div = document.createElement("div");
    div.className = "notice";
    div.textContent = message;
    els.noticeArea.appendChild(div);
  });
}

function showScreen(name) {
  els.startScreen.classList.toggle("active", name === "start");
  els.questionScreen.classList.toggle("active", name === "question");
  els.resultScreen.classList.toggle("active", name === "result");
}

function applyTheme() {
  const theme = isTheme(state.quiz.settings.theme) ? state.quiz.settings.theme : "system";
  if (theme === "system") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.dataset.theme = theme;
  }
}

function persistAndRender() {
  updateResult();
  safeLocalStorageSet(STORAGE_KEY, JSON.stringify(state.quiz));
  safeLocalStorageSet(THEME_KEY, state.quiz.settings.theme);
  els.saveStatus.textContent = "Gespeichert";
  render();
}

function loadFromEditor() {
  const parsed = safeParseJson(els.jsonEditor.value);
  if (!parsed.ok) {
    showNotice(`JSON konnte nicht geladen werden: ${parsed.error}`);
    renderNotices();
    return;
  }
  const normalized = normalizeQuiz(parsed.value);
  if (!normalized.ok) {
    showNotice(`JSON-Struktur ist nicht plausibel: ${normalized.errors.join(" ")}`);
    renderNotices();
    return;
  }
  state.quiz = normalized.quiz;
  state.notices = normalized.warnings.length ? normalized.warnings : ["JSON aus dem Verwaltungsbereich geladen."];
  state.currentIndex = 0;
  state.started = false;
  state.questionOrder = [];
  state.answerOrders = {};
  ensureRunOrder(true);
  persistAndRender();
}

async function copyJson() {
  await copyText(JSON.stringify(state.quiz, null, 2), "JSON wurde kopiert.");
}

async function copyBase64() {
  await copyText(encodeBase64Json(state.quiz), "Base64 wurde kopiert.");
}

async function copyShareUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set("data", encodeBase64Json(state.quiz));
  await copyText(url.toString(), "Share-URL wurde kopiert.");
}

async function generateQuestions() {
  const apiKey = els.openRouterKey.value.trim();
  const model = els.openRouterModel.value.trim() || DEFAULT_OPENROUTER_MODEL;
  const count = getGenerationCount();
  const mode = getGenerationMode();

  saveAiSettings();
  if (!apiKey) {
    setAiStatus("Bitte zuerst einen OpenRouter API-Key eintragen.", "error");
    return;
  }

  setGenerating(true);
  setAiStatus(`${count} neue Frage${count === 1 ? "" : "n"} werden erzeugt...`);

  try {
    const generated = await requestGeneratedQuestions({ apiKey, model, count });
    const normalized = normalizeGeneratedQuestions(generated.questions);
    if (!normalized.ok) {
      setAiStatus(normalized.error, "error");
      return;
    }

    if (mode === "replace") {
      state.quiz.questions = normalized.questions;
    } else {
      state.quiz.questions.push(...normalized.questions);
    }
    state.quiz.result.completed = false;
    state.quiz.result.completedAt = null;
    state.quiz.result.answered = 0;
    state.quiz.result.correct = 0;
    state.started = false;
    state.currentIndex = 0;
    state.questionOrder = [];
    state.answerOrders = {};
    ensureRunOrder(true);
    updateResult();
    const verb = mode === "replace" ? "übernommen" : "angehängt";
    state.notices = [`${normalized.questions.length} neue Frage${normalized.questions.length === 1 ? "" : "n"} wurden ${verb}.`];
    setAiStatus(`${normalized.questions.length} neue Frage${normalized.questions.length === 1 ? "" : "n"} ${verb}.`, "success");
    persistAndRender();
  } catch (error) {
    setAiStatus(error.message || "Fragen konnten nicht erzeugt werden.", "error");
  } finally {
    setGenerating(false);
  }
}

async function requestGeneratedQuestions({ apiKey, model, count }) {
  const response = await fetch(openRouterIntegration.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
      "HTTP-Referer": window.location.origin,
      "X-Title": "Quiz Show"
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: "Du erzeugst ausschließlich valides JSON für eine Quiz-App. Keine Markdown-Zaunblöcke, keine Erklärtexte."
        },
        {
          role: "user",
          content: buildGenerationPrompt(count)
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "generated_quiz_questions",
          strict: true,
          schema: generatedQuestionsSchema()
        }
      }
    })
  });

  const payload = await readApiResponse(response);
  if (!response.ok) {
    throw new Error(apiErrorMessage(payload, response.status));
  }

  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("OpenRouter hat keine JSON-Antwort geliefert.");
  }

  const parsed = safeParseJson(stripJsonFence(content));
  if (!parsed.ok) {
    throw new Error(`KI-Antwort ist kein gültiges JSON: ${parsed.error}`);
  }
  return parsed.value;
}

function buildGenerationPrompt(count) {
  const context = {
    title: state.quiz.title,
    description: state.quiz.description,
    existingQuestions: state.quiz.questions.map((question) => ({
      id: question.id,
      question: question.question,
      answers: question.answers.map((answer) => answer.text),
      correctAnswerIds: question.correctAnswerIds,
      explanation: question.explanation
    }))
  };

  return [
    `Erzeuge ${count} neue single-choice Quizfragen im gleichen Stil und Schwierigkeitsgrad.`,
    "Die neuen Fragen dürfen keine vorhandenen Fragen doppeln.",
    "Jede Frage braucht eine stabile eindeutige id, mindestens drei Antworten mit stabilen ids, genau eine correctAnswerIds-ID, eine kurze explanation und userAnswerIds als leeres Array.",
    "Antworte exakt als JSON-Objekt mit dem Feld questions.",
    `Aktuelles Quiz als Kontext: ${JSON.stringify(context)}`
  ].join("\n");
}

function generatedQuestionsSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["questions"],
    properties: {
      questions: {
        type: "array",
        minItems: 1,
        maxItems: MAX_GENERATION_COUNT,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "type", "question", "answers", "correctAnswerIds", "explanation", "userAnswerIds"],
          properties: {
            id: { type: "string" },
            type: { type: "string", enum: ["single-choice"] },
            question: { type: "string" },
            answers: {
              type: "array",
              minItems: 2,
              maxItems: 8,
              items: {
                type: "object",
                additionalProperties: false,
                required: ["id", "text"],
                properties: {
                  id: { type: "string" },
                  text: { type: "string" }
                }
              }
            },
            correctAnswerIds: {
              type: "array",
              minItems: 1,
              maxItems: 1,
              items: { type: "string" }
            },
            explanation: { type: "string" },
            userAnswerIds: {
              type: "array",
              maxItems: 0,
              items: { type: "string" }
            }
          }
        }
      }
    }
  };
}

function normalizeGeneratedQuestions(questions) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return { ok: false, error: "Die KI-Antwort enthält keine Fragen.", questions: [] };
  }

  const warnings = [];
  const knownQuestionIds = new Set(state.quiz.questions.map((question) => question.id));
  const normalizedQuestions = questions
    .map((question, index) => normalizeQuestion(question, state.quiz.questions.length + index, knownQuestionIds, warnings))
    .filter(Boolean);

  const usableQuestions = normalizedQuestions.filter((question) => {
    return question.answers.length >= 2 && question.correctAnswerIds.length === 1;
  });

  if (!usableQuestions.length) {
    return { ok: false, error: "Die KI-Antwort enthielt keine plausiblen Fragen.", questions: [] };
  }

  return { ok: true, questions: usableQuestions, warnings };
}

async function readApiResponse(response) {
  const text = await response.text();
  if (!text) return null;
  const parsed = safeParseJson(text);
  return parsed.ok ? parsed.value : { error: { message: text } };
}

function apiErrorMessage(payload, status) {
  const message = payload?.error?.message || payload?.message;
  return message ? `OpenRouter Fehler ${status}: ${message}` : `OpenRouter Fehler ${status}.`;
}

function stripJsonFence(text) {
  return text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
}

function getGenerationCount() {
  const value = Number.parseInt(els.questionCount.value, 10);
  if (!Number.isFinite(value)) return DEFAULT_GENERATION_COUNT;
  return Math.min(MAX_GENERATION_COUNT, Math.max(1, value));
}

function getGenerationMode() {
  const selected = [...els.generationModes].find((input) => input.checked);
  return selected && isGenerationMode(selected.value) ? selected.value : "append";
}

function setGenerationMode(value) {
  const mode = isGenerationMode(value) ? value : "append";
  els.generationModes.forEach((input) => {
    input.checked = input.value === mode;
  });
}

function isGenerationMode(value) {
  return value === "append" || value === "replace";
}

function setGenerating(isGenerating) {
  els.generateQuestionsBtn.disabled = isGenerating;
  els.generateQuestionsBtn.textContent = isGenerating ? "Erzeuge Fragen..." : "Neue Fragen erzeugen";
}

function setAiStatus(message, type = "") {
  els.aiStatus.textContent = message;
  els.aiStatus.className = `ai-status${type ? ` ${type}` : ""}`;
}

async function copyText(text, successMessage) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    showNotice(successMessage);
  } catch (error) {
    showNotice(`Kopieren fehlgeschlagen: ${error.message || "Unbekannter Fehler"}`);
  }
  renderNotices();
}

function showNotice(message) {
  state.notices = [message];
}

function normalizeQuiz(input) {
  const errors = [];
  const warnings = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, errors: ["Die Wurzel muss ein Objekt sein."], warnings: [], quiz: null };
  }

  const quiz = {
    title: stringOr(input.title, "Unbenanntes Quiz"),
    description: stringOr(input.description, ""),
    settings: normalizeSettings(input.settings),
    questions: [],
    result: defaultResult(input.result)
  };

  if (!Array.isArray(input.questions)) {
    errors.push("questions muss ein Array sein.");
  } else {
    const questionIds = new Set();
    input.questions.forEach((rawQuestion, index) => {
      const question = normalizeQuestion(rawQuestion, index, questionIds, warnings);
      if (question) quiz.questions.push(question);
    });
  }

  updateNormalizedResult(quiz);
  return { ok: errors.length === 0, errors, warnings, quiz };
}

function normalizeQuestion(rawQuestion, index, questionIds, warnings) {
  if (!rawQuestion || typeof rawQuestion !== "object" || Array.isArray(rawQuestion)) {
    warnings.push(`Frage ${index + 1} wurde ignoriert, weil sie kein Objekt ist.`);
    return null;
  }

  let id = stringOr(rawQuestion.id, `q${index + 1}`);
  if (questionIds.has(id)) {
    id = `${id}-${index + 1}`;
    warnings.push(`Doppelte Frage-ID wurde zu ${id} normalisiert.`);
  }
  questionIds.add(id);

  const answers = Array.isArray(rawQuestion.answers)
    ? normalizeAnswers(rawQuestion.answers, warnings, id)
    : [];
  if (!answers.length) {
    warnings.push(`Frage ${id} hat keine plausiblen Antworten.`);
  }

  const answerIds = new Set(answers.map((answer) => answer.id));
  const correctAnswerIds = Array.isArray(rawQuestion.correctAnswerIds)
    ? rawQuestion.correctAnswerIds.map(String).filter((answerId) => answerIds.has(answerId))
    : [];
  if (!correctAnswerIds.length && answers[0]) {
    correctAnswerIds.push(answers[0].id);
        warnings.push(`Frage ${id} hatte keine gültige Lösung. Die erste Antwort wurde als Fallback gesetzt.`);
  }

  const userAnswerIds = Array.isArray(rawQuestion.userAnswerIds)
    ? rawQuestion.userAnswerIds.map(String).filter((answerId) => answerIds.has(answerId)).slice(0, 1)
    : [];

  return {
    id,
    type: "single-choice",
    question: stringOr(rawQuestion.question, `Frage ${index + 1}`),
    answers,
    correctAnswerIds: correctAnswerIds.slice(0, 1),
    explanation: stringOr(rawQuestion.explanation, ""),
    userAnswerIds
  };
}

function normalizeAnswers(rawAnswers, warnings, questionId) {
  const ids = new Set();
  return rawAnswers
    .map((rawAnswer, index) => {
      if (!rawAnswer || typeof rawAnswer !== "object" || Array.isArray(rawAnswer)) {
        warnings.push(`Antwort ${index + 1} in Frage ${questionId} wurde ignoriert.`);
        return null;
      }
      let id = stringOr(rawAnswer.id, `a${index + 1}`);
      if (ids.has(id)) {
        id = `${id}-${index + 1}`;
        warnings.push(`Doppelte Antwort-ID in Frage ${questionId} wurde zu ${id} normalisiert.`);
      }
      ids.add(id);
      return {
        id,
        text: stringOr(rawAnswer.text, `Antwort ${index + 1}`)
      };
    })
    .filter(Boolean);
}

function normalizeSettings(settings) {
  const raw = settings && typeof settings === "object" && !Array.isArray(settings) ? settings : {};
  return {
    shuffleAnswers: Boolean(raw.shuffleAnswers),
    shuffleQuestions: Boolean(raw.shuffleQuestions),
    theme: isTheme(raw.theme) ? raw.theme : "system"
  };
}

function defaultResult(result = {}) {
  const raw = result && typeof result === "object" && !Array.isArray(result) ? result : {};
  return {
    answered: Number.isFinite(raw.answered) ? Math.max(0, Math.floor(raw.answered)) : 0,
    correct: Number.isFinite(raw.correct) ? Math.max(0, Math.floor(raw.correct)) : 0,
    completed: Boolean(raw.completed),
    completedAt: typeof raw.completedAt === "string" ? raw.completedAt : null
  };
}

function updateNormalizedResult(quiz) {
  const answered = quiz.questions.filter((question) => question.userAnswerIds.length > 0).length;
  const correct = quiz.questions.filter(isQuestionCorrect).length;
  quiz.result.answered = answered;
  quiz.result.correct = correct;
  if (!quiz.result.completed) quiz.result.completedAt = null;
}

function hasAnsweredQuestions(quiz) {
  return quiz.questions.some((question) => question.userAnswerIds.length > 0);
}

function decodeBase64Json(value) {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const text = new TextDecoder().decode(bytes);
    return safeParseJson(text);
  } catch (error) {
    return { ok: false, error: error.message || "ungültiges Base64" };
  }
}

function encodeBase64Json(value) {
  const text = JSON.stringify(value);
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function safeParseJson(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: error.message || "ungültiges JSON" };
  }
}

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function stringOr(value, fallback) {
  return typeof value === "string" ? value : fallback;
}

function isTheme(value) {
  return value === "system" || value === "light" || value === "dark";
}

function motivationalTitle(percent) {
  if (percent === 100) return "Perfekte Runde";
  if (percent >= 75) return "Starkes Ergebnis";
  if (percent >= 50) return "Gut gespielt";
  return "Weiter üben";
}

function motivationalMessage(percent, total) {
  if (!total) return "Im Quiz waren keine Fragen enthalten.";
  if (percent === 100) return "Alles richtig. Das JSON enthält dein abgeschlossenes Ergebnis.";
  if (percent >= 75) return "Sehr solide. Ein kurzer Blick auf die Erklärungen lohnt sich trotzdem.";
  if (percent >= 50) return "Die Basis sitzt. Wiederhole die Fragen und versuche es direkt noch einmal.";
  return "Nutze die Erklärungen und starte danach eine neue Runde.";
}

let confettiToken = 0;
function launchConfetti(percent) {
  const token = ++confettiToken;
  els.confettiLayer.innerHTML = "";
  if (percent < 50) return;

  const colors = ["#2557d6", "#138a51", "#f3b33d", "#c43d3d", "#7da2ff"];
  for (let index = 0; index < 34; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 350}ms`;
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    els.confettiLayer.appendChild(piece);
  }

  window.setTimeout(() => {
    if (token === confettiToken) els.confettiLayer.innerHTML = "";
  }, 1800);
}

function safeLocalStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    els.saveStatus.textContent = "Nicht gespeichert";
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      // PWA support is optional; the quiz must keep working without it.
    });
  });
}
