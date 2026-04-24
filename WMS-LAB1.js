
// getElementById() para hanapin sila gamit yung ID nila sa HTML.
// Const ang ginamit kasi hindi na mag-iiba yung values nila
const audio         = document.getElementById("audio");                   
const playBtn       = document.getElementById("playBtn");           
const muteBtn       = document.getElementById("muteBtn");
const progress      = document.getElementById("progress");
const volume        = document.getElementById("volume");
const currentTimeEl = document.getElementById("currentTime");
const durationEl    = document.getElementById("duration");
const lines         = document.querySelectorAll("#lyrics p");

//click button handler para sa play/pause
playBtn.addEventListener("click", () => {
  if (audio.paused) {
    audio.play();
    playBtn.textContent = "⏸";
  } else {
    audio.pause();
    playBtn.textContent = "▶";
  }
});

//Dito nire-reset natin yung lahat (icon, progress bar, at lyrics highlights)
//Basically ibinabalik natin sa original state niya.
audio.addEventListener("ended", () => {
  playBtn.textContent = "▶";
  progress.value = 0;
  lines.forEach(l => l.classList.remove("active-line"));
});

//Mute audio handler 
muteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteBtn.textContent = audio.muted ? "🔇" : "🎧";
});

//Volume control handler/controller 
volume.addEventListener("input", () => {
  audio.volume = volume.value;
});

//time formatting function para sa display ng current time at duration
// modulo kasi yung remainder ng division para sa seconds 
// ex: 75 = 1 min 15 sec (75 / 60 = 1 min, 75 % 60 = 15 sec)
function formatTime(time) {
  const min = Math.floor(time / 60);
  const sec = Math.floor(time % 60);
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

// Dito nilalagay and max value ng progress bar or (duration of the audio) at yung initial display ng duration 
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
  progress.max = 100;
});

// Time update handler sa progress bar
// Nag handle din sa pag sync ng lyrics at pag update ng current time 
// pag tinanggal ito di mag ffunction yung web as it should be
audio.addEventListener("timeupdate", () => {
  const current = audio.currentTime;

  
  currentTimeEl.textContent = formatTime(current);

  
  if (audio.duration) {
    progress.value = (current / audio.duration) * 100;
  }

  
  syncLyrics(current);
});

//Pag nag drag at click sa progress bar, mag uupdate sa current time ng audio 
// Pag wala ito hindi malilipat lipat ang duration
//pag pinindot ang play. mag pplay pero hindi pwede ilipat sa ibang part ng audio
progress.addEventListener("input", () => {
  audio.currentTime = (progress.value / 100) * audio.duration;
});

//dito pag wala ito hindi mapplay ang audio
//ito ang handler para mag function yung pag click sa lyrics at mag lipat ng part
lines.forEach(line => {
  line.addEventListener("click", () => {
    const t = parseFloat(line.dataset.time);
    audio.currentTime = t; //di mag aadjust yung audio pag clinick ang lyrics 
    if (audio.paused) {
      audio.play();
      playBtn.textContent = "⏸";
    }
  });
});

//function para mag sync yung lyrics sa current time 
//forEach — i-loop through lahat ng lyric lines 
//start — kunin yung data-time ng current line

function syncLyrics(currentTime) {
  lines.forEach((line, index) => {
    const start = parseFloat(line.dataset.time); //get the timestamp
    const next  = index < lines.length - 1 //next timestamp kung meron
      ? parseFloat(lines[index + 1].dataset.time) //timerange ng current line
      : audio.duration;

    if (currentTime >= start && currentTime < next) {
      
      lines.forEach(l => l.classList.remove("active-line"));
      line.classList.add("active-line");

      //Stroll func sa lyrics
      // sumusunod yung scroll based on sa audio time and
      
      line.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

//Basically ito yung hotkeys
//space for pause and play, left for -5secs, and right for +5secs
document.addEventListener("keydown", (e) => {
  if (["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;

  if (e.code === "Space") {
    e.preventDefault();
    playBtn.click();
  }
  
  if (e.code === "ArrowRight") {
    audio.currentTime = Math.min(audio.currentTime + 5, audio.duration);
  }
  
  if (e.code === "ArrowLeft") {
    audio.currentTime = Math.max(audio.currentTime - 5, 0);
  }
  
  if (e.code === "KeyM") {
    muteBtn.click();
  }
});