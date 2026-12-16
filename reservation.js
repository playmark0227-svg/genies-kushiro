(() => {
  const form = document.querySelector("#reservation-form");
  const result = document.querySelector("#reservation-result");
  const message = document.querySelector("#reservation-message");
  const copy = document.querySelector("#copy-reservation");
  const status = document.querySelector("#reservation-status");

  if (!form || !result || !message || !copy || !status) return;

  const date = form.elements.namedItem("date");
  const time = form.elements.namedItem("time");
  const party = form.elements.namedItem("party");
  const name = form.elements.namedItem("name");
  const seat = form.elements.namedItem("seat");

  if (!date || !time || !party || !name) return;

  const tokyoClock = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];

  function updateValidity() {
    const parts = tokyoClock.formatToParts(new Date());
    const current = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const today = `${current.year}-${current.month}-${current.day}`;
    const currentTime = `${current.hour}:${current.minute}`;
    const weekday = new Date(`${date.value}T00:00:00Z`).getUTCDay();

    date.min = today;
    date.setCustomValidity(weekday === 0 ? "日曜日は定休日です。別の日をお選びください。" : "");
    time.setCustomValidity(
      date.value === today && time.value && time.value !== "other" && time.value < currentTime
        ? "現在より後の時刻をお選びください。"
        : "",
    );
    name.setCustomValidity(name.value && !name.value.trim() ? "お名前を入力してください。" : "");

    return weekday;
  }

  function clearResult() {
    result.hidden = true;
    message.value = "";
    status.textContent = "";
  }

  function handleEdit() {
    updateValidity();
    clearResult();
  }

  if (seat) {
    document.querySelectorAll('[data-seat]').forEach(link => {
      link.addEventListener('click', () => {
        seat.value = link.dataset.seat;
        handleEdit();
      });
    });
  }

  form.addEventListener("focusin", updateValidity);
  form.addEventListener("input", handleEdit);
  form.addEventListener("change", handleEdit);
  form.addEventListener("reset", () => {
    clearResult();
    queueMicrotask(updateValidity);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const weekday = updateValidity();
    if (!form.reportValidity()) return;

    const [year, month, day] = date.value.split("-").map(Number);
    const requestedTime = time.value === "other" ? "相談希望" : time.value;

    message.value = [
      "genie’s ご担当者さま",
      "席の予約を希望します。",
      "",
      `希望日　${year}年${month}月${day}日（${weekdays[weekday]}）`,
      `希望時間　${requestedTime}`,
      `人数　${party.valueAsNumber}名`,
      `お名前　${name.value.trim()}`,
      ...(seat?.value ? [`お席の希望　${seat.value}`] : []),
      "",
      "ホームページ予約特典（ビール1杯無料）を希望します。",
      "空席のご確認をお願いいたします。",
    ].join("\n");

    status.textContent = "";
    result.hidden = false;
    message.focus();
  });

  copy.addEventListener("click", async () => {
    const text = message.value;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (result.hidden || message.value !== text) return;
      message.focus();
      message.select();
      message.setSelectionRange(0, text.length);
      status.textContent = "文面を選択しました。端末のコピー操作でコピーしてください。";
      return;
    }

    if (result.hidden || message.value !== text) return;
    status.textContent = "文面をコピーしました。InstagramのDMに貼り付けて送信してください。";
  });

  updateValidity();
  form.hidden = false;
})();
