(function () {
  function shuffle(array) {
    var result = array.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = result[i];
      result[i] = result[j];
      result[j] = tmp;
    }
    return result;
  }

  function lectureTitle(id) {
    for (var i = 0; i < LECTURES.length; i++) {
      if (LECTURES[i].id === id) return LECTURES[i].no + " " + LECTURES[i].title;
    }
    return id;
  }

  function buildQuestionPool(mode, lectureId) {
    var raw = [];

    if (mode === "lecture") {
      var data = window.QUIZ_DATA[lectureId];
      if (data) {
        data.questions.forEach(function (q) {
          raw.push({ q: q, sourceId: data.lectureId, sourceTitle: data.title });
        });
      }
    } else if (mode === "all") {
      LECTURES.forEach(function (lecture) {
        var data = window.QUIZ_DATA[lecture.id];
        if (data) {
          data.questions.forEach(function (q) {
            raw.push({ q: q, sourceId: data.lectureId, sourceTitle: data.title });
          });
        }
      });
    }

    return shuffle(raw).map(function (item) {
      var choiceIndexes = shuffle(item.q.choices.map(function (_, idx) { return idx; }));
      var choices = choiceIndexes.map(function (idx) { return item.q.choices[idx]; });
      var correctIndex = choiceIndexes.indexOf(item.q.answerIndex);
      return {
        question: item.q.question,
        choices: choices,
        correctIndex: correctIndex,
        explanation: item.q.explanation,
        sourceId: item.sourceId,
        sourceTitle: item.sourceTitle
      };
    });
  }

  function init() {
    var params = new URLSearchParams(window.location.search);
    var mode = params.get("mode");
    var lectureId = params.get("id");

    var questions = buildQuestionPool(mode, lectureId);

    if (!questions.length) {
      document.getElementById("quiz-section").hidden = true;
      document.getElementById("empty-section").hidden = false;
      return;
    }

    var contextEl = document.getElementById("quiz-context");
    var modeLabel = mode === "all" ? "全回ランダムモード" : "回別モード：" + lectureTitle(lectureId);
    contextEl.textContent = modeLabel;

    var progressEl = document.getElementById("quiz-progress");
    var questionEl = document.getElementById("quiz-question");
    var choicesEl = document.getElementById("quiz-choices");
    var feedbackEl = document.getElementById("quiz-feedback");
    var verdictEl = document.getElementById("feedback-verdict");
    var explanationEl = document.getElementById("feedback-explanation");
    var nextBtn = document.getElementById("next-btn");

    var quizSection = document.getElementById("quiz-section");
    var resultSection = document.getElementById("result-section");

    var currentIndex = 0;
    var correctCount = 0;
    var wrongList = [];

    function renderQuestion() {
      var q = questions[currentIndex];
      progressEl.textContent = "問 " + (currentIndex + 1) + " / " + questions.length +
        (mode === "all" ? "（" + q.sourceTitle + "）" : "");
      questionEl.textContent = q.question;
      choicesEl.innerHTML = "";
      feedbackEl.hidden = true;

      q.choices.forEach(function (choiceText, idx) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.textContent = choiceText;
        btn.addEventListener("click", function () { onAnswer(idx); });
        li.appendChild(btn);
        choicesEl.appendChild(li);
      });
    }

    function onAnswer(chosenIndex) {
      var q = questions[currentIndex];
      var buttons = choicesEl.querySelectorAll(".choice-btn");
      buttons.forEach(function (btn) { btn.disabled = true; });

      var isCorrect = chosenIndex === q.correctIndex;
      buttons[q.correctIndex].classList.add("is-correct");
      if (!isCorrect) {
        buttons[chosenIndex].classList.add("is-incorrect");
      }

      if (isCorrect) {
        correctCount++;
        verdictEl.textContent = "正解！";
        verdictEl.className = "feedback-verdict correct";
      } else {
        verdictEl.textContent = "不正解";
        verdictEl.className = "feedback-verdict incorrect";
        wrongList.push({
          question: q.question,
          yourAnswer: q.choices[chosenIndex],
          correctAnswer: q.choices[q.correctIndex],
          explanation: q.explanation,
          sourceTitle: q.sourceTitle
        });
      }
      explanationEl.textContent = q.explanation;
      feedbackEl.hidden = false;
      nextBtn.textContent = currentIndex + 1 < questions.length ? "次へ" : "結果を見る";
    }

    nextBtn.addEventListener("click", function () {
      currentIndex++;
      if (currentIndex < questions.length) {
        renderQuestion();
      } else {
        finish();
      }
    });

    function finish() {
      quizSection.hidden = true;
      resultSection.hidden = false;

      var scoreEl = document.getElementById("result-score");
      scoreEl.textContent = correctCount + " / " + questions.length + " 問正解（正答率" +
        Math.round((correctCount / questions.length) * 100) + "%）";

      var wrongListEl = document.getElementById("result-wrong-list");
      wrongListEl.innerHTML = "";
      if (wrongList.length) {
        var heading = document.createElement("h3");
        heading.textContent = "間違えた問題";
        wrongListEl.appendChild(heading);
        wrongList.forEach(function (item) {
          var div = document.createElement("div");
          div.className = "result-wrong-item";

          var qP = document.createElement("p");
          qP.className = "rw-question";
          qP.textContent = (mode === "all" ? "[" + item.sourceTitle + "] " : "") + item.question;

          var yourP = document.createElement("p");
          yourP.className = "rw-your";
          yourP.textContent = "あなたの回答：" + item.yourAnswer;

          var correctP = document.createElement("p");
          correctP.className = "rw-correct";
          correctP.textContent = "正解：" + item.correctAnswer;

          var expP = document.createElement("p");
          expP.className = "rw-explanation";
          expP.textContent = item.explanation;

          div.appendChild(qP);
          div.appendChild(yourP);
          div.appendChild(correctP);
          div.appendChild(expP);
          wrongListEl.appendChild(div);
        });
      }
    }

    document.getElementById("retry-btn").addEventListener("click", function () {
      window.location.reload();
    });

    renderQuestion();
  }

  init();
})();
