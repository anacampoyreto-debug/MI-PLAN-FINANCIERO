const STORAGE_KEY = "mi-plan-financiero-vfinal";

const DEFAULT_CATEGORIES = [
  "Comida",
  "Supermercado",
  "Transporte",
  "Ocio",
  "Salud",
  "Ropa",
  "Formación",
  "Hijo",
  "Trabajo",
  "Deporte",
  "Caprichos",
  "Otros"
];

let deferredPrompt = null;
let editingFixedId = null;
let editingVariableId = null;

let state = {
  month: getCurrentMonthValue(),
  monthlyIncome: 0,
  savingsGoal: 0,
  fixedExpenses: [],
  variableExpenses: [],
  monthlyArchive: [],
  categoryBudgets: {},
  savingsTargets: []
};

const els = {
  month: document.getElementById("month"),
  monthlyIncome: document.getElementById("monthlyIncome"),
  savingsGoal: document.getElementById("savingsGoal"),

  mainAlert: document.getElementById("mainAlert"),

  variableBudget: document.getElementById("variableBudget"),
  totalVariableSpent: document.getElementById("totalVariableSpent"),
  remainingVariable: document.getElementById("remainingVariable"),
  dailyRecommended: document.getElementById("dailyRecommended"),
  expectedSpentText: document.getElementById("expectedSpentText"),
  daysRemainingText: document.getElementById("daysRemainingText"),
  newDailyRecommendedText: document.getElementById("newDailyRecommendedText"),

  todayRemaining: document.getElementById("todayRemaining"),
  trafficLightText: document.getElementById("trafficLightText"),
  installAppBtn: document.getElementById("installAppBtn"),

  weeklyReminderBox: document.getElementById("weeklyReminderBox"),
  midMonthReminderBox: document.getElementById("midMonthReminderBox"),

  projectedMonthSpend: document.getElementById("projectedMonthSpend"),
  projectedMonthResult: document.getElementById("projectedMonthResult"),
  projectedMonthNote: document.getElementById("projectedMonthNote"),
  moneyLeaksBox: document.getElementById("moneyLeaksBox"),

  monthlyChart: document.getElementById("monthlyChart"),
  forecast1Month: document.getElementById("forecast1Month"),
  forecast3Months: document.getElementById("forecast3Months"),
  forecastTrend: document.getElementById("forecastTrend"),
  forecastAdvice: document.getElementById("forecastAdvice"),
  habitInsightsBox: document.getElementById("habitInsightsBox"),

  totalFixed: document.getElementById("totalFixed"),
  differenceVsExpected: document.getElementById("differenceVsExpected"),
  projectedDaysLeft: document.getElementById("projectedDaysLeft"),
  realDailyAverage: document.getElementById("realDailyAverage"),

  goalAmount: document.getElementById("goalAmount"),
  currentTheoreticalSaving: document.getElementById("currentTheoreticalSaving"),
  savingsProgressBar: document.getElementById("savingsProgressBar"),
  savingsProgressText: document.getElementById("savingsProgressText"),

  fixedExpenseForm: document.getElementById("fixedExpenseForm"),
  fixedName: document.getElementById("fixedName"),
  fixedAmount: document.getElementById("fixedAmount"),
  fixedSubmitBtn: document.getElementById("fixedSubmitBtn"),
  fixedClearBtn: document.getElementById("fixedClearBtn"),
  fixedExpensesList: document.getElementById("fixedExpensesList"),

  categoryBudgetForm: document.getElementById("categoryBudgetForm"),
  budgetCategory: document.getElementById("budgetCategory"),
  budgetAmount: document.getElementById("budgetAmount"),
  categoryBudgetSubmitBtn: document.getElementById("categoryBudgetSubmitBtn"),
  categoryBudgetClearBtn: document.getElementById("categoryBudgetClearBtn"),
  categoryBudgetList: document.getElementById("categoryBudgetList"),

  variableExpenseForm: document.getElementById("variableExpenseForm"),
  expenseConcept: document.getElementById("expenseConcept"),
  expenseAmount: document.getElementById("expenseAmount"),
  expenseCategory: document.getElementById("expenseCategory"),
  expenseDate: document.getElementById("expenseDate"),
  expenseType: document.getElementById("expenseType"),
  expenseNeedLevel: document.getElementById("expenseNeedLevel"),
  expenseNotes: document.getElementById("expenseNotes"),
  variableSubmitBtn: document.getElementById("variableSubmitBtn"),
  variableClearBtn: document.getElementById("variableClearBtn"),
  variableExpensesList: document.getElementById("variableExpensesList"),

  targetName: document.getElementById("targetName"),
  targetAmount: document.getElementById("targetAmount"),
  targetSaved: document.getElementById("targetSaved"),
  targetDeadline: document.getElementById("targetDeadline"),
  targetAutoAssign: document.getElementById("targetAutoAssign"),
  targetPercentage: document.getElementById("targetPercentage"),
  savingsTargetForm: document.getElementById("savingsTargetForm"),
  savingsTargetSubmitBtn: document.getElementById("savingsTargetSubmitBtn"),
  savingsTargetClearBtn: document.getElementById("savingsTargetClearBtn"),
  savingsTargetsList: document.getElementById("savingsTargetsList"),
  savingsTargetDistributionInfo: document.getElementById("savingsTargetDistributionInfo"),

  necessarySpend: document.getElementById("necessarySpend"),
  impulsiveSpend: document.getElementById("impulsiveSpend"),
  necessaryPercent: document.getElementById("necessaryPercent"),
  impulsivePercent: document.getElementById("impulsivePercent"),
  spendTypeConclusion: document.getElementById("spendTypeConclusion"),

  monthlyClosingIncome: document.getElementById("monthlyClosingIncome"),
  monthlyClosingSpent: document.getElementById("monthlyClosingSpent"),
  monthlyClosingSaved: document.getElementById("monthlyClosingSaved"),
  monthlyClosingStatus: document.getElementById("monthlyClosingStatus"),
  monthlyClosingSummary: document.getElementById("monthlyClosingSummary"),
  monthlyTopCategory: document.getElementById("monthlyTopCategory"),
  monthlyClosingAdvice: document.getElementById("monthlyClosingAdvice"),

  closeMonthBtn: document.getElementById("closeMonthBtn"),
  downloadHistoryBtn: document.getElementById("downloadHistoryBtn"),
  monthlyArchiveList: document.getElementById("monthlyArchiveList"),
  archiveEvolutionChart: document.getElementById("archiveEvolutionChart"),

  categorySummary: document.getElementById("categorySummary"),
  dailyBars: document.getElementById("dailyBars"),
  dailyGoalPill: document.getElementById("dailyGoalPill"),
  dailyRealPill: document.getElementById("dailyRealPill"),

  exportCsvBtn: document.getElementById("exportCsvBtn"),
  exportJsonBtn: document.getElementById("exportJsonBtn"),
  importJsonBtn: document.getElementById("importJsonBtn"),
  importJsonFile: document.getElementById("importJsonFile"),

  resetAllBtn: document.getElementById("resetAllBtn")
};

init();

function init() {
  loadData();
  fillCategories();
  fillTopFields();
  bindEvents();
  registerServiceWorker();
  setupInstallPrompt();
  renderAll();
}

function bindEvents() {
  els.month?.addEventListener("change", () => {
    state.month = els.month.value || getCurrentMonthValue();
    saveData();
    renderAll();
  });

  els.monthlyIncome?.addEventListener("input", () => {
    state.monthlyIncome = Number(els.monthlyIncome.value || 0);
    saveData();
    renderAll();
  });

  els.savingsGoal?.addEventListener("input", () => {
    state.savingsGoal = Number(els.savingsGoal.value || 0);
    saveData();
    renderAll();
  });

  els.fixedExpenseForm?.addEventListener("submit", submitFixedExpense);
  els.variableExpenseForm?.addEventListener("submit", submitVariableExpense);
  els.categoryBudgetForm?.addEventListener("submit", submitCategoryBudget);
  els.savingsTargetForm?.addEventListener("submit", submitSavingsTarget);

  els.fixedClearBtn?.addEventListener("click", resetFixedForm);
  els.variableClearBtn?.addEventListener("click", resetVariableForm);
  els.categoryBudgetClearBtn?.addEventListener("click", resetCategoryBudgetForm);
  els.savingsTargetClearBtn?.addEventListener("click", resetSavingsTargetForm);

  els.resetAllBtn?.addEventListener("click", resetAllData);
  els.installAppBtn?.addEventListener("click", installApp);
  els.closeMonthBtn?.addEventListener("click", closeCurrentMonth);
  els.downloadHistoryBtn?.addEventListener("click", downloadMonthlyArchive);

  els.exportCsvBtn?.addEventListener("click", exportCsv);
  els.exportJsonBtn?.addEventListener("click", exportJsonBackup);
  els.importJsonBtn?.addEventListener("click", () => els.importJsonFile?.click());
  els.importJsonFile?.addEventListener("change", importJsonBackup);
}

function fillTopFields() {
  if (els.month) els.month.value = state.month;
  if (els.monthlyIncome) els.monthlyIncome.value = state.monthlyIncome;
  if (els.savingsGoal) els.savingsGoal.value = state.savingsGoal;
  if (els.expenseDate) els.expenseDate.value = todayISO();
}

function fillCategories() {
  if (els.expenseCategory) {
    els.expenseCategory.innerHTML = "";
    DEFAULT_CATEGORIES.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      els.expenseCategory.appendChild(option);
    });
  }

  if (els.budgetCategory) {
    els.budgetCategory.innerHTML = "";
    DEFAULT_CATEGORIES.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      els.budgetCategory.appendChild(option);
    });
  }
}

function renderAll() {
  const summary = calculateSummary();

  renderAlert(summary);
  renderStats(summary);
  renderTodayRemaining(summary);
  renderTrafficLight(summary);
  renderWeeklyReminders(summary);
  renderMidMonthReminders(summary);
  renderProjection(summary);
  renderMoneyLeaks(summary);
  renderMonthlyChart(summary);
  renderThreeMonthForecast(summary);
  renderHabitInsights(summary);
  renderSavings(summary);
  renderSpendType(summary);
  renderMonthlyClosing(summary);
  renderMonthlyArchive();
  renderArchiveEvolutionChart();
  renderCategoryBudgets(summary);
  renderSavingsGoals();
  renderFixedExpenses();
  renderVariableExpenses(summary);
  renderCategories(summary);
  renderDailyBars(summary);
}

function calculateSummary() {
  const totalDays = daysInMonth(state.month);
  const filteredVariableExpenses = state.variableExpenses.filter((item) =>
    (item.date || "").startsWith(state.month)
  );

  const today = getTodayForMonth(state.month, totalDays);

  const totalFixed = state.fixedExpenses.reduce(
    (acc, item) => acc + Number(item.amount || 0),
    0
  );

  const variableBudget = Math.max(
    Number(state.monthlyIncome || 0) - totalFixed - Number(state.savingsGoal || 0),
    0
  );

  const totalVariableSpent = filteredVariableExpenses.reduce(
    (acc, item) => acc + Number(item.amount || 0),
    0
  );

  const remainingVariable = Math.max(variableBudget - totalVariableSpent, 0);
  const dailyRecommended = totalDays ? variableBudget / totalDays : 0;
  const expectedSpentByToday = dailyRecommended * today;
  const differenceVsExpected = totalVariableSpent - expectedSpentByToday;
  const daysRemaining = Math.max(totalDays - today, 0);
  const newDailyRecommended = daysRemaining > 0 ? remainingVariable / daysRemaining : 0;

  const dailySpendMap = {};
  filteredVariableExpenses.forEach((item) => {
    const day = getDayFromISO(item.date);
    dailySpendMap[day] = (dailySpendMap[day] || 0) + Number(item.amount || 0);
  });

  const spentToday = dailySpendMap[today] || 0;
  const todayRemaining = Math.max(dailyRecommended - spentToday, 0);

  const dailyAmounts = Object.values(dailySpendMap);
  const realDailyAverage = dailyAmounts.length
    ? dailyAmounts.reduce((a, b) => a + b, 0) / dailyAmounts.length
    : 0;

  const projectedDaysLeft = realDailyAverage > 0 ? remainingVariable / realDailyAverage : Infinity;

  const byCategoryMap = {};
  filteredVariableExpenses.forEach((item) => {
    byCategoryMap[item.category] = (byCategoryMap[item.category] || 0) + Number(item.amount || 0);
  });

  const byCategory = Object.entries(byCategoryMap)
    .map(([name, value]) => ({
      name,
      value,
      percentage: totalVariableSpent > 0 ? (value / totalVariableSpent) * 100 : 0
    }))
    .sort((a, b) => b.value - a.value);

  const theoreticalSaved = Math.max(
    Number(state.monthlyIncome || 0) - totalFixed - totalVariableSpent,
    0
  );

  const savingsProgress = Number(state.savingsGoal || 0) > 0
    ? Math.min((theoreticalSaved / Number(state.savingsGoal)) * 100, 100)
    : 0;

  let alertLevel = "success";
  let alertTitle = "Vas bien";
  let alertText = "Tu ritmo de gasto está dentro de lo previsto.";

  if (totalVariableSpent > variableBudget) {
    alertLevel = "danger";
    alertTitle = "¡TE HAS PASADO!";
    alertText = `Has superado tu presupuesto variable del mes por ${currency(totalVariableSpent - variableBudget)}.`;
  } else if (differenceVsExpected > 0) {
    alertLevel = "warning";
    alertTitle = "Atención";
    alertText = `Llevas ${currency(differenceVsExpected)} más de lo previsto para este momento del mes.`;
  }

  const projectedMonthSpend =
    realDailyAverage > 0 ? realDailyAverage * totalDays : totalVariableSpent;

  const projectedDifference = variableBudget - projectedMonthSpend;

  let projectedStatus = "neutral";
  let projectedText = "Sin datos suficientes";
  let projectedNote = "Aún no hay suficientes datos para calcular una previsión fiable.";

  if (filteredVariableExpenses.length > 0) {
    if (projectedDifference >= 0) {
      projectedStatus = "positive";
      projectedText = `Te sobrarían aproximadamente ${currency(projectedDifference)}`;
      projectedNote = "Si mantienes este ritmo, terminarías el mes dentro del presupuesto.";
    } else {
      projectedStatus = "danger";
      projectedText = `Te pasarías aproximadamente ${currency(Math.abs(projectedDifference))}`;
      projectedNote = "Si mantienes este ritmo, terminarías el mes por encima de tu presupuesto variable.";
    }
  }

  const leakCategories = byCategory.filter(
    (item) =>
      item.percentage >= 20 ||
      ["Ocio", "Caprichos", "Ropa", "Supermercado"].includes(item.name)
  );

  const detectedLeaks = leakCategories
    .map((item) => {
      let message = "";

      if (item.name === "Caprichos" && item.percentage >= 10) {
        message = `La categoría ${item.name} representa el ${item.percentage.toFixed(0)}% de tu gasto variable. Puede ser una fuga clara si no estaba prevista.`;
      } else if (item.name === "Ocio" && item.percentage >= 15) {
        message = `Estás dedicando bastante dinero a ${item.name}. Conviene revisarlo para que no erosione tu margen mensual.`;
      } else if (item.name === "Ropa" && item.percentage >= 10) {
        message = `El gasto en ${item.name} empieza a tener peso. Merece la pena vigilar si responde a una necesidad o a impulso.`;
      } else if (item.name === "Supermercado" && item.percentage >= 25) {
        message = `El supermercado se está llevando una parte muy alta del presupuesto. Puede que necesites ajustar compra, marcas o frecuencia.`;
      } else if (item.percentage >= 20) {
        message = `${item.name} está absorbiendo el ${item.percentage.toFixed(0)}% del gasto variable. Es una categoría a observar de cerca.`;
      }

      return { ...item, message };
    })
    .filter((item) => item.message);

  const necessarySpend = filteredVariableExpenses
    .filter((item) => item.expenseType === "necesario")
    .reduce((acc, item) => acc + Number(item.amount || 0), 0);

  const impulsiveSpend = filteredVariableExpenses
    .filter((item) => item.expenseType === "impulsivo")
    .reduce((acc, item) => acc + Number(item.amount || 0), 0);

  const necessaryPercent = totalVariableSpent > 0
    ? (necessarySpend / totalVariableSpent) * 100
    : 0;

  const impulsivePercent = totalVariableSpent > 0
    ? (impulsiveSpend / totalVariableSpent) * 100
    : 0;

  let spendTypeConclusion =
    "Aquí verás si tu gasto del mes está siendo más consciente o más impulsivo.";

  if (totalVariableSpent > 0) {
    if (impulsivePercent >= 35) {
      spendTypeConclusion =
        "Tu gasto impulsivo tiene bastante peso este mes. Conviene revisar decisiones rápidas o compras emocionales.";
    } else if (necessaryPercent >= 70) {
      spendTypeConclusion =
        "La mayor parte del gasto parece responder a necesidades reales. Tu patrón está siendo bastante consciente.";
    } else {
      spendTypeConclusion =
        "Tu gasto está bastante mezclado entre necesidad e impulso. Merece la pena observar en qué momentos compras sin plan.";
    }
  }

  const monthlyNetEstimate = Number(state.monthlyIncome || 0) - totalFixed - projectedMonthSpend;
  const forecast1Month = monthlyNetEstimate;
  const forecast3Months = monthlyNetEstimate * 3;

  let forecastTrend = "Sin datos";
  let forecastAdvice = "Sigue registrando gastos para afinar la previsión.";

  if (filteredVariableExpenses.length > 0) {
    if (monthlyNetEstimate > 0) {
      forecastTrend = "Positiva";
      forecastAdvice = "Si mantienes este ritmo, tu saldo tendería a crecer en los próximos meses.";
    } else if (monthlyNetEstimate < 0) {
      forecastTrend = "Negativa";
      forecastAdvice = "Tu ritmo actual compromete el equilibrio de los próximos meses. Necesitas ajustar gasto o elevar ingresos.";
    } else {
      forecastTrend = "Plana";
      forecastAdvice = "Estás muy justa. Cualquier exceso podría descompensar el mes.";
    }
  }

  const habitInsights = [];
  const impulsiveTransactions = filteredVariableExpenses.filter((item) => item.expenseType === "impulsivo");
  const lowNeedTransactions = filteredVariableExpenses.filter((item) => item.needLevel === "baja");
  const weekendTransactions = filteredVariableExpenses.filter((item) => {
    const date = new Date(item.date);
    const day = date.getDay();
    return day === 0 || day === 6;
  });
  const eveningTransactions = filteredVariableExpenses.filter((item) => {
    const text = (item.notes || "").toLowerCase();
    return text.includes("noche") || text.includes("tarde");
  });

  if (ratio(impulsiveTransactions.length, filteredVariableExpenses.length) >= 0.3) {
    habitInsights.push({
      title: "Peso alto de compras impulsivas",
      text: "Una parte importante de tus movimientos está marcada como impulsiva. Conviene revisar qué desencadena esas decisiones."
    });
  }

  if (ratio(lowNeedTransactions.length, filteredVariableExpenses.length) >= 0.25) {
    habitInsights.push({
      title: "Bastantes gastos de baja necesidad",
      text: "Estás registrando varios gastos con necesidad baja. Puede haber margen claro de ajuste sin tocar lo esencial."
    });
  }

  if (ratio(weekendTransactions.length, filteredVariableExpenses.length) >= 0.35) {
    habitInsights.push({
      title: "Mayor gasto en fines de semana",
      text: "Tus gastos parecen concentrarse bastante en sábado y domingo. Ahí puede haber una pauta concreta que vigilar."
    });
  }

  const ocioCaprichos = filteredVariableExpenses.filter(
    (item) => item.category === "Ocio" || item.category === "Caprichos"
  );

  if (ratio(ocioCaprichos.length, filteredVariableExpenses.length) >= 0.25) {
    habitInsights.push({
      title: "Frecuencia alta en ocio o caprichos",
      text: "Hay bastantes movimientos en ocio o caprichos. No significa que estén mal, pero sí que pueden erosionar tu margen sin que se note."
    });
  }

  if (eveningTransactions.length >= 3) {
    habitInsights.push({
      title: "Posible patrón de gasto por la tarde o noche",
      text: "Has dejado señales de gasto asociadas a tarde o noche. A veces el cansancio y la desconexión aumentan las compras menos conscientes."
    });
  }

  if (habitInsights.length === 0 && filteredVariableExpenses.length > 0) {
    habitInsights.push({
      title: "Patrón bastante estable",
      text: "No se detectan hábitos de riesgo claros con los datos actuales. Tu comportamiento parece relativamente controlado."
    });
  }

  const categoryBudgetStatus = byCategory.map((item) => {
    const budget = Number(state.categoryBudgets?.[item.name] || 0);
    const spent = item.value;
    const difference = budget - spent;

    let status = "sin-presupuesto";
    if (budget > 0) {
      if (spent > budget) status = "excedido";
      else if (spent >= budget * 0.8) status = "ajustado";
      else status = "ok";
    }

    return {
      category: item.name,
      budget,
      spent,
      difference,
      status
    };
  });

  const weekOfMonth = Math.ceil(today / 7);
  const weeklyReminders = [];

  if (filteredVariableExpenses.length > 0) {
    if (differenceVsExpected <= 0) {
      weeklyReminders.push({
        title: `Semana ${weekOfMonth}: buen ritmo`,
        text: "Tu gasto va dentro de lo esperado para esta semana. Mantén la constancia."
      });
    } else {
      weeklyReminders.push({
        title: `Semana ${weekOfMonth}: atención`,
        text: `Esta semana llevas ${currency(differenceVsExpected)} por encima del ritmo previsto del mes.`
      });
    }

    if (impulsivePercent >= 30) {
      weeklyReminders.push({
        title: "Vigila compras rápidas",
        text: `El gasto impulsivo ya supone el ${impulsivePercent.toFixed(0)}% del gasto variable.`
      });
    }

    if (byCategory.length > 0) {
      weeklyReminders.push({
        title: "Categoría dominante",
        text: `${byCategory[0].name} sigue siendo tu categoría principal de gasto.`
      });
    }

    if (daysRemaining > 0) {
      weeklyReminders.push({
        title: "Tu referencia diaria",
        text: `Para mantener el equilibrio, procura no superar ${currency(newDailyRecommended)} al día.`
      });
    }
  }

  const midMonthReminders = [];
  const midPoint = Math.ceil(totalDays / 2);
  const isMidMonthOrLater = today >= midPoint;

  if (isMidMonthOrLater) {
    if (differenceVsExpected <= 0) {
      midMonthReminders.push({
        title: "Vas dentro de lo previsto",
        text: "Has llegado a mitad de mes con un gasto igual o inferior al esperado. Vas con margen."
      });
    } else {
      midMonthReminders.push({
        title: "Te estás desviando del ritmo",
        text: `Llevas ${currency(differenceVsExpected)} más de lo previsto para este punto del mes. Conviene ajustar desde hoy.`
      });
    }

    if (impulsivePercent >= 30) {
      midMonthReminders.push({
        title: "Atención al gasto impulsivo",
        text: `El ${impulsivePercent.toFixed(0)}% de tu gasto variable es impulsivo. Si no lo frenas ahora, puede pesarte al cerrar el mes.`
      });
    }

    if (projectedDifference < 0) {
      midMonthReminders.push({
        title: "La previsión de cierre no es buena",
        text: `Si mantienes este ritmo, terminarías el mes pasándote aproximadamente ${currency(Math.abs(projectedDifference))}.`
      });
    }

    const exceededBudgetCategories = (categoryBudgetStatus || []).filter(
      (item) => item.status === "excedido"
    );

    if (exceededBudgetCategories.length > 0) {
      const names = exceededBudgetCategories.map((item) => item.category).join(", ");
      midMonthReminders.push({
        title: "Hay categorías fuera de control",
        text: `Ya te has pasado en estas categorías: ${names}. Merece la pena revisar esas áreas cuanto antes.`
      });
    }

    if (remainingVariable > 0 && daysRemaining > 0) {
      midMonthReminders.push({
        title: "Tu nuevo ritmo recomendado",
        text: `Para terminar bien el mes, procura no superar ${currency(newDailyRecommended)} al día durante los ${daysRemaining} días que quedan.`
      });
    }

    if (midMonthReminders.length === 0) {
      midMonthReminders.push({
        title: "Mitad de mes estable",
        text: "No se detectan señales preocupantes por ahora. Sigue registrando y revisa de nuevo en unos días."
      });
    }
  }

  const monthlyClosingIncome = Number(state.monthlyIncome || 0);
  const monthlyClosingSpent = totalFixed + totalVariableSpent;
  const monthlyClosingSaved = Math.max(monthlyClosingIncome - monthlyClosingSpent, 0);

  let monthlyClosingStatus = "Sin datos";
  let monthlyClosingSummary = "Aquí aparecerá un resumen automático de tu mes.";
  let monthlyClosingAdvice = "Aquí aparecerá una recomendación automática.";
  let monthlyTopCategory = "Todavía no hay suficiente información.";

  if (filteredVariableExpenses.length > 0 || state.fixedExpenses.length > 0) {
    if (monthlyClosingIncome > monthlyClosingSpent) {
      monthlyClosingStatus = "Mes equilibrado";
    } else if (monthlyClosingIncome === monthlyClosingSpent) {
      monthlyClosingStatus = "Mes justo";
    } else {
      monthlyClosingStatus = "Mes en déficit";
    }

    if (byCategory.length > 0) {
      const top = byCategory[0];
      monthlyTopCategory = `${top.name} fue la categoría con más gasto, con ${currency(top.value)} (${top.percentage.toFixed(0)}% del gasto variable).`;
    }

    if (impulsivePercent >= 35) {
      monthlyClosingSummary =
        `Este mes has tenido un peso importante de gasto impulsivo (${impulsivePercent.toFixed(0)}%). Aunque has sostenido tu actividad financiera, conviene revisar mejor las decisiones rápidas.`;
      monthlyClosingAdvice =
        "El próximo mes te conviene ponerte un límite más claro en caprichos, ocio o compras sin planificación.";
    } else if (necessaryPercent >= 70) {
      monthlyClosingSummary =
        `La mayor parte de tu gasto ha sido necesario (${necessaryPercent.toFixed(0)}%). Eso indica un patrón bastante consciente y centrado en lo importante.`;
      monthlyClosingAdvice =
        "El próximo mes puedes centrarte en optimizar categorías concretas, no en recortar de forma general.";
    } else if (monthlyClosingIncome < monthlyClosingSpent) {
      monthlyClosingSummary =
        "Este mes has terminado por encima de tus posibilidades reales. No pasa nada, pero sí conviene corregir el ritmo para que no se convierta en patrón.";
      monthlyClosingAdvice =
        "El próximo mes deberías reducir gasto variable desde el inicio y vigilar especialmente las categorías dominantes.";
    } else {
      monthlyClosingSummary =
        "Tu mes ha sido razonablemente estable, aunque con mezcla de gasto necesario e impulsivo. Hay margen de mejora si afinas un poco más tus decisiones.";
      monthlyClosingAdvice =
        "El próximo mes intenta anotar cada gasto en el momento y revisar a mitad de mes si te estás desviando.";
    }
  }

  return {
    totalDays,
    today,
    filteredVariableExpenses,
    totalFixed,
    variableBudget,
    totalVariableSpent,
    remainingVariable,
    dailyRecommended,
    expectedSpentByToday,
    differenceVsExpected,
    daysRemaining,
    newDailyRecommended,
    dailySpendMap,
    spentToday,
    todayRemaining,
    realDailyAverage,
    projectedDaysLeft,
    byCategory,
    theoreticalSaved,
    savingsProgress,
    alertLevel,
    alertTitle,
    alertText,
    projectedMonthSpend,
    projectedDifference,
    projectedStatus,
    projectedText,
    projectedNote,
    detectedLeaks,
    necessarySpend,
    impulsiveSpend,
    necessaryPercent,
    impulsivePercent,
    spendTypeConclusion,
    forecast1Month,
    forecast3Months,
    forecastTrend,
    forecastAdvice,
    habitInsights,
    categoryBudgetStatus,
    weekOfMonth,
    weeklyReminders,
    isMidMonthOrLater,
    midMonthReminders,
    monthlyClosingIncome,
    monthlyClosingSpent,
    monthlyClosingSaved,
    monthlyClosingStatus,
    monthlyClosingSummary,
    monthlyClosingAdvice,
    monthlyTopCategory
  };
}

function renderAlert(summary) {
  if (!els.mainAlert) return;

  els.mainAlert.className = `alert alert-${summary.alertLevel}`;
  els.mainAlert.innerHTML = `
    <div class="alert-title">${summary.alertTitle}</div>
    <div class="alert-text">
      ${summary.alertText}
      ${summary.daysRemaining > 0 ? ` Desde ahora tu gasto diario recomendado sería ${currency(summary.newDailyRecommended)}.` : ""}
    </div>
  `;
}

function renderStats(summary) {
  if (els.variableBudget) els.variableBudget.textContent = currency(summary.variableBudget);
  if (els.totalVariableSpent) els.totalVariableSpent.textContent = currency(summary.totalVariableSpent);
  if (els.remainingVariable) els.remainingVariable.textContent = currency(summary.remainingVariable);
  if (els.dailyRecommended) els.dailyRecommended.textContent = currency(summary.dailyRecommended);
  if (els.expectedSpentText) els.expectedSpentText.textContent = `Deberías llevar ${currency(summary.expectedSpentByToday)}`;
  if (els.daysRemainingText) els.daysRemainingText.textContent = `Quedan ${summary.daysRemaining} días`;
  if (els.newDailyRecommendedText) els.newDailyRecommendedText.textContent = `Ajustado ahora: ${currency(summary.newDailyRecommended)}`;
  if (els.totalFixed) els.totalFixed.textContent = currency(summary.totalFixed);

  if (els.differenceVsExpected) {
    const diff = summary.differenceVsExpected;
    els.differenceVsExpected.textContent =
      diff >= 0 ? `+${currency(diff)}` : `-${currency(Math.abs(diff))}`;
  }

  if (els.projectedDaysLeft) {
    els.projectedDaysLeft.textContent =
      summary.projectedDaysLeft === Infinity ? "Sin datos" : `${summary.projectedDaysLeft.toFixed(1)} días`;
  }

  if (els.realDailyAverage) els.realDailyAverage.textContent = currency(summary.realDailyAverage);
  if (els.dailyGoalPill) els.dailyGoalPill.textContent = currency(summary.dailyRecommended);
  if (els.dailyRealPill) els.dailyRealPill.textContent = currency(summary.realDailyAverage);
}

function renderTodayRemaining(summary) {
  if (els.todayRemaining) {
    els.todayRemaining.textContent = currency(summary.todayRemaining);
  }
}

function renderTrafficLight(summary) {
  if (!els.trafficLightText) return;

  els.trafficLightText.className = "";

  if (summary.alertLevel === "danger") {
    els.trafficLightText.textContent = "🔴 Te has pasado";
    els.trafficLightText.classList.add("traffic-red");
  } else if (summary.alertLevel === "warning") {
    els.trafficLightText.textContent = "🟠 Cuidado";
    els.trafficLightText.classList.add("traffic-orange");
  } else {
    els.trafficLightText.textContent = "🟢 Vas bien";
    els.trafficLightText.classList.add("traffic-green");
  }
}

function renderWeeklyReminders(summary) {
  if (!els.weeklyReminderBox) return;

  els.weeklyReminderBox.innerHTML = "";

  if (!summary.weeklyReminders || !summary.weeklyReminders.length) {
    els.weeklyReminderBox.innerHTML =
      `<div class="empty-state">Aquí aparecerá tu revisión semanal automática.</div>`;
    return;
  }

  summary.weeklyReminders.forEach((item) => {
    const block = document.createElement("div");
    block.className = "habit-item";
    block.innerHTML = `
      <div class="habit-title">${escapeHtml(item.title)}</div>
      <div class="habit-text">${escapeHtml(item.text)}</div>
    `;
    els.weeklyReminderBox.appendChild(block);
  });
}

function renderMidMonthReminders(summary) {
  if (!els.midMonthReminderBox) return;

  els.midMonthReminderBox.innerHTML = "";

  if (!summary.isMidMonthOrLater) {
    els.midMonthReminderBox.innerHTML =
      `<div class="empty-state">Cuando llegues a mitad de mes aparecerá aquí una revisión automática.</div>`;
    return;
  }

  if (!summary.midMonthReminders || !summary.midMonthReminders.length) {
    els.midMonthReminderBox.innerHTML =
      `<div class="empty-state">No hay recordatorios relevantes en este momento.</div>`;
    return;
  }

  summary.midMonthReminders.forEach((item) => {
    const block = document.createElement("div");
    block.className = "habit-item";
    block.innerHTML = `
      <div class="habit-title">${escapeHtml(item.title)}</div>
      <div class="habit-text">${escapeHtml(item.text)}</div>
    `;
    els.midMonthReminderBox.appendChild(block);
  });
}

function renderProjection(summary) {
  if (!els.projectedMonthSpend || !els.projectedMonthResult || !els.projectedMonthNote) return;

  els.projectedMonthSpend.textContent = currency(summary.projectedMonthSpend);
  els.projectedMonthResult.textContent = summary.projectedText;
  els.projectedMonthNote.textContent = summary.projectedNote;

  els.projectedMonthResult.classList.remove("result-positive", "result-warning", "result-danger");

  if (summary.projectedStatus === "positive") {
    els.projectedMonthResult.classList.add("result-positive");
  } else if (summary.projectedStatus === "warning") {
    els.projectedMonthResult.classList.add("result-warning");
  } else if (summary.projectedStatus === "danger") {
    els.projectedMonthResult.classList.add("result-danger");
  }
}

function renderMoneyLeaks(summary) {
  if (!els.moneyLeaksBox) return;

  els.moneyLeaksBox.innerHTML = "";

  if (!summary.detectedLeaks || !summary.detectedLeaks.length) {
    els.moneyLeaksBox.innerHTML =
      `<div class="empty-state">No se detectan fugas claras por ahora. Tu distribución parece bastante controlada.</div>`;
    return;
  }

  summary.detectedLeaks.forEach((item) => {
    const leak = document.createElement("div");
    leak.className = "leak-item";
    leak.innerHTML = `
      <div class="leak-title">${escapeHtml(item.name)} · ${currency(item.value)}</div>
      <div class="leak-text">${escapeHtml(item.message)}</div>
    `;
    els.moneyLeaksBox.appendChild(leak);
  });
}

function renderMonthlyChart(summary) {
  if (!els.monthlyChart) return;

  els.monthlyChart.innerHTML = "";

  const totalDays = summary.totalDays || 30;
  const maxValue = Math.max(
    ...Object.values(summary.dailySpendMap || {}),
    summary.dailyRecommended || 0,
    1
  );

  let hasData = false;

  for (let day = 1; day <= totalDays; day++) {
    const realValue = summary.dailySpendMap[day] || 0;
    const idealValue = summary.dailyRecommended || 0;

    if (realValue > 0) hasData = true;

    const realHeight = (realValue / maxValue) * 180;
    const idealHeight = (idealValue / maxValue) * 180;

    const item = document.createElement("div");
    item.className = "chart-day";
    item.innerHTML = `
      <div class="chart-bars">
        <div class="chart-bar chart-bar-real" style="height:${realHeight}px"></div>
        <div class="chart-bar chart-bar-ideal" style="height:${idealHeight}px"></div>
      </div>
      <div class="chart-day-label">${day}</div>
    `;

    els.monthlyChart.appendChild(item);
  }

  if (!hasData) {
    els.monthlyChart.innerHTML = `<div class="empty-state">Añade gastos para ver el gráfico mensual.</div>`;
  }
}

function renderThreeMonthForecast(summary) {
  if (els.forecast1Month) els.forecast1Month.textContent = currency(summary.forecast1Month);
  if (els.forecast3Months) els.forecast3Months.textContent = currency(summary.forecast3Months);
  if (els.forecastTrend) els.forecastTrend.textContent = summary.forecastTrend;
  if (els.forecastAdvice) els.forecastAdvice.textContent = summary.forecastAdvice;

  if (els.forecastTrend) {
    els.forecastTrend.classList.remove("forecast-positive", "forecast-warning", "forecast-danger");

    if (summary.forecastTrend === "Positiva") {
      els.forecastTrend.classList.add("forecast-positive");
    } else if (summary.forecastTrend === "Plana") {
      els.forecastTrend.classList.add("forecast-warning");
    } else if (summary.forecastTrend === "Negativa") {
      els.forecastTrend.classList.add("forecast-danger");
    }
  }
}

function renderHabitInsights(summary) {
  if (!els.habitInsightsBox) return;

  els.habitInsightsBox.innerHTML = "";

  if (!summary.habitInsights || !summary.habitInsights.length) {
    els.habitInsightsBox.innerHTML =
      `<div class="empty-state">Todavía no hay suficientes datos para detectar hábitos.</div>`;
    return;
  }

  summary.habitInsights.forEach((item) => {
    const block = document.createElement("div");
    block.className = "habit-item";
    block.innerHTML = `
      <div class="habit-title">${escapeHtml(item.title)}</div>
      <div class="habit-text">${escapeHtml(item.text)}</div>
    `;
    els.habitInsightsBox.appendChild(block);
  });
}

function renderSavings(summary) {
  if (els.goalAmount) els.goalAmount.textContent = currency(state.savingsGoal);
  if (els.currentTheoreticalSaving) els.currentTheoreticalSaving.textContent = currency(summary.theoreticalSaved);
  if (els.savingsProgressBar) els.savingsProgressBar.style.width = `${summary.savingsProgress}%`;
  if (els.savingsProgressText) {
    els.savingsProgressText.textContent =
      `Has cubierto aproximadamente el ${summary.savingsProgress.toFixed(0)}% de tu objetivo de ahorro.`;
  }
}

function renderSpendType(summary) {
  if (els.necessarySpend) els.necessarySpend.textContent = currency(summary.necessarySpend);
  if (els.impulsiveSpend) els.impulsiveSpend.textContent = currency(summary.impulsiveSpend);
  if (els.necessaryPercent) els.necessaryPercent.textContent = `${summary.necessaryPercent.toFixed(0)}%`;
  if (els.impulsivePercent) els.impulsivePercent.textContent = `${summary.impulsivePercent.toFixed(0)}%`;
  if (els.spendTypeConclusion) els.spendTypeConclusion.textContent = summary.spendTypeConclusion;
}

function renderMonthlyClosing(summary) {
  if (els.monthlyClosingIncome) els.monthlyClosingIncome.textContent = currency(summary.monthlyClosingIncome);
  if (els.monthlyClosingSpent) els.monthlyClosingSpent.textContent = currency(summary.monthlyClosingSpent);
  if (els.monthlyClosingSaved) els.monthlyClosingSaved.textContent = currency(summary.monthlyClosingSaved);

  if (els.monthlyClosingStatus) {
    els.monthlyClosingStatus.textContent = summary.monthlyClosingStatus;
    els.monthlyClosingStatus.classList.remove("forecast-positive", "forecast-warning", "forecast-danger");

    if (summary.monthlyClosingStatus === "Mes equilibrado") {
      els.monthlyClosingStatus.classList.add("forecast-positive");
    } else if (summary.monthlyClosingStatus === "Mes justo") {
      els.monthlyClosingStatus.classList.add("forecast-warning");
    } else if (summary.monthlyClosingStatus === "Mes en déficit") {
      els.monthlyClosingStatus.classList.add("forecast-danger");
    }
  }

  if (els.monthlyClosingSummary) els.monthlyClosingSummary.textContent = summary.monthlyClosingSummary;
  if (els.monthlyTopCategory) els.monthlyTopCategory.textContent = summary.monthlyTopCategory;
  if (els.monthlyClosingAdvice) els.monthlyClosingAdvice.textContent = summary.monthlyClosingAdvice;
}

function renderMonthlyArchive() {
  if (!els.monthlyArchiveList) return;

  els.monthlyArchiveList.innerHTML = "";

  if (!state.monthlyArchive || !state.monthlyArchive.length) {
    els.monthlyArchiveList.innerHTML =
      `<div class="empty-state">Todavía no has archivado ningún mes.</div>`;
    return;
  }

  state.monthlyArchive.forEach((item, index) => {
    const block = document.createElement("div");
    block.className = "list-item";
    block.innerHTML = `
      <div class="list-main">
        <div class="list-title-row">
          <span class="list-title">${escapeHtml(item.month)}</span>
          <span class="badge badge-category">${escapeHtml(item.status)}</span>
        </div>
        <div class="list-meta">
          Ingresos: ${currency(item.income)} · Gastado: ${currency(item.totalSpent)} · Ahorrado: ${currency(item.saved)}
        </div>
        <div class="list-meta" style="margin-top:6px;">
          ${escapeHtml(item.topCategory || "Sin categoría dominante")}
        </div>
      </div>
      <div class="list-right">
        <button class="icon-btn" type="button" data-action="delete-archive" data-index="${index}">🗑️</button>
      </div>
    `;
    els.monthlyArchiveList.appendChild(block);
  });

  els.monthlyArchiveList.querySelectorAll("[data-action='delete-archive']").forEach((btn) => {
    btn.addEventListener("click", () => deleteArchiveEntry(Number(btn.dataset.index)));
  });
}

function renderArchiveEvolutionChart() {
  if (!els.archiveEvolutionChart) return;

  els.archiveEvolutionChart.innerHTML = "";

  if (!state.monthlyArchive || !state.monthlyArchive.length) {
    els.archiveEvolutionChart.innerHTML =
      `<div class="empty-state">Todavía no hay suficientes meses archivados.</div>`;
    return;
  }

  const archive = [...state.monthlyArchive].slice(0, 12).reverse();
  const maxValue = Math.max(
    ...archive.map((item) => Number(item.totalSpent || 0)),
    ...archive.map((item) => Number(item.saved || 0)),
    1
  );

  archive.forEach((item) => {
    const spentHeight = (Number(item.totalSpent || 0) / maxValue) * 180;
    const savedHeight = (Number(item.saved || 0) / maxValue) * 180;

    const block = document.createElement("div");
    block.className = "chart-day";
    block.innerHTML = `
      <div class="chart-bars">
        <div class="chart-bar chart-bar-real" style="height:${spentHeight}px"></div>
        <div class="chart-bar chart-bar-ideal" style="height:${savedHeight}px"></div>
      </div>
      <div class="chart-day-label">${escapeHtml(item.month)}</div>
    `;
    els.archiveEvolutionChart.appendChild(block);
  });
}

function renderCategoryBudgets(summary) {
  if (!els.categoryBudgetList) return;

  els.categoryBudgetList.innerHTML = "";

  const categoriesWithBudget = Object.entries(state.categoryBudgets || {});

  if (!categoriesWithBudget.length) {
    els.categoryBudgetList.innerHTML =
      `<div class="empty-state">Todavía no has definido presupuestos por categoría.</div>`;
    return;
  }

  categoriesWithBudget.forEach(([category, budget]) => {
    const statusInfo =
      summary.categoryBudgetStatus.find((item) => item.category === category) || {
        spent: 0,
        difference: budget,
        status: "sin-movimiento"
      };

    let badge = "Sin movimientos";
    if (statusInfo.status === "ok") badge = "Dentro";
    if (statusInfo.status === "ajustado") badge = "Casi al límite";
    if (statusInfo.status === "excedido") badge = "Te has pasado";

    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="list-main">
        <div class="list-title-row">
          <span class="list-title">${escapeHtml(category)}</span>
          <span class="badge badge-category">${badge}</span>
        </div>
        <div class="list-meta">
          Presupuesto: ${currency(budget)} · Gastado: ${currency(statusInfo.spent)} · Diferencia: ${currency(statusInfo.difference)}
        </div>
      </div>
      <div class="list-right">
        <button class="icon-btn" type="button" data-action="delete-category-budget" data-category="${category}">🗑️</button>
      </div>
    `;
    els.categoryBudgetList.appendChild(row);
  });

  els.categoryBudgetList.querySelectorAll("[data-action='delete-category-budget']").forEach((btn) => {
    btn.addEventListener("click", () => {
      delete state.categoryBudgets[btn.dataset.category];
      saveData();
      renderAll();
    });
  });
}

function renderSavingsGoals() {
  if (!els.savingsTargetsList) return;

  els.savingsTargetsList.innerHTML = "";

  if (!state.savingsTargets || !state.savingsTargets.length) {
    els.savingsTargetsList.innerHTML =
      `<div class="empty-state">Todavía no has creado objetivos de ahorro.</div>`;
    return;
  }

  const autoTargets = state.savingsTargets.filter((item) => item.autoAssign);
  const autoPercentageTotal = autoTargets.reduce(
    (acc, item) => acc + Number(item.percentage || 0),
    0
  );

  if (els.savingsTargetDistributionInfo) {
    if (autoTargets.length === 0) {
      els.savingsTargetDistributionInfo.textContent =
        "No hay metas en reparto automático todavía.";
    } else if (autoPercentageTotal === 100) {
      els.savingsTargetDistributionInfo.textContent =
        "Las metas automáticas están correctamente configuradas y suman 100%.";
    } else {
      els.savingsTargetDistributionInfo.textContent =
        `Las metas automáticas suman ${autoPercentageTotal}%. Deben sumar exactamente 100%.`;
    }
  }

  state.savingsTargets.forEach((item) => {
    const progress = item.targetAmount > 0
      ? Math.min((Number(item.savedAmount || 0) / Number(item.targetAmount || 0)) * 100, 100)
      : 0;

    const missing = Math.max(Number(item.targetAmount || 0) - Number(item.savedAmount || 0), 0);

    const contributions = Array.isArray(item.monthlyContributions)
      ? item.monthlyContributions.slice(0, 6)
      : [];

    const contributionsHtml = contributions.length
      ? contributions.map((c) =>
          `<div class="list-meta">${escapeHtml(c.month)} · ${currency(c.amount)}</div>`
        ).join("")
      : `<div class="list-meta">Todavía no hay aportaciones mensuales registradas.</div>`;

    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="list-main">
        <div class="list-title-row">
          <span class="list-title">${escapeHtml(item.name)}</span>
          <span class="badge badge-category">${progress.toFixed(0)}%</span>
          ${item.autoAssign ? `<span class="badge badge-category">Auto ${Number(item.percentage || 0)}%</span>` : ""}
        </div>
        <div class="list-meta">
          Objetivo: ${currency(item.targetAmount)} · Ahorrado: ${currency(item.savedAmount)} · Falta: ${currency(missing)}
        </div>
        <div class="list-meta" style="margin-top:6px;">
          ${item.deadline ? `Fecha objetivo: ${escapeHtml(item.deadline)}` : "Sin fecha objetivo"}
        </div>
        <div class="list-meta" style="margin-top:8px;font-weight:700;">
          Aportaciones mensuales:
        </div>
        ${contributionsHtml}
      </div>
      <div class="list-right">
        <button class="icon-btn" type="button" data-action="delete-saving-target" data-id="${item.id}">🗑️</button>
      </div>
    `;
    els.savingsTargetsList.appendChild(row);
  });

  els.savingsTargetsList.querySelectorAll("[data-action='delete-saving-target']").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.savingsTargets = state.savingsTargets.filter((item) => item.id !== btn.dataset.id);
      saveData();
      renderAll();
    });
  });
}

function renderFixedExpenses() {
  if (!els.fixedExpensesList) return;

  els.fixedExpensesList.innerHTML = "";

  if (!state.fixedExpenses.length) {
    els.fixedExpensesList.innerHTML =
      `<div class="empty-state">Aún no has añadido gastos fijos.</div>`;
    return;
  }

  state.fixedExpenses.forEach((item) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="list-main">
        <div class="list-title-row">
          <span class="list-title">${escapeHtml(item.name)}</span>
        </div>
        <div class="list-meta">${currency(item.amount)}</div>
      </div>
      <div class="list-right">
        <span class="amount-negative">${currency(item.amount)}</span>
        <button class="icon-btn" data-action="edit-fixed" data-id="${item.id}" type="button">✏️</button>
        <button class="icon-btn" data-action="delete-fixed" data-id="${item.id}" type="button">🗑️</button>
      </div>
    `;
    els.fixedExpensesList.appendChild(row);
  });

  els.fixedExpensesList.querySelectorAll("[data-action='edit-fixed']").forEach((btn) => {
    btn.addEventListener("click", () => editFixed(btn.dataset.id));
  });

  els.fixedExpensesList.querySelectorAll("[data-action='delete-fixed']").forEach((btn) => {
    btn.addEventListener("click", () => deleteFixed(btn.dataset.id));
  });
}

function renderVariableExpenses(summary) {
  if (!els.variableExpensesList) return;

  els.variableExpensesList.innerHTML = "";

  if (!summary.filteredVariableExpenses.length) {
    els.variableExpensesList.innerHTML =
      `<div class="empty-state">Todavía no has anotado gastos variables este mes.</div>`;
    return;
  }

  summary.filteredVariableExpenses
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((item) => {
      const overSingleDay = item.amount > summary.dailyRecommended && summary.dailyRecommended > 0;
      const spendTypeLabel = item.expenseType === "impulsivo" ? "Impulsivo" : "Necesario";
      const needLevelLabel = item.needLevel || "media";

      const row = document.createElement("div");
      row.className = "list-item";
      row.innerHTML = `
        <div class="list-main">
          <div class="list-title-row">
            <span class="list-title">${escapeHtml(item.concept)}</span>
            <span class="badge badge-category">${escapeHtml(item.category)}</span>
            <span class="badge badge-category">${escapeHtml(spendTypeLabel)}</span>
            <span class="badge badge-category">${escapeHtml(needLevelLabel)}</span>
            ${overSingleDay ? `<span class="badge badge-warning">Supera tu media diaria</span>` : ""}
          </div>
          <div class="list-meta">${escapeHtml(item.date)}${item.notes ? ` · ${escapeHtml(item.notes)}` : ""}</div>
        </div>
        <div class="list-right">
          <span class="amount-negative">-${currency(item.amount)}</span>
          <button class="icon-btn" data-action="edit-variable" data-id="${item.id}" type="button">✏️</button>
          <button class="icon-btn" data-action="delete-variable" data-id="${item.id}" type="button">🗑️</button>
        </div>
      `;
      els.variableExpensesList.appendChild(row);
    });

  els.variableExpensesList.querySelectorAll("[data-action='edit-variable']").forEach((btn) => {
    btn.addEventListener("click", () => editVariable(btn.dataset.id));
  });

  els.variableExpensesList.querySelectorAll("[data-action='delete-variable']").forEach((btn) => {
    btn.addEventListener("click", () => deleteVariable(btn.dataset.id));
  });
}

function renderCategories(summary) {
  if (!els.categorySummary) return;

  els.categorySummary.innerHTML = "";

  if (!summary.byCategory.length) {
    els.categorySummary.innerHTML =
      `<div class="empty-state">Añade gastos variables para ver el resumen por categorías.</div>`;
    return;
  }

  const maxValue = Math.max(...summary.byCategory.map((item) => item.value), 1);

  summary.byCategory.forEach((item) => {
    const percentageWidth = (item.value / maxValue) * 100;
    const row = document.createElement("div");
    row.className = "category-row";
    row.innerHTML = `
      <div class="category-name">
        ${escapeHtml(item.name)}
        <span class="category-percentage">(${item.percentage.toFixed(0)}%)</span>
      </div>
      <div class="category-bar">
        <div class="category-fill" style="width:${percentageWidth}%"></div>
      </div>
      <div class="category-value">${currency(item.value)}</div>
    `;
    els.categorySummary.appendChild(row);
  });
}

function renderDailyBars(summary) {
  if (!els.dailyBars) return;

  els.dailyBars.innerHTML = "";

  const entries = Object.entries(summary.dailySpendMap)
    .map(([day, value]) => ({ day: Number(day), value }))
    .sort((a, b) => a.day - b.day)
    .slice(-10);

  if (!entries.length) {
    els.dailyBars.innerHTML =
      `<div class="empty-state">Todavía no hay suficientes datos diarios.</div>`;
    return;
  }

  const maxValue = Math.max(...entries.map((item) => item.value), summary.dailyRecommended, 1);

  entries.forEach((item) => {
    const width = (item.value / maxValue) * 100;
    const row = document.createElement("div");
    row.className = "day-bar-item";
    row.innerHTML = `
      <div class="day-label">Día ${item.day}</div>
      <div class="day-bar-track">
        <div class="day-bar-fill" style="width:${width}%"></div>
      </div>
      <div class="day-bar-value">${currency(item.value)}</div>
    `;
    els.dailyBars.appendChild(row);
  });
}

function submitFixedExpense(e) {
  e.preventDefault();

  const name = els.fixedName?.value.trim();
  const amount = Number(els.fixedAmount?.value || 0);

  if (!name || amount <= 0) {
    alert("Introduce un concepto y una cantidad válida.");
    return;
  }

  const payload = {
    id: editingFixedId || generateId(),
    name,
    amount
  };

  if (editingFixedId) {
    state.fixedExpenses = state.fixedExpenses.map((item) =>
      item.id === editingFixedId ? payload : item
    );
  } else {
    state.fixedExpenses.push(payload);
  }

  saveData();
  resetFixedForm();
  renderAll();
}

function submitVariableExpense(e) {
  e.preventDefault();

  const concept = els.expenseConcept?.value.trim();
  const amount = Number(els.expenseAmount?.value || 0);
  const category = els.expenseCategory?.value || DEFAULT_CATEGORIES[0];
  const date = els.expenseDate?.value;
  const expenseType = els.expenseType?.value || "necesario";
  const needLevel = els.expenseNeedLevel?.value || "media";
  const notes = els.expenseNotes?.value.trim() || "";

  if (!concept || amount <= 0 || !date) {
    alert("Introduce concepto, cantidad y fecha válidos.");
    return;
  }

  const payload = {
    id: editingVariableId || generateId(),
    concept,
    amount,
    category,
    date,
    expenseType,
    needLevel,
    notes
  };

  if (editingVariableId) {
    state.variableExpenses = state.variableExpenses.map((item) =>
      item.id === editingVariableId ? payload : item
    );
  } else {
    state.variableExpenses.push(payload);
  }

  saveData();
  resetVariableForm();
  renderAll();
}

function submitCategoryBudget(e) {
  e.preventDefault();

  const category = els.budgetCategory?.value;
  const amount = Number(els.budgetAmount?.value || 0);

  if (!category || amount < 0) {
    alert("Introduce una categoría y un presupuesto válido.");
    return;
  }

  state.categoryBudgets[category] = amount;
  saveData();
  resetCategoryBudgetForm();
  renderAll();
}

function submitSavingsTarget(e) {
  e.preventDefault();

  const name = els.targetName?.value.trim();
  const targetAmount = Number(els.targetAmount?.value || 0);
  const savedAmount = Number(els.targetSaved?.value || 0);
  const deadline = els.targetDeadline?.value || "";
  const autoAssign = !!els.targetAutoAssign?.checked;
  const percentage = Number(els.targetPercentage?.value || 0);

  if (!name || targetAmount <= 0) {
    alert("Introduce una meta y una cantidad objetivo válida.");
    return;
  }

  if (autoAssign && (percentage <= 0 || percentage > 100)) {
    alert("Si la meta participa en el reparto automático, introduce un porcentaje válido.");
    return;
  }

  const payload = {
    id: generateId(),
    name,
    targetAmount,
    savedAmount,
    deadline,
    autoAssign,
    percentage: autoAssign ? percentage : 0,
    monthlyContributions: []
  };

  const futureTargets = [...state.savingsTargets, payload];
  const autoTargets = futureTargets.filter((item) => item.autoAssign);
  const totalAutoPercentage = autoTargets.reduce(
    (acc, item) => acc + Number(item.percentage || 0),
    0
  );

  if (autoTargets.length > 0 && totalAutoPercentage !== 100) {
    alert(`Las metas automáticas deben sumar exactamente 100%. Ahora mismo suman ${totalAutoPercentage}%.`);
    return;
  }

  state.savingsTargets.push(payload);
  saveData();
  resetSavingsTargetForm();
  renderAll();
}

function editFixed(id) {
  const item = state.fixedExpenses.find((x) => x.id === id);
  if (!item) return;

  editingFixedId = id;
  if (els.fixedName) els.fixedName.value = item.name;
  if (els.fixedAmount) els.fixedAmount.value = item.amount;
  if (els.fixedSubmitBtn) els.fixedSubmitBtn.textContent = "Guardar";
}

function deleteFixed(id) {
  state.fixedExpenses = state.fixedExpenses.filter((item) => item.id !== id);
  if (editingFixedId === id) resetFixedForm();
  saveData();
  renderAll();
}

function editVariable(id) {
  const item = state.variableExpenses.find((x) => x.id === id);
  if (!item) return;

  editingVariableId = id;
  if (els.expenseConcept) els.expenseConcept.value = item.concept;
  if (els.expenseAmount) els.expenseAmount.value = item.amount;
  if (els.expenseCategory) els.expenseCategory.value = item.category;
  if (els.expenseDate) els.expenseDate.value = item.date;
  if (els.expenseType) els.expenseType.value = item.expenseType || "necesario";
  if (els.expenseNeedLevel) els.expenseNeedLevel.value = item.needLevel || "media";
  if (els.expenseNotes) els.expenseNotes.value = item.notes || "";
  if (els.variableSubmitBtn) els.variableSubmitBtn.textContent = "Guardar gasto";
}

function deleteVariable(id) {
  state.variableExpenses = state.variableExpenses.filter((item) => item.id !== id);
  if (editingVariableId === id) resetVariableForm();
  saveData();
  renderAll();
}

function resetFixedForm() {
  editingFixedId = null;
  if (els.fixedName) els.fixedName.value = "";
  if (els.fixedAmount) els.fixedAmount.value = "";
  if (els.fixedSubmitBtn) els.fixedSubmitBtn.textContent = "Añadir";
}

function resetVariableForm() {
  editingVariableId = null;
  if (els.expenseConcept) els.expenseConcept.value = "";
  if (els.expenseAmount) els.expenseAmount.value = "";
  if (els.expenseCategory) els.expenseCategory.value = DEFAULT_CATEGORIES[0];
  if (els.expenseDate) els.expenseDate.value = todayISO();
  if (els.expenseType) els.expenseType.value = "necesario";
  if (els.expenseNeedLevel) els.expenseNeedLevel.value = "alta";
  if (els.expenseNotes) els.expenseNotes.value = "";
  if (els.variableSubmitBtn) els.variableSubmitBtn.textContent = "Añadir gasto";
}

function resetCategoryBudgetForm() {
  if (els.budgetCategory) els.budgetCategory.value = DEFAULT_CATEGORIES[0];
  if (els.budgetAmount) els.budgetAmount.value = "";
}

function resetSavingsTargetForm() {
  if (els.targetName) els.targetName.value = "";
  if (els.targetAmount) els.targetAmount.value = "";
  if (els.targetSaved) els.targetSaved.value = "";
  if (els.targetDeadline) els.targetDeadline.value = "";
  if (els.targetAutoAssign) els.targetAutoAssign.checked = false;
  if (els.targetPercentage) els.targetPercentage.value = "";
}

function closeCurrentMonth() {
  const summary = calculateSummary();

  const hasData =
    state.fixedExpenses.length > 0 ||
    summary.filteredVariableExpenses.length > 0 ||
    Number(state.monthlyIncome || 0) > 0;

  if (!hasData) {
    alert("No hay datos suficientes en este mes para archivarlo.");
    return;
  }

  const confirmed = confirm(`¿Quieres cerrar el mes ${state.month} y preparar el siguiente?`);
  if (!confirmed) return;

  const archiveEntry = {
    month: state.month,
    income: Number(state.monthlyIncome || 0),
    savingsGoal: Number(state.savingsGoal || 0),
    totalFixed: summary.totalFixed,
    totalVariableSpent: summary.totalVariableSpent,
    totalSpent: summary.monthlyClosingSpent,
    saved: summary.monthlyClosingSaved,
    status: summary.monthlyClosingStatus,
    topCategory: summary.monthlyTopCategory,
    summary: summary.monthlyClosingSummary,
    advice: summary.monthlyClosingAdvice,
    necessarySpend: summary.necessarySpend,
    impulsiveSpend: summary.impulsiveSpend,
    necessaryPercent: summary.necessaryPercent,
    impulsivePercent: summary.impulsivePercent,
    targetContributions: [],
    closedAt: new Date().toISOString()
  };

  const autoTargets = Array.isArray(state.savingsTargets)
    ? state.savingsTargets.filter((item) => item.autoAssign)
    : [];

  const totalPercentage = autoTargets.reduce(
    (acc, item) => acc + Number(item.percentage || 0),
    0
  );

  if (autoTargets.length > 0 && totalPercentage !== 100) {
    alert(`No puedes cerrar el mes porque las metas automáticas suman ${totalPercentage}% y deben sumar 100%.`);
    return;
  }

  if (summary.monthlyClosingSaved > 0 && autoTargets.length > 0) {
    autoTargets.forEach((target) => {
      const assignedAmount =
        Number(summary.monthlyClosingSaved || 0) * (Number(target.percentage || 0) / 100);

      target.savedAmount = Number(target.savedAmount || 0) + assignedAmount;

      if (!Array.isArray(target.monthlyContributions)) {
        target.monthlyContributions = [];
      }

      const contributionEntry = {
        month: state.month,
        amount: assignedAmount
      };

      target.monthlyContributions.unshift(contributionEntry);

      archiveEntry.targetContributions.push({
        targetName: target.name,
        percentage: Number(target.percentage || 0),
        amount: assignedAmount
      });
    });
  }

  state.monthlyArchive.unshift(archiveEntry);

  const nextMonth = getNextMonth(state.month);

  state.month = nextMonth;
  state.monthlyIncome = 0;
  state.savingsGoal = 0;
  state.fixedExpenses = [];
  state.variableExpenses = [];

  saveData();
  fillTopFields();
  resetFixedForm();
  resetVariableForm();
  renderAll();

  alert(`Mes cerrado correctamente. Ahora estás en ${nextMonth}.`);
}

function deleteArchiveEntry(index) {
  const ok = confirm("¿Quieres borrar este mes archivado?");
  if (!ok) return;

  state.monthlyArchive.splice(index, 1);
  saveData();
  renderAll();
}

function downloadMonthlyArchive() {
  if (!state.monthlyArchive || !state.monthlyArchive.length) {
    alert("Todavía no hay histórico mensual para descargar.");
    return;
  }

  const rows = [];
  rows.push([
    "mes",
    "ingresos",
    "objetivo_ahorro",
    "gastos_fijos",
    "gasto_variable",
    "gasto_total",
    "ahorro_real",
    "estado",
    "categoria_dominante",
    "gasto_necesario",
    "gasto_impulsivo",
    "porcentaje_necesario",
    "porcentaje_impulsivo",
    "resumen",
    "recomendacion",
    "fecha_cierre"
  ]);

  state.monthlyArchive.forEach((item) => {
    rows.push([
      item.month,
      item.income,
      item.savingsGoal,
      item.totalFixed,
      item.totalVariableSpent,
      item.totalSpent,
      item.saved,
      item.status,
      item.topCategory,
      item.necessarySpend,
      item.impulsiveSpend,
      item.necessaryPercent,
      item.impulsivePercent,
      item.summary,
      item.advice,
      item.closedAt
    ]);
  });

  const csvContent = rows
    .map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(";"))
    .join("\n");

  downloadBlob(csvContent, "historico-mensual-mi-plan-financiero.csv", "text/csv;charset=utf-8;");
}

function exportCsv() {
  const rows = [];

  rows.push([
    "tipo_registro",
    "mes",
    "concepto",
    "cantidad",
    "categoria",
    "fecha",
    "tipo_gasto",
    "nivel_necesidad",
    "notas"
  ]);

  state.fixedExpenses.forEach((item) => {
    rows.push([
      "gasto_fijo",
      state.month,
      item.name,
      item.amount,
      "",
      "",
      "",
      "",
      ""
    ]);
  });

  state.variableExpenses.forEach((item) => {
    rows.push([
      "gasto_variable",
      item.date ? item.date.slice(0, 7) : state.month,
      item.concept,
      item.amount,
      item.category || "",
      item.date || "",
      item.expenseType || "",
      item.needLevel || "",
      item.notes || ""
    ]);
  });

  const csvContent = rows
    .map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(";"))
    .join("\n");

  downloadBlob(csvContent, `mi-plan-financiero-${state.month || "datos"}.csv`, "text/csv;charset=utf-8;");
}

function exportJsonBackup() {
  const json = JSON.stringify(state, null, 2);
  downloadBlob(json, `mi-plan-financiero-backup-${state.month || "datos"}.json`, "application/json;charset=utf-8;");
}

function importJsonBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function (e) {
    try {
      const parsed = JSON.parse(e.target.result);

      if (!parsed || typeof parsed !== "object") {
        throw new Error("Formato inválido");
      }

      state = {
        month: parsed.month || getCurrentMonthValue(),
        monthlyIncome: Number(parsed.monthlyIncome || 0),
        savingsGoal: Number(parsed.savingsGoal || 0),
        fixedExpenses: Array.isArray(parsed.fixedExpenses) ? parsed.fixedExpenses : [],
        variableExpenses: Array.isArray(parsed.variableExpenses) ? parsed.variableExpenses : [],
        monthlyArchive: Array.isArray(parsed.monthlyArchive) ? parsed.monthlyArchive : [],
        categoryBudgets: parsed.categoryBudgets && typeof parsed.categoryBudgets === "object" ? parsed.categoryBudgets : {},
        savingsTargets: Array.isArray(parsed.savingsTargets)
          ? parsed.savingsTargets.map((item) => ({
              ...item,
              autoAssign: !!item.autoAssign,
              percentage: Number(item.percentage || 0),
              monthlyContributions: Array.isArray(item.monthlyContributions)
                ? item.monthlyContributions
                : []
            }))
          : []
      };

      saveData();
      fillCategories();
      fillTopFields();
      renderAll();
      alert("Copia importada correctamente.");
    } catch {
      alert("No se ha podido importar el archivo.");
    } finally {
      if (els.importJsonFile) {
        els.importJsonFile.value = "";
      }
    }
  };

  reader.readAsText(file);
}

function resetAllData() {
  const ok = confirm("¿Seguro que quieres borrar todos los datos guardados?");
  if (!ok) return;

  localStorage.removeItem(STORAGE_KEY);
  state = {
    month: getCurrentMonthValue(),
    monthlyIncome: 0,
    savingsGoal: 0,
    fixedExpenses: [],
    variableExpenses: [],
    monthlyArchive: [],
    categoryBudgets: {},
    savingsTargets: []
  };

  fillCategories();
  fillTopFields();
  resetFixedForm();
  resetVariableForm();
  resetCategoryBudgetForm();
  resetSavingsTargetForm();
  renderAll();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const parsed = JSON.parse(saved);

    state = {
      month: parsed.month || getCurrentMonthValue(),
      monthlyIncome: Number(parsed.monthlyIncome || 0),
      savingsGoal: Number(parsed.savingsGoal || 0),
      fixedExpenses: Array.isArray(parsed.fixedExpenses) ? parsed.fixedExpenses : [],
      variableExpenses: Array.isArray(parsed.variableExpenses) ? parsed.variableExpenses : [],
      monthlyArchive: Array.isArray(parsed.monthlyArchive) ? parsed.monthlyArchive : [],
      categoryBudgets: parsed.categoryBudgets && typeof parsed.categoryBudgets === "object" ? parsed.categoryBudgets : {},
      savingsTargets: Array.isArray(parsed.savingsTargets)
        ? parsed.savingsTargets.map((item) => ({
            ...item,
            autoAssign: !!item.autoAssign,
            percentage: Number(item.percentage || 0),
            monthlyContributions: Array.isArray(item.monthlyContributions)
              ? item.monthlyContributions
              : []
          }))
        : []
    };
  } catch {
    state = {
      month: getCurrentMonthValue(),
      monthlyIncome: 0,
      savingsGoal: 0,
      fixedExpenses: [],
      variableExpenses: [],
      monthlyArchive: [],
      categoryBudgets: {},
      savingsTargets: []
    };
  }
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

function setupInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (els.installAppBtn) {
      els.installAppBtn.style.display = "inline-block";
    }
  });
}

async function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  if (els.installAppBtn) {
    els.installAppBtn.style.display = "none";
  }
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function currency(value) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));
}

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function todayISO() {
  const d = new Date();
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 10);
}

function getCurrentMonthValue() {
  return todayISO().slice(0, 7);
}

function daysInMonth(monthString) {
  const [year, month] = monthString.split("-").map(Number);
  return new Date(year, month, 0).getDate();
}

function getDayFromISO(dateString) {
  return Number(dateString.slice(8, 10));
}

function getTodayForMonth(month, totalDays) {
  const currentMonth = getCurrentMonthValue();
  if (month === currentMonth) {
    return Math.min(getDayFromISO(todayISO()), totalDays);
  }
  return totalDays;
}

function getNextMonth(monthString) {
  const [year, month] = monthString.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  date.setMonth(date.getMonth() + 1);

  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, "0");

  return `${nextYear}-${nextMonth}`;
}

function ratio(part, total) {
  if (!total) return 0;
  return part / total;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}