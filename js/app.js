(function () {
  function questionCount(lectureId) {
    var data = window.QUIZ_DATA && window.QUIZ_DATA[lectureId];
    return data ? data.questions.length : 0;
  }

  function renderLectureList() {
    var listEl = document.getElementById("lecture-list");
    LECTURES.forEach(function (lecture) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "quiz.html?mode=lecture&id=" + encodeURIComponent(lecture.id);

      var titleSpan = document.createElement("span");
      titleSpan.textContent = lecture.title;

      var noSpan = document.createElement("span");
      noSpan.className = "lecture-no";
      noSpan.textContent = lecture.no + "（全" + questionCount(lecture.id) + "問）";

      a.appendChild(titleSpan);
      a.appendChild(noSpan);
      li.appendChild(a);
      listEl.appendChild(li);
    });
  }

  function renderAllModeCount() {
    var total = LECTURES.reduce(function (sum, lecture) {
      return sum + questionCount(lecture.id);
    }, 0);
    document.getElementById("all-mode-count").textContent = total;
  }

  renderLectureList();
  renderAllModeCount();
})();
